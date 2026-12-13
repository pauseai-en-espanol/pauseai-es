import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { createHash, randomBytes } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';

import type { MailMessage } from '../src/mail/mailer.js';

import { deliverAll, deliverMailings, outcomeOf } from '../src/mail/mailings.js';
import './db.js';

/**
 * Delivering emails to members (member emails spec §6, step E3), as the API and its job run it: the app role without
 * an actor, a fake mailer. Fictional people, made and removed here; each email is pressed as the fixtures' admin.
 */

const env = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env.`);
  }
  return value;
};

const superuser = createAuthPool({
  connectionString: env('TEST_SUPERUSER_DATABASE_URL'),
  maxConnections: 1,
});
const app = createDatabase({ connectionString: env('TEST_APP_DATABASE_URL'), maxConnections: 2 });

/** The fixtures' first admin (packages/db/tests/fixtures.ts). */
const ADMIN = '0190f8c4-0000-7000-8000-000000000101';
const FORMS = 'https://unete.example.org';
const tag = randomBytes(4).toString('hex');
const people: string[] = [];
const mailings: string[] = [];

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  await superuser.query('DELETE FROM app.mailing_recipients WHERE mailing_id = ANY($1::uuid[])', [
    mailings,
  ]);
  await superuser.query('DELETE FROM app.mailings WHERE id = ANY($1::uuid[])', [mailings]);
  for (const table of ['app.consents', 'app.person_events', 'app.identities']) {
    await superuser.query(`DELETE FROM ${table} WHERE person_id = ANY($1::uuid[])`, [people]);
  }
  await superuser.query('DELETE FROM app.people WHERE id = ANY($1::uuid[])', [people]);
  await superuser.query("SET session_replication_role = 'origin'");
  await app.destroy();
  await superuser.end();
});

/** A fictional person with an email, as superuser. */
const person = async (name: string | null): Promise<{ id: string; email: string }> => {
  const { rows } = await superuser.query<{ id: string }>(
    `INSERT INTO app.people (full_name, stage) VALUES ($1, 'new') RETURNING id`,
    [name],
  );
  const id = rows[0]!.id;
  people.push(id);
  const email = `entrega.${tag}.${people.length}@ejemplo.test`;
  await superuser.query(
    `INSERT INTO app.identities (person_id, kind, value, source) VALUES ($1, 'email', $2, 'manual')`,
    [id, email],
  );
  return { id, email };
};

/** An email pressed for these people by the fixtures' admin, through the staff app's functions. */
const pressed = async (
  ids: string[],
  { body = 'Hola, {nombre}: os esperamos.', replyTo = null as string | null } = {},
): Promise<string> => {
  await superuser.query('BEGIN');
  try {
    await superuser.query(
      `SELECT set_config('app.user_id', $1, true), set_config('app.aal', '2', true),
              set_config('app.channel', 'web', true)`,
      [ADMIN],
    );
    const { rows } = await superuser.query<{ id: string }>(
      `INSERT INTO app.mailings (subject, body, reply_to) VALUES ('Reunión de bienvenida', $1, $2) RETURNING id`,
      [body, replyTo],
    );
    const id = rows[0]!.id;
    await superuser.query('SELECT private.queue_mailing($1, $2::uuid[])', [id, ids]);
    await superuser.query('COMMIT');
    mailings.push(id);
    return id;
  } catch (error) {
    await superuser.query('ROLLBACK');
    throw error;
  }
};

const recipients = async (mailing: string) =>
  (
    await superuser.query<{
      person_id: string;
      status: string;
      tries: number;
      failure: string | null;
      token_hash: string | null;
    }>(
      `SELECT person_id, status::text, tries, failure, token_hash FROM app.mailing_recipients
        WHERE mailing_id = $1`,
      [mailing],
    )
  ).rows;

/** How many emails to members were handed over in the last 24 hours: the budget other tests already spent. */
const spent = async (): Promise<number> =>
  (
    await superuser.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM app.mailing_recipients WHERE claimed_at > now() - interval '24 hours'`,
    )
  ).rows[0]!.n;

