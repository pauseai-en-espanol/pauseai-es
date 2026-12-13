import type { DB } from '@backoffice/db/generated/db';
import type { Stage } from '@backoffice/domain/stages';

import { sql, type Transaction } from 'kysely';

import { type PeopleFilter, peopleIds, type PersonSummary, summariesOf } from '../people/people.js';

/**
 * Emails to members (ADR-0007; member emails spec): drafts, who an email would reach, the press, "Detener" and who it
 * went to, for admins alone (D27), as the database decides again. Delivery is mail/mailings.ts.
 */

export const MAILINGS = sql<{ ok: boolean }>`SELECT private.staff_can('admin') AS ok`;

/** An email goes to 5,000 people at most (migration mailings). */
export const MAX_AUDIENCE = 5000;

export const MAILING_STATUSES = ['draft', 'sending', 'stopped', 'sent'] as const;
export type MailingStatus = (typeof MAILING_STATUSES)[number];
export const RECIPIENT_STATUSES = [
  'queued',
  'sending',
  'sent',
  'failed',
  'skipped',
  'unconfirmed',
] as const;
export type RecipientStatus = (typeof RECIPIENT_STATUSES)[number];
export const LEFT_OUT = ['erased', 'left', 'discarded', 'refused', 'no_email'] as const;
export type LeftOut = (typeof LEFT_OUT)[number];

/** Who an email is meant for (spec §4): Personas' filter, without what changes by the hour. */
export interface MailingCriteria {
  stages?: Stage[];
  /** `none`, or a staff member's id. */
  owner?: string;
  inCommunity?: boolean;
  team?: boolean;
  source?: string;
  /** "Llegó por": an entry's id, or `none`. */
  arrival?: string;
  arrivedFrom?: string;
  arrivedTo?: string;
  includeUnknownArrival?: boolean;
  province?: string;
  country?: string;
}

export const filterOfCriteria = (criteria: MailingCriteria): PeopleFilter => ({
  stages: criteria.stages,
  owner: criteria.owner,
  inCommunity: criteria.inCommunity,
  team: criteria.team,
  source: criteria.source,
  arrival: criteria.arrival,
  arrivedFrom: criteria.arrivedFrom,
  arrivedTo: criteria.arrivedTo,
  includeUnknownArrival: criteria.includeUnknownArrival,
  province: criteria.province,
  country: criteria.country,
});

export interface MailingInput {
  subject: string;
  body: string;
  bodyNameless: string | null;
  replyTo: string | null;
  criteria: MailingCriteria;
}

export type RecipientCounts = Record<RecipientStatus, number>;

export interface MailingSummary {
  id: string;
  subject: string;
  status: MailingStatus;
  createdBy: string | null;
  createdAt: string;
  sentBy: string | null;
  sentAt: string | null;
  stoppedAt: string | null;
  counts: RecipientCounts;
}

export interface Mailing extends MailingSummary {
  body: string;
  bodyNameless: string | null;
  replyTo: string | null;
  criteria: MailingCriteria;
  stoppedBy: string | null;
  updatedAt: string;
}

/** A refusal of the emails' own, which the routes answer in words. */
export class MailingRefusal extends Error {
  constructor(
    readonly status: number,
    readonly key: 'notFound' | 'notDraft' | 'notSending' | 'changed' | 'nobody' | 'tooMany',
    readonly extra: Record<string, unknown> = {},
  ) {
    super(key);
  }
}

const instant = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);

const emptyCounts = (): RecipientCounts => ({
  queued: 0,
  sending: 0,
  sent: 0,
  failed: 0,
  skipped: 0,
  unconfirmed: 0,
});

