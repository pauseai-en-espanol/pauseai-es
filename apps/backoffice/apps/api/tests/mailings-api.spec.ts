import type { FastifyInstance } from 'fastify';

import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { MailMessage } from '../src/mail/mailer.js';

import { buildApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import {
  browser,
  createAccount,
  deleteAccount,
  limiterAddress,
  PASSWORD,
  SECRET,
  STAFF_ORIGIN,
  testAddress,
  TOTP_ISSUER,
  totpCode,
} from './auth-fixtures.js';
import './db.js';

/**
 * Correos through the staff API (member emails spec §8, step E2): admins alone write, preview, test, send and stop an
 * email to members; onboarding records a person's "no" to email. Fictional people, made and removed here.
 */

const env = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env.`);
  }
  return value;
};

const authPool = createAuthPool({
  connectionString: env('TEST_AUTH_DATABASE_URL'),
  maxConnections: 4,
});
const superuser = createAuthPool({
  connectionString: env('TEST_SUPERUSER_DATABASE_URL'),
  maxConnections: 1,
});
const appDb = createDatabase({ connectionString: env('TEST_APP_DATABASE_URL'), maxConnections: 2 });

const sent: MailMessage[] = [];
const notices: { sender: string; subject: string; count: number }[] = [];
let deliveries = 0;
const FORMS = 'https://unete.example.org';

const auth = createAuth({
  pool: authPool,
  secret: SECRET,
  staffOrigin: STAFF_ORIGIN,
  totpIssuer: TOTP_ISSUER,
});
const app = buildApp({
  api: {
    auth: { auth, staffOrigin: STAFF_ORIGIN },
    app: appDb,
    mailings: {
      sending: {
        mailer: {
          send: async (message) => {
            sent.push(message);
          },
        },
        productName: 'Producto de prueba',
        formsOrigin: FORMS,
        dailyLimit: 2,
      },
      onSent: async (notice) => {
        notices.push(notice);
      },
      deliver: () => {
        deliveries += 1;
      },
    },
  },
});
/** The same API without mail: drafts work, nothing is sent. */
const withoutMail = buildApp({
  api: { auth: { auth, staffOrigin: STAFF_ORIGIN }, app: appDb },
});

const accounts: string[] = [];
const addresses: string[] = [];
const people: string[] = [];

const staffMemberOn = async (on: FastifyInstance, ...roles: string[]) => {
  const created = await createAccount(authPool);
  accounts.push(created.id);
  const address = testAddress();
  addresses.push(address);
  const who = browser(on, address);
  await who.send('POST', '/api/auth/sign-in/email', { email: created.email, password: PASSWORD });
  const { totpURI } = (
    await who.send('POST', '/api/auth/two-factor/enable', { password: PASSWORD })
  ).json<{ totpURI: string }>();
  await who.send('POST', '/api/auth/two-factor/verify-totp', { code: totpCode(totpURI) });
  await superuser.query(
    'INSERT INTO app.staff (user_id, display_name) SELECT id, name FROM auth.users WHERE id = $1',
    [created.id],
  );
  for (const role of roles) {
    await superuser.query('INSERT INTO app.staff_roles (user_id, role) VALUES ($1, $2)', [
      created.id,
      role,
    ]);
  }
  return { ...created, who };
};

const tag = randomBytes(4).toString('hex');
/** This run's province: the criteria find this run's people alone. */
const PROVINCE = `Provincia de prueba ${tag}`;

/** A fictional person of this run, made as superuser; `arrived` is days ago, or null for unknown. */
const person = async (
  name: string,
  {
    stage = 'new',
    arrived = 10,
    email = true,
  }: { stage?: string; arrived?: number | null; email?: boolean } = {},
): Promise<string> => {
  const { rows } = await superuser.query<{ id: string }>(
    `INSERT INTO app.people (full_name, stage, province, arrived_on)
     VALUES ($1, $2::app.stage, $3, CASE WHEN $4::int IS NULL THEN NULL ELSE current_date - $4::int END)
     RETURNING id`,
    [name, stage, PROVINCE, arrived],
  );
  const id = rows[0]!.id;
  people.push(id);
  if (email) {
    await superuser.query(
      `INSERT INTO app.identities (person_id, kind, value, source) VALUES ($1, 'email', $2, 'manual')`,
      [id, `${name.toLowerCase().replaceAll(' ', '.')}.${tag}@ejemplo.test`],
    );
  }
  return id;
};

const isoDaysAgo = (days: number): string =>
  new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

let admin: Awaited<ReturnType<typeof staffMemberOn>>;
let onboarder: Awaited<ReturnType<typeof staffMemberOn>>;
let outreacher: Awaited<ReturnType<typeof staffMemberOn>>;
const P: Record<string, string> = {};

beforeAll(async () => {
  await app.ready();
  await withoutMail.ready();
  admin = await staffMemberOn(app, 'admin');
  onboarder = await staffMemberOn(app, 'onboarding');
  outreacher = await staffMemberOn(app, 'outreach');
  P.recent = await person('Persona Reciente');
  P.older = await person('Persona Antigua', { stage: 'contacting', arrived: 40 });
  P.unknown = await person('Persona Sin Fecha', { arrived: null });
  P.left = await person('Persona De Baja', { stage: 'left' });
  P.none = await person('Persona Sin Correo', { email: false });
  P.refused = await person('Persona Que No Quiere');
  await superuser.query(
    `INSERT INTO app.consents (person_id, kind, granted, wording_version, source)
     VALUES ($1, 'email', false, 'v1', 'census')`,
    [P.refused],
  );
});

afterAll(async () => {
  // What the tests made, as superuser, past the append-only rules (local test data only).
  await superuser.query("SET session_replication_role = 'replica'");
  await superuser.query(
    `DELETE FROM app.mailing_recipients WHERE mailing_id IN
       (SELECT id FROM app.mailings WHERE created_by = ANY($1::uuid[]))`,
    [accounts],
  );
  await superuser.query('DELETE FROM app.mailings WHERE created_by = ANY($1::uuid[])', [accounts]);
  for (const table of ['app.consents', 'app.person_events', 'app.identities']) {
    await superuser.query(`DELETE FROM ${table} WHERE person_id = ANY($1::uuid[])`, [people]);
  }
  await superuser.query('DELETE FROM app.people WHERE id = ANY($1::uuid[])', [people]);
  await superuser.query('DELETE FROM app.staff_roles WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query('DELETE FROM app.staff WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query("SET session_replication_role = 'origin'");
  for (const id of accounts) {
    await deleteAccount(authPool, id);
  }
  for (const address of addresses) {
    await authPool.query(
      `DELETE FROM rate_limits WHERE key LIKE $1 || '|%' OR key LIKE $2 || '|%'`,
      [address, limiterAddress(address)],
    );
  }
  await app.close();
  await withoutMail.close();
  await appDb.destroy();
  await superuser.end();
  await authPool.end();
});

const DRAFT = {
  subject: 'Reunión de bienvenida',
  body: 'Hola, {nombre}: el jueves os esperamos en la reunión de bienvenida.',
  criteria: { province: PROVINCE },
};

describe('Correos through the staff API (member emails spec §8)', () => {
  let id = '';

  it('is admins’ alone', async () => {
    expect((await onboarder.who.send('GET', '/api/mailings')).statusCode).toBe(403);
    expect((await outreacher.who.send('POST', '/api/mailings', DRAFT)).statusCode).toBe(403);
    const listed = await admin.who.send('GET', '/api/mailings');
    expect(listed.statusCode).toBe(200);
    expect(listed.json<{ sending: unknown }>().sending).toEqual({ dailyLimit: 2 });
  });

  it('refuses in words what the database would, and saves a draft', async () => {
    const wrong = await admin.who.send('POST', '/api/mailings', {
      ...DRAFT,
      body: 'Hola, {name}.',
    });
    expect(wrong.statusCode).toBe(400);
    expect(wrong.json()).toEqual({
      error: 'invalidBody',
      problems: [{ kind: 'unknown', placeholder: '{name}' }],
    });
    const created = await admin.who.send('POST', '/api/mailings', DRAFT);
    expect(created.statusCode).toBe(201);
    id = created.json<{ id: string }>().id;
    const got = await admin.who.send('GET', `/api/mailings/${id}`);
    expect(got.json<{ mailing: { status: string; criteria: unknown } }>().mailing).toMatchObject({
      status: 'draft',
      criteria: { province: PROVINCE },
    });
  });

  it('says who it would reach, who not and why, and how many days the budget takes', async () => {
    const audience = await admin.who.send('GET', `/api/mailings/${id}/audience`);
    expect(audience.statusCode).toBe(200);
    const body = audience.json<{
      count: number;
      people: { id: string; name: string }[];
      leftOut: Record<string, number>;
      unknownArrival: number;
      days: number;
    }>();
    expect(body.count).toBe(3);
    expect(body.people.map((one) => one.id).sort()).toEqual([P.recent, P.older, P.unknown].sort());
    expect(body.leftOut).toEqual({ erased: 0, left: 1, discarded: 0, refused: 1, noEmail: 1 });
    expect(body.unknownArrival).toBe(0);
    expect(body.days).toBe(2);
    // Contact details never leave in a list.
    expect(audience.body).not.toContain('@ejemplo.test');
  });

  it('chooses by "Fecha de alta", leaving out whoever nobody knows it of unless asked', async () => {
    const ranged = { province: PROVINCE, arrivedFrom: isoDaysAgo(20) };
    expect(
      (await admin.who.send('PATCH', `/api/mailings/${id}`, { criteria: ranged })).statusCode,
    ).toBe(200);
    const narrow = (await admin.who.send('GET', `/api/mailings/${id}/audience`)).json<{
      count: number;
      unknownArrival: number;
    }>();
    expect([narrow.count, narrow.unknownArrival]).toEqual([1, 1]);
    await admin.who.send('PATCH', `/api/mailings/${id}`, {
      criteria: { ...ranged, includeUnknownArrival: true },
    });
    const wide = (await admin.who.send('GET', `/api/mailings/${id}/audience`)).json<{
      count: number;
      unknownArrival: number;
    }>();
    expect([wide.count, wide.unknownArrival]).toEqual([2, 0]);
  });

  it('sends the admin a test, to their own address, greeting them, with links that say no for nobody', async () => {
    expect((await admin.who.send('POST', `/api/mailings/${id}/test`)).statusCode).toBe(204);
    const test = sent.at(-1)!;
    expect(test.to).toBe(admin.email);
    expect(test.subject).toBe('[Prueba] Reunión de bienvenida');
    // As the email will go: from the admin, through the association (PLAN R103).
    expect(test.fromName).toBe('Persona de ejemplo vía Producto de prueba');
    expect(test.text).toContain('formas parte de la comunidad de Producto de prueba.');
    expect((await admin.who.send('GET', '/api/mailings/from')).json()).toEqual({
      from: 'Persona de ejemplo vía Producto de prueba',
      community: 'Producto de prueba',
    });
    expect(test.text).toContain('Hola, Persona de ejemplo: el jueves');
    expect(test.text).toContain(`\n-- \n`);
    expect(test.text).toContain(`${FORMS}/baja?t=prueba`);
    expect(test.text).toContain(`${FORMS}/privacidad`);
    expect(test.unsubscribeUrl).toBe(`${FORMS}/baja/confirmar?t=prueba`);
  });

  it('takes Ajustes’ Reply-To but no sender’s name, and lets an admin send ten an hour', async () => {
    // Who emails come from isn't a setting any more (PLAN R103).
    expect(
      (await admin.who.send('PATCH', '/api/settings', { mailingFromName: 'Otra persona' }))
        .statusCode,
    ).toBe(400);
    const saved = await admin.who.send('PATCH', '/api/settings', {
      mailingReplyTo: ' Hola@Ejemplo.test ',
    });
    expect(saved.statusCode).toBe(204);
    try {
      const settings = (await admin.who.send('GET', '/api/settings')).json<
        Record<string, unknown>
      >();
      expect(settings).toMatchObject({ mailingReplyTo: 'hola@ejemplo.test' });
      expect(settings).not.toHaveProperty('mailingFromName');
      expect((await admin.who.send('POST', `/api/mailings/${id}/test`)).statusCode).toBe(204);
      expect(sent.at(-1)).toMatchObject({
        fromName: 'Persona de ejemplo vía Producto de prueba',
        replyTo: 'hola@ejemplo.test',
      });
      // Two tests so far this hour; eight more go, the eleventh doesn't.
      for (let n = 3; n <= 10; n += 1) {
        expect((await admin.who.send('POST', `/api/mailings/${id}/test`)).statusCode).toBe(204);
      }
      expect((await admin.who.send('POST', `/api/mailings/${id}/test`)).json()).toEqual({
        error: 'tooMany',
      });
    } finally {
      await admin.who.send('PATCH', '/api/settings', { mailingReplyTo: null });
    }
  });

  it('sends only with a second factor of the last 12 hours (PLAN D23)', async () => {
    const stale = await staffMemberOn(app, 'admin');
    const created = await stale.who.send('POST', '/api/mailings', DRAFT);
    const draft = created.json<{ id: string }>().id;
    await authPool.query(
      `UPDATE sessions SET created_at = now() - interval '13 hours', expires_at = now() + interval '1 hour'
        WHERE user_id = $1`,
      [stale.id],
    );
    const pressed = await stale.who.send('POST', `/api/mailings/${draft}/send`, { expected: 2 });
    expect([pressed.statusCode, pressed.json()]).toEqual([403, { error: 'stepUp' }]);
    expect((await stale.who.send('GET', `/api/mailings/${draft}`)).json()).toMatchObject({
      mailing: { status: 'draft' },
    });
  });

  it('sends only the number the admin saw, then says so to the team and starts delivering', async () => {
    const changed = await admin.who.send('POST', `/api/mailings/${id}/send`, { expected: 5 });
    expect(changed.statusCode).toBe(409);
    expect(changed.json()).toEqual({ error: 'changed', count: 2 });
    const pressed = await admin.who.send('POST', `/api/mailings/${id}/send`, { expected: 2 });
    expect(pressed.statusCode).toBe(202);
    expect(pressed.json()).toEqual({ count: 2 });
    expect(notices).toEqual([
      { sender: 'Persona de ejemplo', subject: 'Reunión de bienvenida', count: 2 },
    ]);
    expect(deliveries).toBe(1);
    const { rows } = await superuser.query<{ person_id: string; status: string }>(
      'SELECT person_id, status::text FROM app.mailing_recipients WHERE mailing_id = $1',
      [id],
    );
    expect(Object.fromEntries(rows.map((row) => [row.person_id, row.status]))).toEqual({
      [P.recent]: 'queued',
      [P.unknown]: 'queued',
    });
  });

  it('never changes, deletes, previews or sends again what went out', async () => {
    for (const [method, url, body] of [
      ['POST', `/api/mailings/${id}/send`, { expected: 2 }],
      ['PATCH', `/api/mailings/${id}`, { subject: 'Otro' }],
      ['DELETE', `/api/mailings/${id}`, undefined],
      ['GET', `/api/mailings/${id}/audience`, undefined],
    ] as const) {
      const answer = await admin.who.send(method, url, body);
      expect({ url, method, status: answer.statusCode, body: answer.json() }).toEqual({
        url,
        method,
        status: 409,
        body: { error: 'notDraft' },
      });
    }
  });

  it('lists who it went to by name, never by address', async () => {
    const listed = await admin.who.send('GET', `/api/mailings/${id}/recipients`);
    expect(listed.statusCode).toBe(200);
    const { recipients } = listed.json<{
      recipients: { person: { id: string }; status: string }[];
    }>();
    expect(recipients.map((one) => one.status)).toEqual(['queued', 'queued']);
    expect(listed.body).not.toContain('@ejemplo.test');
  });

  it('stops, once', async () => {
    const stopped = await admin.who.send('POST', `/api/mailings/${id}/stop`);
    expect(stopped.statusCode).toBe(200);
    expect(
      stopped.json<{ mailing: { status: string; stoppedBy: string } }>().mailing,
    ).toMatchObject({ status: 'stopped', stoppedBy: 'Persona de ejemplo' });
    expect((await admin.who.send('POST', `/api/mailings/${id}/stop`)).json()).toEqual({
      error: 'notSending',
    });
  });

  it('refuses to send to nobody, and deletes a draft', async () => {
    const created = await admin.who.send('POST', '/api/mailings', {
      ...DRAFT,
      criteria: { province: `${PROVINCE} que no existe` },
    });
    const empty = created.json<{ id: string }>().id;
    expect(
      (await admin.who.send('POST', `/api/mailings/${empty}/send`, { expected: 1 })).json(),
    ).toEqual({ error: 'nobody' });
    expect((await admin.who.send('DELETE', `/api/mailings/${empty}`)).statusCode).toBe(204);
    expect((await admin.who.send('GET', `/api/mailings/${empty}`)).statusCode).toBe(404);
  });

  it('without mail, keeps drafts and sends nothing, a test neither', async () => {
    const bare = await staffMemberOn(withoutMail, 'admin');
    const created = await bare.who.send('POST', '/api/mailings', DRAFT);
    expect(created.statusCode).toBe(201);
    const draft = created.json<{ id: string }>().id;
    expect((await bare.who.send('POST', `/api/mailings/${draft}/test`)).json()).toEqual({
      error: 'mail',
    });
    expect(
      (await bare.who.send('POST', `/api/mailings/${draft}/send`, { expected: 3 })).json(),
    ).toEqual({ error: 'mail' });
  });
});

describe('a person’s answer to email (member emails spec §7)', () => {
  it('is recorded by onboarding at their request, shown on their page, and found in Personas', async () => {
    expect(
      (
        await outreacher.who.send('POST', `/api/people/${P.recent}/email-answer`, {
          granted: false,
        })
      ).statusCode,
    ).toBe(403);
    const said = await onboarder.who.send('POST', `/api/people/${P.recent}/email-answer`, {
      granted: false,
    });
    expect(said.statusCode).toBe(200);
    expect(said.json()).toMatchObject({ emailAnswer: { granted: false, source: 'manual' } });
    const page = await onboarder.who.send('GET', `/api/people/${P.recent}`);
    expect(page.json<{ person: { emailAnswer: unknown } }>().person.emailAnswer).toMatchObject({
      granted: false,
      source: 'manual',
    });
    const refused = await onboarder.who.send(
      'GET',
      `/api/people?email=refused&province=${encodeURIComponent(PROVINCE)}`,
    );
    expect(
      refused
        .json<{ people: { id: string }[] }>()
        .people.map((one) => one.id)
        .sort(),
    ).toEqual([P.recent, P.refused].sort());
    const none = await onboarder.who.send(
      'GET',
      `/api/people?email=none&province=${encodeURIComponent(PROVINCE)}`,
    );
    expect(none.json<{ people: { id: string }[] }>().people.map((one) => one.id)).toEqual([P.none]);
    // Back again, at their request.
    const back = await onboarder.who.send('POST', `/api/people/${P.recent}/email-answer`, {
      granted: true,
    });
    expect(back.json()).toMatchObject({ emailAnswer: { granted: true } });
  });
});
