import type { Database } from '@backoffice/db/client';

import { sql } from 'kysely';
import { createHash, randomBytes } from 'node:crypto';

import type { Mailer } from './mailer.js';

import { mailingMessage } from './mailing-mail.js';

/**
 * Delivering emails to members (member emails spec §6): one code path, run by the API after a press and by the hourly
 * CronJob, as the app role outside any actor, through the database's claim and close (migration mailings). It takes
 * a token per row, sends what the claim hands over within the day's budget, a pause between two, and closes each row:
 * sent, failed for good (the mail server refused it), or back in the queue (refused for now, or no connection). What
 * it logs and returns are counts; a failure's code, never its words, which quote the address.
 */

export interface Delivery {
  /** The app role's pool, used without an actor. */
  app: Database;
  /** The member emails' sender. */
  mailer: Mailer;
  /** The display name when Ajustes sets none: the product's. */
  productName: string;
  /** The forms app's origin: the unsubscribe page and the privacy notice. */
  formsOrigin: string;
  /** Member emails in any 24 hours. */
  dailyLimit: number;
  /** At most this many in one run. */
  perRun: number;
  /** The wait between two emails, in milliseconds. */
  pauseMs: number;
  /** For tests: how to wait. */
  sleep?: (ms: number) => Promise<void>;
}

export interface DeliveryCounts {
  sent: number;
  failed: number;
  retried: number;
}

interface Claimed {
  recipient_id: string;
  token_hash: string;
  address: string;
  name: string | null;
  subject: string;
  body: string;
  body_nameless: string | null;
  reply_to: string | null;
  from_name: string | null;
}

/** 32 random bytes, as the link carries them; the row keeps only their SHA-256. */
const newToken = (): { token: string; hash: string } => {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: createHash('sha256').update(token).digest('hex') };
};

/**
 * How a send that threw went: refused for good when the mail server answered 5xx (an address it won't take, say);
 * anything else (4xx, a timeout, no connection) may go another time. The code, never the message.
 */
export const outcomeOf = (error: unknown): { outcome: 'failed' | 'retry'; failure: string } => {
  const { code, responseCode } = (error ?? {}) as { code?: unknown; responseCode?: unknown };
  const failure = (
    typeof responseCode === 'number' ? String(responseCode) : typeof code === 'string' ? code : ''
  )
    .replaceAll(/[^\w .-]/gu, '')
    .slice(0, 40);
  return {
    outcome: typeof responseCode === 'number' && responseCode >= 500 ? 'failed' : 'retry',
    failure: failure === '' ? 'unknown' : failure,
  };
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** One run: what the budget allows now, sent and closed one by one. */
export const deliverMailings = async ({
  app,
  mailer,
  productName,
  formsOrigin,
  dailyLimit,
  perRun,
  pauseMs,
  sleep = wait,
}: Delivery): Promise<DeliveryCounts> => {
  const tokens = Array.from({ length: perRun }, newToken);
  const byHash = new Map(tokens.map((one) => [one.hash, one.token]));
  const { rows } = await sql<Claimed>`
    SELECT * FROM private.mailing_claim(${tokens.map((one) => one.hash)}::text[], ${dailyLimit})`.execute(
    app,
  );
  const counts: DeliveryCounts = { sent: 0, failed: 0, retried: 0 };
  for (const [index, row] of rows.entries()) {
    if (index > 0 && pauseMs > 0) {
      await sleep(pauseMs);
    }
    const token = byHash.get(row.token_hash) ?? '';
    let outcome: 'sent' | 'failed' | 'retry' = 'sent';
    let failure: string | null = null;
    try {
      await mailer.send(
        mailingMessage({
          to: row.address,
          subject: row.subject,
          body: row.body,
          bodyNameless: row.body_nameless,
          name: row.name,
          replyTo: row.reply_to,
          token,
          community: productName,
          // The claim's `from_name` is who pressed send (PLAN R103).
          sender: row.from_name,
          formsOrigin,
        }),
      );
    } catch (error) {
      ({ outcome, failure } = outcomeOf(error));
    }
    await sql`SELECT private.mailing_done(${row.recipient_id}, ${outcome}, ${failure})`.execute(
      app,
    );
    counts[outcome === 'sent' ? 'sent' : outcome === 'failed' ? 'failed' : 'retried'] += 1;
  }
  return counts;
};

/**
 * Runs again while each run fills its batch and everything in it went: what a press or the hour leaves goes now, up to
 * the day's budget, and an email pressed during a run is taken by the next. A run with a refusal stops there, so a
 * mail server that is down doesn't spend every row's three tries in a few seconds: the next hour tries again.
 */
export const deliverAll = async (
  delivery: Delivery,
  { maxRuns = 20 }: { maxRuns?: number } = {},
): Promise<DeliveryCounts> => {
  const total: DeliveryCounts = { sent: 0, failed: 0, retried: 0 };
  for (let run = 0; run < maxRuns; run += 1) {
    const counts = await deliverMailings(delivery);
    total.sent += counts.sent;
    total.failed += counts.failed;
    total.retried += counts.retried;
    // A run with a refusal sends less than a whole batch too: one test stops both.
    if (counts.sent < delivery.perRun) {
      break;
    }
  }
  return total;
};