/** How many rows of each email stand in each state. */
const countsOf = async (
  trx: Transaction<DB>,
  ids: string[],
): Promise<Map<string, RecipientCounts>> => {
  const counts = new Map(ids.map((id) => [id, emptyCounts()]));
  if (ids.length === 0) {
    return counts;
  }
  const { rows } = await sql<{ mailing_id: string; status: RecipientStatus; n: number }>`
    SELECT mailing_id, status::text AS status, count(*)::int AS n FROM app.mailing_recipients
     WHERE mailing_id = ANY (${ids}::uuid[]) GROUP BY 1, 2`.execute(trx);
  for (const row of rows) {
    const mine = counts.get(row.mailing_id);
    if (mine) {
      mine[row.status] = row.n;
    }
  }
  return counts;
};

const SUMMARY_COLUMNS = sql`m.id, m.subject, m.status::text AS status, c.display_name AS "createdBy",
  ${instant('m.created_at')} AS "createdAt", s.display_name AS "sentBy", ${instant('m.sent_at')} AS "sentAt",
  ${instant('m.stopped_at')} AS "stoppedAt"`;
const FROM = sql`app.mailings m
  LEFT JOIN app.staff c ON c.user_id = m.created_by
  LEFT JOIN app.staff s ON s.user_id = m.sent_by
  LEFT JOIN app.staff t ON t.user_id = m.stopped_by`;

/** Correos: every email, newest first, with its counts. */
export const listMailings = async (trx: Transaction<DB>): Promise<MailingSummary[]> => {
  const { rows } = await sql<Omit<MailingSummary, 'counts'>>`
    SELECT ${SUMMARY_COLUMNS} FROM ${FROM} ORDER BY m.created_at DESC, m.id DESC LIMIT 500`.execute(
    trx,
  );
  const counts = await countsOf(
    trx,
    rows.map((row) => row.id),
  );
  return rows.map((row) => ({ ...row, counts: counts.get(row.id) ?? emptyCounts() }));
};

export const getMailing = async (
  trx: Transaction<DB>,
  id: string,
  { lock = false }: { lock?: boolean } = {},
): Promise<Mailing | undefined> => {
  const { rows } = await sql<Omit<Mailing, 'counts'>>`
    SELECT ${SUMMARY_COLUMNS}, m.body, m.body_nameless AS "bodyNameless", m.reply_to AS "replyTo", m.criteria,
           t.display_name AS "stoppedBy", ${instant('m.updated_at')} AS "updatedAt"
      FROM ${FROM} WHERE m.id = ${id} ${lock ? sql`FOR UPDATE OF m` : sql``}`.execute(trx);
  const row = rows[0];
  if (!row) {
    return undefined;
  }
  return { ...row, counts: (await countsOf(trx, [id])).get(id) ?? emptyCounts() };
};

const draftOf = async (trx: Transaction<DB>, id: string): Promise<Mailing> => {
  const mailing = await getMailing(trx, id, { lock: true });
  if (!mailing) {
    throw new MailingRefusal(404, 'notFound');
  }
  if (mailing.status !== 'draft') {
    throw new MailingRefusal(409, 'notDraft');
  }
  return mailing;
};

export const createMailing = async (trx: Transaction<DB>, input: MailingInput): Promise<string> => {
  const { rows } = await sql<{ id: string }>`
    INSERT INTO app.mailings (subject, body, body_nameless, reply_to, criteria)
    VALUES (${input.subject}, ${input.body}, ${input.bodyNameless}, ${input.replyTo},
            ${JSON.stringify(input.criteria)}::jsonb)
    RETURNING id`.execute(trx);
  return rows[0]!.id;
};

/** A draft's change; an email that went out doesn't change (`notDraft`). */
export const updateMailing = async (
  trx: Transaction<DB>,
  id: string,
  change: Partial<MailingInput>,
): Promise<void> => {
  const current = await draftOf(trx, id);
  const next: MailingInput = {
    subject: change.subject ?? current.subject,
    body: change.body ?? current.body,
    bodyNameless: 'bodyNameless' in change ? (change.bodyNameless ?? null) : current.bodyNameless,
    replyTo: 'replyTo' in change ? (change.replyTo ?? null) : current.replyTo,
    criteria: change.criteria ?? current.criteria,
  };
  await sql`
    UPDATE app.mailings
       SET subject = ${next.subject}, body = ${next.body}, body_nameless = ${next.bodyNameless},
           reply_to = ${next.replyTo}, criteria = ${JSON.stringify(next.criteria)}::jsonb
     WHERE id = ${id}`.execute(trx);
};

