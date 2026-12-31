import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import { NoAnswer, type Question } from '../src/translating/ask.js';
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
 * «Traducir con IA» through the staff API (ADR-0009): who may ask, what Claude is told, and what comes back. Claude is a
 * stand-in, `answer`, and what it was asked is in `asked`.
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

const asked: Question[] = [];
let answer: (question: Question) => Promise<unknown>;

const built = (withClaude: boolean) =>
  buildApp({
    api: {
      auth: {
        auth: createAuth({
          pool: authPool,
          secret: SECRET,
          staffOrigin: STAFF_ORIGIN,
          totpIssuer: TOTP_ISSUER,
        }),
        staffOrigin: STAFF_ORIGIN,
      },
      app: appDb,
      ask: withClaude
        ? async (question) => {
            asked.push(question);
            return answer(question);
          }
        : undefined,
    },
  });
const app = built(true);
const without = built(false);

const accounts: string[] = [];
const addresses: string[] = [];

const staffMember = async (server: typeof app, ...roles: string[]) => {
  const created = await createAccount(authPool);
  accounts.push(created.id);
  const address = testAddress();
  addresses.push(address);
  const who = browser(server, address);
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
  return who;
};
type Member = Awaited<ReturnType<typeof staffMember>>;

let writer: Member;
let publisher: Member;
let onboarder: Member;

beforeAll(async () => {
  await app.ready();
  await without.ready();
  writer = await staffMember(app, 'redaccion');
  publisher = await staffMember(app, 'publicacion');
  onboarder = await staffMember(app, 'onboarding');
});

