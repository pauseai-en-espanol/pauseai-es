import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { createHash, randomBytes } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';

import { buildFormsApp } from '../src/app.js';
import { FORMS_TOKEN_HEADER } from '../src/census/public-routes.js';
import './db.js';

/**
 * The link at the end of an email to members, as the forms app reaches the API (member emails spec §7, step E4): its
 * port, its secret, the public role. Fictional people, made and removed here.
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
const publicDb = createDatabase({
  connectionString: env('TEST_PUBLIC_DATABASE_URL'),
  maxConnections: 2,
});
const SECRET = 'a-test-only-forms-token-of-more-than-thirty-two-characters';
const formsApp = buildFormsApp({ unsubscribe: { db: publicDb, token: SECRET, perVisitor: 5 } });
const ADMIN = '0190f8c4-0000-7000-8000-000000000101';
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
  await formsApp.close();
  await publicDb.destroy();
  await superuser.end();
});

/** Someone an email went to, whose row's token is `token`. */
const sentTo = async (token: string): Promise<string> => {
  const { rows } = await superuser.query<{ id: string }>(
    `INSERT INTO app.people (full_name, stage) VALUES ('Persona de baja', 'new') RETURNING id`,
  );
  const person = rows[0]!.id;
  people.push(person);
  const mailing = (
    await superuser.query<{ id: string }>(
      `INSERT INTO app.mailings (subject, body, status, sent_by, sent_at, created_by)
       VALUES ('Asunto', 'Texto.', 'sending', $1, now(), $1) RETURNING id`,
      [ADMIN],
    )
  ).rows[0]!.id;
  mailings.push(mailing);
  await superuser.query(
    `INSERT INTO app.mailing_recipients (mailing_id, person_id, status, sent_at, token_hash)
     VALUES ($1, $2, 'sent', now(), $3)`,
    [mailing, person, createHash('sha256').update(token).digest('hex')],
  );
  return person;
};

const unsubscribe = (token: unknown, secret: string | null = SECRET, from = '192.0.2.10') =>
  formsApp.inject({
    method: 'POST',
    url: '/public/unsubscribe',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': from,
      ...(secret === null ? {} : { [FORMS_TOKEN_HEADER]: secret }),
    },
    payload: JSON.stringify({ token }),
  });

describe('the unsubscribe link, through the forms app’s port (member emails spec §7)', () => {
  it('answers the forms app alone', async () => {
    expect((await unsubscribe('x', null)).statusCode).toBe(404);
    expect(
      (await unsubscribe('x', 'otro-secreto-de-mas-de-treinta-y-dos-caracteres')).statusCode,
    ).toBe(404);
  });

  it('records a no to email for the person the token went to, and answers the same to any token', async () => {
    const token = randomBytes(32).toString('base64url');
    const person = await sentTo(token);
    const known = await unsubscribe(token);
    expect([known.statusCode, known.json()]).toEqual([200, { done: true }]);
    const unknown = await unsubscribe(randomBytes(32).toString('base64url'));
    expect([unknown.statusCode, unknown.json()]).toEqual([200, { done: true }]);
    const { rows } = await superuser.query<{ granted: boolean; source: string }>(
      `SELECT granted, source::text FROM app.consents WHERE person_id = $1 AND kind = 'email'`,
      [person],
    );
    expect(rows).toEqual([{ granted: false, source: 'unsubscribe' }]);
    expect((await unsubscribe('<no es un token>')).statusCode).toBe(400);
  });

  it('takes a few a visitor at a time', async () => {
    const from = '192.0.2.77';
    for (let n = 0; n < 5; n += 1) {
      expect(
        (await unsubscribe(randomBytes(32).toString('base64url'), SECRET, from)).statusCode,
      ).toBe(200);
    }
    expect((await unsubscribe(randomBytes(32).toString('base64url'), SECRET, from)).json()).toEqual(
      {
        error: 'limit',
      },
    );
  });
});