export const deleteMailing = async (trx: Transaction<DB>, id: string): Promise<void> => {
  await draftOf(trx, id);
  await sql`DELETE FROM app.mailings WHERE id = ${id}`.execute(trx);
};

export interface Audience {
  /** Who would get it, in the filter's order. */
  ids: string[];
  /** Who the filter finds but won't get it, by why. */
  leftOut: Record<LeftOut, number>;
  /** With a range of "Fecha de alta" and without "Incluir…", those left out because nobody knows theirs. */
  unknownArrival: number;
  /** More than an email may go to: the filter found over MAX_AUDIENCE. */
  tooMany: boolean;
}

/** Who an email with these criteria would reach now, as the admin sees them (spec §4). */
export const audienceOf = async (
  trx: Transaction<DB>,
  me: string,
  criteria: MailingCriteria,
): Promise<Audience> => {
  const filter = filterOfCriteria(criteria);
  const found = await peopleIds(trx, me, filter, MAX_AUDIENCE + 1);
  const tooMany = found.length > MAX_AUDIENCE;
  const asked = found.slice(0, MAX_AUDIENCE);
  const { rows } = await sql<{ person_id: string; left_out: LeftOut | 'merged' | null }>`
    SELECT person_id, left_out FROM private.mailing_audience(${asked}::uuid[])`.execute(trx);
  const verdicts = new Map(rows.map((row) => [row.person_id, row.left_out]));
  const leftOut: Record<LeftOut, number> = {
    erased: 0,
    left: 0,
    discarded: 0,
    refused: 0,
    no_email: 0,
  };
  const ids: string[] = [];
  for (const id of asked) {
    const verdict = verdicts.get(id);
    if (verdict === null) {
      ids.push(id);
    } else if (verdict && verdict !== 'merged') {
      leftOut[verdict] += 1;
    }
  }
  let unknownArrival = 0;
  if ((criteria.arrivedFrom || criteria.arrivedTo) && !criteria.includeUnknownArrival) {
    unknownArrival = (
      await peopleIds(
        trx,
        me,
        {
          ...filter,
          arrivedFrom: undefined,
          arrivedTo: undefined,
          arrivedOn: 'unknown',
        },
        MAX_AUDIENCE,
      )
    ).length;
  }
  return { ids, leftOut, unknownArrival, tooMany };
};

/** Summaries of these people, in this order. */
export const summariesInOrder = async (
  trx: Transaction<DB>,
  ids: string[],
): Promise<PersonSummary[]> => {
  const byId = new Map((await summariesOf(trx, ids)).map((person) => [person.id, person]));
  return ids.flatMap((id) => {
    const person = byId.get(id);
    return person ? [person] : [];
  });
};

/**
 * The press (spec §6): the audience again, refused if it isn't the `expected` count the admin saw (`changed`), then
 * private.queue_mailing, which queues only whom the audience admits. How many it went to.
 */
export const sendMailing = async (
  trx: Transaction<DB>,
  me: string,
  id: string,
  expected: number,
): Promise<number> => {
  const mailing = await draftOf(trx, id);
  const audience = await audienceOf(trx, me, mailing.criteria);
  if (audience.tooMany) {
    throw new MailingRefusal(409, 'tooMany');
  }
  if (audience.ids.length === 0) {
    throw new MailingRefusal(409, 'nobody');
  }
  if (audience.ids.length !== expected) {
    throw new MailingRefusal(409, 'changed', { count: audience.ids.length });
  }
  const { rows } = await sql<{ n: number }>`
    SELECT private.queue_mailing(${id}, ${audience.ids}::uuid[]) AS n`.execute(trx);
  return rows[0]!.n;
};