beforeEach(() => {
  asked.length = 0;
  answer = async () => ({ title: 'Pàgina de prova', body: 'Text de prova.' });
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  const made = '(SELECT id FROM app.content_items WHERE created_by = ANY($1::uuid[]))';
  await superuser.query(`DELETE FROM app.content_revisions WHERE item_id IN ${made}`, [accounts]);
  await superuser.query('DELETE FROM app.content_items WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  await superuser.query('DELETE FROM app.site_texts WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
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
  await without.close();
  await appDb.destroy();
  await superuser.end();
  await authPool.end();
});

const freshPath = (): string => `/prueba-${randomBytes(6).toString('hex')}`;
const made = async (url: string, body: Record<string, unknown>) => {
  const response = await writer.send('POST', url, body);
  expect(response.statusCode).toBe(201);
  return response.json<{ id: string; revisionId: string }>();
};
const page = (overrides: Record<string, unknown> = {}) =>
  made('/api/content', {
    kind: 'page',
    path: freshPath(),
    title: 'Página de prueba',
    body: 'Texto de prueba.',
    ...overrides,
  });

const askFor = (body: Record<string, unknown>, who = writer) =>
  who.send('POST', '/api/translating/pages', { language: 'ca', ...body });
/** What came of one, once it's over. */
const outcome = (response: Awaited<ReturnType<typeof askFor>>, who = writer) => {
  expect(response.statusCode).toBe(202);
  const { id } = response.json<{ id: string }>();
  return vi.waitFor(async () => {
    const now = (await who.send('GET', `/api/translating/${id}`)).json<{ state: string }>();
    expect(now.state).not.toBe('working');
    return now;
  });
};

describe('«Traducir con IA» (ADR-0009)', () => {
  it('translates a page’s version as it was saved, without who signs it, and saves nothing', async () => {
    const { id, revisionId } = await page({ byline: 'Persona de ejemplo' });
    const response = await askFor({ originalId: id, originalRevisionId: revisionId });
    expect(await outcome(response)).toEqual({
      state: 'done',
      result: { texts: { title: 'Pàgina de prova', body: 'Text de prova.' }, differs: false },
    });
    expect(asked).toHaveLength(1);
    expect(asked[0]?.prompt).toContain('Texto de prueba.');
    expect(asked[0]?.prompt).not.toContain('Persona de ejemplo');
    const { translations } = (await writer.send('GET', `/api/content/${id}`)).json<{
      translations: unknown[];
    }>();
    expect(translations).toEqual([]);
  });

  it('brings a translation up to date from what changed, and says how the site says things already', async () => {
    const original = await page({ title: 'La pausa de prueba' });
    await made(`/api/content/${original.id}/translations`, {
      language: 'ca',
      path: `/ca${freshPath()}`,
      title: 'La pausa de prova',
      body: 'Text de prova.',
      authorship: { written: null, translated: 'people' },
      translatedFrom: original.revisionId,
    });
    const next = await made(`/api/content/${original.id}/revisions`, {
      title: 'La pausa de prueba',
      body: 'Texto de prueba, corregido.',
    });
    answer = async () => ({
      edits: [{ find: 'de prova.', replace: 'de prova, corregit.', field: 'body' }],
    });
    const response = await askFor({
      originalId: original.id,
      originalRevisionId: next.revisionId,
      update: {
        madeFromId: original.revisionId,
        translation: { title: 'El meu títol', body: 'El meu text de prova.' },
      },
    });
    expect(await outcome(response)).toMatchObject({
      result: { texts: { title: 'El meu títol', body: 'El meu text de prova, corregit.' } },
    });
    expect(asked[0]?.prompt).toContain('La pausa de prueba → La pausa de prova');
    expect(asked[0]?.prompt).toContain('<spanish_before>');
  });

  it('is for whoever writes the pages, and what comes back for whoever asked', async () => {
    const { id, revisionId } = await page();
    const body = { originalId: id, originalRevisionId: revisionId };
    expect((await askFor(body, onboarder)).statusCode).toBe(403);
    expect((await onboarder.send('GET', '/api/translating')).statusCode).toBe(403);
    expect((await browser(app).send('GET', '/api/translating')).statusCode).toBe(401);
    expect(asked).toHaveLength(0);
    const response = await askFor(body, publisher);
    await outcome(response, publisher);
    const theirs = `/api/translating/${response.json<{ id: string }>().id}`;
    expect((await writer.send('GET', theirs)).statusCode).toBe(404);
  });

  it('takes a version of what is in Spanish, and nothing else', async () => {
    const [one, other] = [await page(), await page()];
    const article = await page({ kind: 'article' });
    const translation = await made(`/api/content/${one.id}/translations`, {
      language: 'gl',
      path: `/gl${freshPath()}`,
      title: 'Páxina',
      body: 'Texto.',
      authorship: { written: null, translated: 'people' },
      translatedFrom: one.revisionId,
    });
    for (const { id, revisionId } of [
      { ...one, revisionId: other.revisionId },
      article,
      translation,
    ]) {
      const refused = await askFor({ originalId: id, originalRevisionId: revisionId });
      expect([refused.statusCode, refused.json()]).toEqual([404, { error: 'notFound' }]);
    }
    const wrong = await askFor({
      originalId: one.id,
      originalRevisionId: one.revisionId,
      language: 'en',
    });
    expect(wrong.json()).toEqual({ error: 'invalid', field: 'language' });
    expect(asked).toHaveLength(0);
  });

  it('says why there’s none', async () => {
    const { id, revisionId } = await page();
    answer = async () => {
      throw new NoAnswer('busy', 'Not now');
    };
    const response = await askFor({ originalId: id, originalRevisionId: revisionId });
    expect(await outcome(response)).toEqual({ state: 'failed', error: 'busy' });
  });

  it('translates the site’s own short texts, and nothing it’s sent that isn’t one', async () => {
    const { units } = (await writer.send('GET', '/api/languages/ca/texts')).json<{
      units: { texts: string[] }[];
    }>();
    const text = units[0]?.texts[0] ?? '';
    answer = async () => ({ translations: [{ text: 'En català', number: 1 }] });
    const ask = (texts: string[]) =>
      writer.send('POST', '/api/translating/texts', { language: 'ca', texts });
    expect(await outcome(await ask([text, 'Los datos de alguien']))).toEqual({
      state: 'done',
      result: { texts: { [text]: 'En català' } },
    });
    expect(asked[0]?.prompt).toContain(text);
    expect(asked[0]?.prompt).not.toContain('Los datos de alguien');
    expect((await ask(['Los datos de alguien'])).statusCode).toBe(404);
  });

  it('isn’t offered without a key', async () => {
    const alone = await staffMember(without, 'redaccion');
    expect((await alone.send('GET', '/api/translating')).json()).toEqual({ available: false });
    expect((await writer.send('GET', '/api/translating')).json()).toEqual({ available: true });
    const { id, revisionId } = await page();
    const refused = await alone.send('POST', '/api/translating/pages', {
      language: 'ca',
      originalId: id,
      originalRevisionId: revisionId,
    });
    expect([refused.statusCode, refused.json()]).toEqual([503, { error: 'noTranslator' }]);
  });
});