const fakeMailer = (refuse: (message: MailMessage) => unknown = () => undefined) => {
  const sent: MailMessage[] = [];
  return {
    sent,
    mailer: {
      send: async (message: MailMessage) => {
        const error = refuse(message);
        if (error) {
          throw error;
        }
        sent.push(message);
      },
    },
  };
};

const run = async (
  mailer: { send: (message: MailMessage) => Promise<void> },
  { dailyLimit = 1000, perRun = 50, pauses = [] as number[] } = {},
) =>
  deliverMailings({
    app,
    mailer,
    productName: 'Producto de prueba',
    formsOrigin: FORMS,
    dailyLimit,
    perRun,
    pauseMs: 2000,
    sleep: async (ms) => {
      pauses.push(ms);
    },
  });

describe('delivering emails to members (member emails spec §6)', () => {
  it('sends each person their own, with a link that says no for them alone, and closes their row', async () => {
    const ana = await person('Ana Entrega');
    const nameless = await person(null);
    const id = await pressed([ana.id, nameless.id], { replyTo: 'respuestas@ejemplo.test' });
    const { mailer, sent } = fakeMailer();
    const pauses: number[] = [];
    expect(await run(mailer, { pauses })).toEqual({ sent: 2, failed: 0, retried: 0 });
    expect(pauses).toEqual([2000]);
    const toAna = sent.find((message) => message.to === ana.email)!;
    expect(toAna.subject).toBe('Reunión de bienvenida');
    // From whoever pressed send, through the association (PLAN R103).
    expect(toAna.fromName).toBe('Persona adminA vía Producto de prueba');
    expect(toAna.text).toContain('formas parte de la comunidad de Producto de prueba.');
    expect(toAna.replyTo).toBe('respuestas@ejemplo.test');
    expect(toAna.text).toMatch(/^Hola, Ana Entrega: os esperamos\.\n\n-- \n/u);
    expect(sent.find((message) => message.to === nameless.email)!.text).toMatch(
      /^Hola: os esperamos\./u,
    );
    // The token in the link is the one whose hash the row keeps, and the one-click address carries it too.
    const token = new URL(/https:\/\/\S+\/baja\?t=\S+/u.exec(toAna.text)![0]).searchParams.get(
      't',
    )!;
    expect(toAna.unsubscribeUrl).toBe(`${FORMS}/baja/confirmar?t=${token}`);
    const rows = await recipients(id);
    expect(rows.find((row) => row.person_id === ana.id)).toMatchObject({
      status: 'sent',
      tries: 1,
      token_hash: createHash('sha256').update(token).digest('hex'),
    });
    expect(new Set(rows.map((row) => row.token_hash)).size).toBe(2);
    // Each email's link is its own row's, the person without a name's too.
    for (const [who, message] of [
      [ana, toAna],
      [nameless, sent.find((one) => one.to === nameless.email)!],
    ] as const) {
      const own = new URL(/https:\/\/\S+\/baja\?t=\S+/u.exec(message.text)![0]).searchParams.get(
        't',
      )!;
      expect(rows.find((row) => row.person_id === who.id)?.token_hash).toBe(
        createHash('sha256').update(own).digest('hex'),
      );
    }
    const events = await superuser.query<{ person_id: string; data: unknown }>(
      `SELECT person_id, data FROM app.person_events WHERE kind = 'emailed' AND person_id = ANY($1::uuid[])`,
      [[ana.id, nameless.id]],
    );
    expect(events.rows).toHaveLength(2);
    expect(
      (await superuser.query('SELECT status::text FROM app.mailings WHERE id = $1', [id])).rows[0],
    ).toEqual({
      status: 'sent',
    });
  });

  it('never signs with a name from Ajustes, which an admin could set to someone else’s (PLAN R103)', async () => {
    const one = await person('Con remitente');
    await pressed([one.id]);
    await superuser.query("UPDATE app.settings SET mailing_from_name = 'Otra persona'");
    try {
      const { mailer, sent } = fakeMailer();
      await run(mailer);
      const message = sent.find((each) => each.to === one.email);
      expect(message?.fromName).toBe('Persona adminA vía Producto de prueba');
      expect(message?.text).not.toContain('Otra persona');
    } finally {
      await superuser.query('UPDATE app.settings SET mailing_from_name = NULL');
    }
  });

  it('stays within the day’s budget, and carries on the next time', async () => {
    const three = [await person('Uno'), await person('Dos'), await person('Tres')];
    const id = await pressed(three.map((one) => one.id));
    const { mailer, sent } = fakeMailer();
    const dailyLimit = (await spent()) + 2;
    expect(await run(mailer, { dailyLimit })).toEqual({ sent: 2, failed: 0, retried: 0 });
    expect(await run(mailer, { dailyLimit })).toEqual({ sent: 0, failed: 0, retried: 0 });
    expect(await run(mailer, { dailyLimit: dailyLimit + 1 })).toEqual({
      sent: 1,
      failed: 0,
      retried: 0,
    });
    expect(sent).toHaveLength(3);
    expect((await recipients(id)).every((row) => row.status === 'sent')).toBe(true);
  });

  it('gives up on an address the mail server refuses, and tries again what it puts off, three times', async () => {
    const refused = await person('Rechazada');
    const later = await person('Más tarde');
    const id = await pressed([refused.id, later.id]);
    const { mailer } = fakeMailer((message) =>
      message.to === refused.email
        ? Object.assign(new Error(`550 5.1.1 <${refused.email}>: no such user`), {
            responseCode: 550,
          })
        : Object.assign(new Error('421 try later'), { responseCode: 421 }),
    );
    expect(await run(mailer)).toEqual({ sent: 0, failed: 1, retried: 1 });
    expect(await run(mailer)).toEqual({ sent: 0, failed: 0, retried: 1 });
    expect(await run(mailer)).toEqual({ sent: 0, failed: 0, retried: 1 });
    expect(await run(mailer)).toEqual({ sent: 0, failed: 0, retried: 0 });
    const rows = Object.fromEntries((await recipients(id)).map((row) => [row.person_id, row]));
    expect(rows[refused.id]).toMatchObject({ status: 'failed', failure: '550', tries: 1 });
    expect(rows[later.id]).toMatchObject({ status: 'failed', failure: '421', tries: 3 });
  });

  it('sends nothing of an email once it is stopped', async () => {
    const one = await person('Detenida');
    const id = await pressed([one.id]);
    await superuser.query(`UPDATE app.mailings SET status = 'stopped' WHERE id = $1`, [id]);
    const { mailer, sent } = fakeMailer();
    await run(mailer);
    expect(sent.filter((message) => message.to === one.email)).toEqual([]);
    expect((await recipients(id))[0]?.status).toBe('queued');
  });

  it('runs again while each batch goes whole, and stops at the first refusal', async () => {
    const five = await Promise.all(
      ['A', 'B', 'C', 'D', 'E'].map((letter) => person(`Lote ${letter}`)),
    );
    await pressed(five.map((one) => one.id));
    const { mailer, sent } = fakeMailer();
    const base = { app, mailer, productName: 'Producto de prueba', formsOrigin: FORMS, pauseMs: 0 };
    // Two at a time: three runs, the last with one.
    expect(await deliverAll({ ...base, dailyLimit: 1000, perRun: 2 })).toEqual({
      sent: 5,
      failed: 0,
      retried: 0,
    });
    expect(sent).toHaveLength(5);
    const down = await Promise.all(['F', 'G', 'H'].map((letter) => person(`Caída ${letter}`)));
    await pressed(down.map((one) => one.id));
    const failing = fakeMailer(() => Object.assign(new Error('421 later'), { responseCode: 421 }));
    // A mail server that puts everything off: one run, each row tried once.
    expect(
      await deliverAll({ ...base, mailer: failing.mailer, dailyLimit: 1000, perRun: 2 }),
    ).toEqual({
      sent: 0,
      failed: 0,
      retried: 2,
    });
  });

  it('keeps a failure’s code, never its words, which quote the address', () => {
    expect(
      outcomeOf(Object.assign(new Error('550 <ana@ejemplo.test> unknown'), { responseCode: 550 })),
    ).toEqual({ outcome: 'failed', failure: '550' });
    expect(outcomeOf(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' }))).toEqual({
      outcome: 'retry',
      failure: 'ETIMEDOUT',
    });
    expect(outcomeOf(new Error('what'))).toEqual({ outcome: 'retry', failure: 'unknown' });
  });
});