/** "Detener": what hasn't gone stays unsent. */
export const stopMailing = async (trx: Transaction<DB>, id: string): Promise<void> => {
  const mailing = await getMailing(trx, id, { lock: true });
  if (!mailing) {
    throw new MailingRefusal(404, 'notFound');
  }
  if (mailing.status !== 'sending') {
    throw new MailingRefusal(409, 'notSending');
  }
  await sql`UPDATE app.mailings SET status = 'stopped' WHERE id = ${id}`.execute(trx);
};

export interface Recipient {
  person: PersonSummary;
  status: RecipientStatus;
  reason: LeftOut | null;
  sentAt: string | null;
}

/** Who an email went to, a page at a time, by name: never an address. */
export const recipientsOf = async (
  trx: Transaction<DB>,
  id: string,
  { cursor, limit = 100 }: { cursor?: string | undefined; limit?: number } = {},
): Promise<{ recipients: Recipient[]; next: string | null }> => {
  const after = cursor && /^[0-9a-f-]{36}$/u.test(cursor) ? cursor : null;
  const { rows } = await sql<{
    id: string;
    person_id: string;
    status: RecipientStatus;
    reason: LeftOut | null;
    sent_at: string | null;
  }>`
    SELECT q.id, q.person_id, q.status::text AS status, q.reason, ${instant('q.sent_at')} AS sent_at
      FROM app.mailing_recipients q
     WHERE q.mailing_id = ${id} ${after ? sql`AND q.id > ${after}::uuid` : sql``}
     ORDER BY q.id LIMIT ${limit + 1}`.execute(trx);
  const page = rows.slice(0, limit);
  const people = new Map(
    (
      await summariesOf(
        trx,
        page.map((row) => row.person_id),
      )
    ).map((person) => [person.id, person]),
  );
  return {
    recipients: page.flatMap((row) => {
      const person = people.get(row.person_id);
      return person
        ? [{ person, status: row.status, reason: row.reason, sentAt: row.sent_at }]
        : [];
    }),
    next: rows.length > limit ? (page.at(-1)?.id ?? null) : null,
  };
};

/** Who emails come from and where replies go, from Ajustes (spec §5). */
export const mailingSettings = async (
  trx: Transaction<DB>,
): Promise<{ fromName: string | null; replyTo: string | null }> => {
  const { rows } = await sql<{ from_name: string | null; reply_to: string | null }>`
    SELECT mailing_from_name AS from_name, mailing_reply_to AS reply_to FROM app.settings`.execute(
    trx,
  );
  return { fromName: rows[0]?.from_name ?? null, replyTo: rows[0]?.reply_to ?? null };
};

export interface EmailAnswer {
  granted: boolean;
  /** When it was given. */
  at: string;
  /** Where it came from: `census`, `unsubscribe` (the link) or `manual` (staff, at their request). */
  source: string;
}

/** A person's latest answer to email (spec §7), in them or anyone merged into them; null when never asked. */
export const emailAnswerOf = async (
  trx: Transaction<DB>,
  person: string,
): Promise<EmailAnswer | null> => {
  const { rows } = await sql<EmailAnswer>`
    WITH RECURSIVE chain (id) AS (
      SELECT ${person}::uuid
      UNION
      SELECT p.id FROM chain c JOIN app.people p ON p.merged_into = c.id)
    SELECT k.granted, ${instant('k.given_at')} AS at, k.source::text AS source
      FROM chain c JOIN app.consents k ON k.person_id = c.id AND k.kind = 'email'
     ORDER BY k.given_at DESC, k.created_at DESC, k.id DESC LIMIT 1`.execute(trx);
  return rows[0] ?? null;
};

/** A person's answer to email, recorded by staff at their request (spec §7). */
export const recordEmailAnswer = async (
  trx: Transaction<DB>,
  person: string,
  granted: boolean,
): Promise<void> => {
  await sql`INSERT INTO app.consents (person_id, kind, granted, wording_version, source)
            VALUES (${person}, 'email', ${granted}, 'staff', 'manual')`.execute(trx);
};
