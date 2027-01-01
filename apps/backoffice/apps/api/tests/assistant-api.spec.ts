import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { MAX_IMAGE_BYTES } from '@backoffice/domain/images';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '../src/app.js';
import { hashAssistantKey, makeAssistantKey } from '../src/assistant/keys.js';
import { createAuth } from '../src/auth/auth.js';
import { deleteExpiredAuthRows } from '../src/auth/cleanup.js';
import { createPasswordLinks } from '../src/auth/password-links.js';
import { resetAuthenticator } from '../src/auth/reset-authenticator.js';
import { createImageStore } from '../src/content/image-store.js';
import {
  browser,
  createAccount,
  deleteAccount,
  limiterAddress,
  PASSWORD,
  SECRET,
  STAFF_HOST,
  STAFF_ORIGIN,
  testAddress,
  TOTP_ISSUER,
  totpCode,
} from './auth-fixtures.js';
import './db.js';

/**
 * The writing assistant (ADR-0008): its keys in Ajustes, and its way in, spoken to by the protocol's own client. What
 * the database closes to it is packages/db's to test (assistant.spec.ts and the access matrix); here, that the API
 * lets in only a good key, and that its tools do what they say.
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

/** What the API told the site to refresh: an assistant never makes it. */
const refreshed: string[][] = [];
const authOptions = {
  pool: authPool,
  secret: SECRET,
  staffOrigin: STAFF_ORIGIN,
  totpIssuer: TOTP_ISSUER,
};
/** The pictures' volume, a folder of its own for these tests. */
const volume = await mkdtemp(join(tmpdir(), 'imagenes-asistente-'));
const apiFor = (images?: ReturnType<typeof createImageStore>) => ({
  auth: { auth: createAuth(authOptions), staffOrigin: STAFF_ORIGIN },
  app: appDb,
  assistantKeys: authPool,
  images,
});
const app = buildApp({
  api: {
    ...apiFor(createImageStore(volume)),
    refreshSite: (tags) => {
      refreshed.push([...tags]);
    },
  },
});

const accounts: string[] = [];
const addresses: string[] = [];

const staffMember = async (...roles: string[]) => {
  const created = await createAccount(authPool);
  accounts.push(created.id);
  const address = testAddress();
  addresses.push(address);
  const who = browser(app, address);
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
type Member = Awaited<ReturnType<typeof staffMember>>;

let writer: Member;
let publisher: Member;
let onboarder: Member;

interface Key {
  id: string;
  key: string;
  expiresAt: string;
}
const addKey = async (member: Member, name = 'Ordenador de ejemplo'): Promise<Key> => {
  const response = await member.who.send('POST', '/api/assistant/keys', { name });
  expect(response.statusCode, response.body).toBe(201);
  return response.json<Key>();
};
const keysOf = async (member: Member) =>
  (await member.who.send('GET', '/api/assistant/keys')).json<{
    keys: { id: string; name: string; expired: boolean; lastUsedAt: string | null }[];
  }>().keys;

/** A bare request to the assistant's way in: no browser's Origin, no cookie. */
const knock = (
  key: string | undefined,
  {
    method = 'POST',
    headers = {},
    payload = { jsonrpc: '2.0', id: 1, method: 'tools/list' },
    address = testAddress(),
  }: {
    method?: 'GET' | 'POST' | 'DELETE' | 'PUT';
    headers?: Record<string, string>;
    payload?: unknown;
    address?: string;
  } = {},
) =>
  app.inject({
    method,
    url: '/api/mcp',
    headers: {
      host: STAFF_HOST,
      'x-forwarded-for': address,
      accept: 'application/json, text/event-stream',
      ...(method === 'POST' ? { 'content-type': 'application/json' } : {}),
      ...(key === undefined ? {} : { authorization: `Bearer ${key}` }),
      ...headers,
    },
    ...(method === 'POST' ? { payload: JSON.stringify(payload) } : {}),
  });

/** The protocol's own client, its requests handed to the app as the gateway would. */
const connect = async (key: string, mode: 'legacy' | 'auto' = 'auto', to = app) => {
  const client = new Client({ name: 'prueba', version: '1.0.0' }, { versionNegotiation: { mode } });
  const address = testAddress();
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${STAFF_ORIGIN}/api/mcp`), {
      requestInit: { headers: { authorization: `Bearer ${key}` } },
      fetch: async (url, init) => {
        const request = new Request(url, init);
        const response = await to.inject({
          method: request.method as 'GET' | 'POST' | 'DELETE',
          url: new URL(request.url).pathname,
          headers: {
            ...Object.fromEntries(request.headers),
            host: STAFF_HOST,
            'x-forwarded-for': address,
          },
          ...(request.body === null ? {} : { payload: await request.text() }),
        });
        return new Response([202, 204].includes(response.statusCode) ? null : response.body, {
          status: response.statusCode,
          headers: Object.entries(response.headers).map(([name, value]) => [name, String(value)]),
        });
      },
    }),
  );
  return client;
};
type Connected = Awaited<ReturnType<typeof connect>>;

/** What a tool answered: its parts' text, and whether it refused. */
const call = async (client: Connected, name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const parts = (result.content as { type: string; text: string }[]).map(({ text }) => text);
  return { refused: result.isError === true, parts, text: parts.join('\n') };
};
const saved = (text: string) =>
  JSON.parse(text) as { saved: boolean; draft_revision: string; review_at: string };

const freshPath = (): string => `/prueba-${randomBytes(6).toString('hex')}`;
const draft = (path: string, overrides: Record<string, unknown> = {}) => ({
  path,
  title: 'Página de prueba',
  description: 'Una descripción de prueba.',
  body: 'Texto de prueba.',
  base_revision: null,
  ...overrides,
});

const questionDraft = (path: string, overrides: Record<string, unknown> = {}) => ({
  path,
  title: '¿Una pregunta de prueba?',
  description: '',
  claim: 'Es una pregunta.',
  theme: 'Tema de prueba',
  answer: 'Una respuesta de prueba.',
  body: '',
  sources: 'De ahí.',
  keywords: '',
  base_revision: null,
  ...overrides,
});

/** A page saved in the staff app by `member`: its id. */
const pageByHand = async (member: Member, path: string, extra: Record<string, unknown> = {}) => {
  const response = await member.who.send('POST', '/api/content', {
    path,
    title: 'Página a mano',
    body: 'Escrita en el backoffice.',
    ...extra,
  });
  expect(response.statusCode, response.body).toBe(201);
  return response.json<{ id: string; revisionId: string }>();
};

beforeAll(async () => {
  writer = await staffMember('redaccion');
  publisher = await staffMember('publicacion');
  onboarder = await staffMember('onboarding');
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  const made = `(SELECT id FROM app.content_items WHERE created_by = ANY($1::uuid[]))`;
  await superuser.query(`DELETE FROM app.content_publications WHERE item_id IN ${made}`, [
    accounts,
  ]);
  await superuser.query(`DELETE FROM app.content_revisions WHERE item_id IN ${made}`, [accounts]);
  await superuser.query(`DELETE FROM app.section_themes WHERE page_id IN ${made}`, [accounts]);
  await superuser.query('DELETE FROM app.content_items WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  await superuser.query('DELETE FROM app.content_images WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  for (const name of ['home', 'navigation']) {
    await superuser.query(
      `DELETE FROM app.site_${name}_revisions WHERE created_by = ANY($1::uuid[])`,
      [accounts],
    );
  }
  await superuser.query('DELETE FROM app.site_texts WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  await superuser.query('DELETE FROM app.site_feeds WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  await rm(volume, { recursive: true, force: true });
  await superuser.query('DELETE FROM auth.assistant_keys WHERE user_id = ANY($1::uuid[])', [
    accounts,
  ]);
  await superuser.query('DELETE FROM app.staff_roles WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query('DELETE FROM app.staff WHERE user_id = ANY($1::uuid[])', [accounts]);
  await superuser.query('DELETE FROM app.audit_log WHERE actor_id = ANY($1::uuid[])', [accounts]);
  await superuser.query("SET session_replication_role = 'origin'");
  for (const id of accounts) {
    await deleteAccount(authPool, id);
  }
  for (const address of addresses) {
    await authPool.query('DELETE FROM rate_limits WHERE key LIKE $1', [
      `${limiterAddress(address)}%`,
    ]);
  }
  await app.close();
  await Promise.all([authPool.end(), superuser.end(), appDb.destroy()]);
});

describe('the keys, in Ajustes', () => {
  it('are shown once, kept as a hash, and listed without them', async () => {
    const { id, key, expiresAt } = await addKey(writer, '  Portátil  ');
    expect(key).toMatch(/^asistente_[\w-]{43}$/u);
    const days = (Date.parse(expiresAt) - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(89.9);
    expect(days).toBeLessThanOrEqual(90);
    const listed = await writer.who.send('GET', '/api/assistant/keys');
    expect(listed.body).not.toContain(key);
    expect(listed.body).not.toContain(hashAssistantKey(key));
    expect((await keysOf(writer)).find((kept) => kept.id === id)).toMatchObject({
      name: 'Portátil',
      expired: false,
      lastUsedAt: null,
    });
    const { rows } = await superuser.query('SELECT * FROM auth.assistant_keys WHERE id = $1', [id]);
    expect(JSON.stringify(rows)).not.toContain(key);
    await writer.who.send('DELETE', `/api/assistant/keys/${id}`);
  });

  it('are for who writes the pages, and only from the staff app', async () => {
    expect(
      (await onboarder.who.send('POST', '/api/assistant/keys', { name: 'Una' })).statusCode,
    ).toBe(403);
    expect(
      (
        await writer.who.send(
          'POST',
          '/api/assistant/keys',
          { name: 'Una' },
          { origin: 'https://otra.ejemplo.test' },
        )
      ).statusCode,
    ).toBe(403);
    expect((await browser(app).send('GET', '/api/assistant/keys')).statusCode).toBe(401);
    for (const name of ['', '   ', 'a'.repeat(61)]) {
      expect((await writer.who.send('POST', '/api/assistant/keys', { name })).statusCode).toBe(400);
    }
  });

  it('are five at most, and seen and revoked only by their owner', async () => {
    const mine = [];
    for (let made = 0; made < 5; made += 1) {
      mine.push(await addKey(publisher));
    }
    const sixth = await publisher.who.send('POST', '/api/assistant/keys', { name: 'Otra' });
    expect([sixth.statusCode, sixth.json()]).toEqual([409, { error: 'tooManyKeys' }]);
    const [first] = mine;
    const url = `/api/assistant/keys/${first?.id ?? ''}`;
    const seen = await keysOf(publisher);
    expect(seen).toHaveLength(5);
    expect(new Set(seen.map(({ id }) => id))).toEqual(new Set(mine.map(({ id }) => id)));
    expect(await keysOf(writer)).toEqual([]);
    expect((await writer.who.send('DELETE', url)).statusCode).toBe(404);
    expect((await knock(first?.key)).statusCode).toBe(200);
    for (const { id, key } of mine) {
      expect((await publisher.who.send('DELETE', `/api/assistant/keys/${id}`)).statusCode).toBe(
        204,
      );
      expect((await knock(key)).statusCode).toBe(401);
    }
    expect((await publisher.who.send('DELETE', url)).statusCode).toBe(404);
    expect(await keysOf(publisher)).toEqual([]);
  });
});

describe('the way in', () => {
  let mine: Key;
  beforeAll(async () => {
    mine = await addKey(writer);
  });
  afterAll(async () => {
    await writer.who.send('DELETE', `/api/assistant/keys/${mine.id}`);
  });

  it('opens to a good key alone, and says how to come in', async () => {
    expect((await knock(mine.key)).statusCode).toBe(200);
    for (const key of [
      undefined,
      '',
      'asistente_',
      makeAssistantKey(),
      hashAssistantKey(mine.key),
    ]) {
      const response = await knock(key);
      expect(response.statusCode).toBe(401);
      expect(response.headers['www-authenticate']).toBe('Bearer');
    }
    expect((await knock(undefined, { headers: { authorization: mine.key } })).statusCode).toBe(401);
  });

  it('never opens to a browser, signed in or with the key', async () => {
    const cookie = [...writer.who.jar].map(([name, value]) => `${name}=${value}`).join('; ');
    expect((await knock(undefined, { headers: { cookie } })).statusCode).toBe(401);
    for (const origin of [STAFF_ORIGIN, 'https://otra.ejemplo.test', 'null']) {
      expect((await knock(mine.key, { headers: { origin } })).statusCode).toBe(403);
    }
  });

  it('keeps no session: only POST does anything', async () => {
    expect((await knock(mine.key, { method: 'GET' })).statusCode).toBe(405);
    expect((await knock(mine.key, { method: 'DELETE' })).statusCode).toBe(405);
    expect((await knock(mine.key, { method: 'PUT' })).statusCode).toBe(404);
    expect((await knock(undefined, { method: 'GET' })).statusCode).toBe(401);
  });

  it('counts requests by address before it looks at the key', async () => {
    const address = testAddress();
    const statuses = [];
    for (let made = 0; made < 241; made += 1) {
      statuses.push((await knock(undefined, { address })).statusCode);
    }
    expect(statuses.slice(0, 240).every((status) => status === 401)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
    expect((await knock(mine.key, { address })).statusCode).toBe(429);
  });

  it('notes when a key was last used', async () => {
    await superuser.query('UPDATE auth.assistant_keys SET last_used_at = NULL WHERE id = $1', [
      mine.id,
    ]);
    await knock(mine.key);
    const used = (await keysOf(writer)).find(({ id }) => id === mine.id)?.lastUsedAt;
    expect(Date.now() - Date.parse(used ?? '')).toBeLessThan(60_000);
  });

  it('closes when the key expires, and the clean-up takes it a month later', async () => {
    const { id, key } = await addKey(writer);
    const expire = async (ago: string) => {
      await superuser.query("SET session_replication_role = 'replica'");
      await superuser.query(
        `UPDATE auth.assistant_keys SET created_at = now() - $2::interval - interval '90 days', expires_at = now() - $2::interval
          WHERE id = $1`,
        [id, ago],
      );
      await superuser.query("SET session_replication_role = 'origin'");
    };
    const kept = async () => (await keysOf(writer)).find((one) => one.id === id);
    await expire('1 second');
    expect((await knock(key)).statusCode).toBe(401);
    await deleteExpiredAuthRows(authPool);
    expect(await kept()).toMatchObject({ expired: true });
    await expire('31 days');
    await deleteExpiredAuthRows(authPool);
    expect(await kept()).toBeUndefined();
  });
});

describe('losing the way in', () => {
  it('comes with losing the role, being deactivated or losing the second factor', async () => {
    const losing: readonly [string, (id: string) => Promise<unknown>][] = [
      ['the role', (id) => superuser.query('DELETE FROM app.staff_roles WHERE user_id = $1', [id])],
      [
        'being active',
        (id) => superuser.query('UPDATE app.staff SET active = false WHERE user_id = $1', [id]),
      ],
      ['the authenticator', (id) => resetAuthenticator(authPool, id)],
    ];
    for (const [what, lose] of losing) {
      const member = await staffMember('redaccion');
      const { key } = await addKey(member);
      expect((await knock(key)).statusCode, what).toBe(200);
      await lose(member.id);
      expect((await knock(key)).statusCode, what).toBe(401);
      const { rowCount } = await superuser.query(
        'SELECT FROM auth.assistant_keys WHERE user_id = $1',
        [member.id],
      );
      expect(rowCount, what).toBe(0);
    }
  });

  it('comes with a new password', async () => {
    const member = await staffMember('redaccion');
    const { key } = await addKey(member);
    let token = '';
    await createPasswordLinks({
      ...authOptions,
      passwordMail: {
        link: async (message) => {
          token = message.token;
        },
        changed: async () => {},
      },
    }).send(member.id, { name: 'Persona de ejemplo' });
    const address = testAddress();
    addresses.push(address);
    const reset = await browser(app, address).send('POST', '/api/auth/reset-password', {
      token,
      newPassword: 'otra contraseña de ejemplo',
    });
    expect(reset.statusCode, reset.body).toBe(200);
    expect((await knock(key)).statusCode).toBe(401);
  });
});

describe.each(['legacy', 'auto'] as const)('the tools, to a client of the %s protocol', (mode) => {
  let client: Connected;
  let mine: Key;
  beforeAll(async () => {
    mine = await addKey(writer);
    client = await connect(mine.key, mode);
  });
  afterAll(async () => {
    await client.close();
    await writer.who.send('DELETE', `/api/assistant/keys/${mine.id}`);
  });

  it('are thirteen, and none publishes', async () => {
    const { tools } = await client.listTools();
    expect(tools.map(({ name }) => name).sort()).toEqual([
      'add_image',
      'list_images',
      'list_pages',
      'read_home',
      'read_menu',
      'read_page',
      'read_texts',
      'read_translation',
      'save_draft',
      'save_home',
      'save_menu',
      'save_texts',
      'save_translation',
    ]);
    expect(client.getInstructions()).toContain('::formulario-inscripcion');
  });

  it('add a page as a draft, read it, and save the next one', async () => {
    const path = freshPath();
    const refreshes = refreshed.length;
    const added = await call(client, 'save_draft', draft(path));
    expect(added.refused, added.text).toBe(false);
    const first = saved(added.text);
    expect(first.review_at).toMatch(new RegExp(`^${STAFF_ORIGIN}/contenido/[\\da-f-]{36}$`, 'u'));

    const read = await call(client, 'read_page', { path });
    expect(JSON.parse(read.parts[0] ?? '')).toMatchObject({
      path,
      title: 'Página de prueba',
      description: 'Una descripción de prueba.',
      draft_revision: first.draft_revision,
      on_the_site: 'not shown',
    });
    expect(read.parts[1]).toBe('Texto de prueba.');

    const next = await call(
      client,
      'save_draft',
      draft(path, { base_revision: first.draft_revision, description: '', body: '# Otra' }),
    );
    expect(next.refused, next.text).toBe(false);

    const { rows } = await superuser.query<Record<string, unknown>>(
      `SELECT v.body, v.description, v.channel, v.byline, v.created_by, p.item_id AS publication
         FROM app.content_items i JOIN app.content_revisions v ON v.item_id = i.id
         LEFT JOIN app.content_publications p ON p.item_id = i.id
        WHERE i.path = $1 ORDER BY v.created_at, v.id`,
      [path],
    );
    const by = { channel: 'assistant', byline: null, created_by: writer.id, publication: null };
    expect(rows).toEqual([
      { ...by, body: 'Texto de prueba.', description: 'Una descripción de prueba.' },
      { ...by, body: '# Otra', description: null },
    ]);
    expect(refreshed).toHaveLength(refreshes);

    // The staff app says so, and lists it as anyone's.
    const id = first.review_at.split('/').at(-1) ?? '';
    const item = (await writer.who.send('GET', `/api/content/${id}`)).json<{
      draft: { byAssistant: boolean; savedBy: string };
      revisions: { byAssistant: boolean }[];
    }>();
    expect(item.draft).toMatchObject({ byAssistant: true, savedBy: 'Persona de ejemplo' });
    expect(item.revisions.map(({ byAssistant }) => byAssistant)).toEqual([true, true]);
  });

  it('give each heading’s address, and say which links lead nowhere', async () => {
    const [one, other] = [freshPath(), freshPath()];
    const first = await call(client, 'save_draft', draft(one, { body: '# Los riesgos' }));
    expect(first.text).not.toContain('links_to_check');
    const read = await call(client, 'read_page', { path: one });
    expect(JSON.parse(read.parts[0] ?? '')).toMatchObject({ headings: [`${one}#los-riesgos`] });

    const body = `[a](${one}#los-riesgos), [b](${one}#nada), [c](/no-hay-nada-aqui)`;
    const linking = await call(client, 'save_draft', draft(other, { body }));
    expect(linking.refused, linking.text).toBe(false);
    expect(JSON.parse(linking.text)).toMatchObject({
      saved: true,
      links_to_check: [
        expect.stringContaining(`${one}#los-riesgos: visitors don't see`),
        expect.stringContaining(`${one}#nada: ${one} has no heading`),
        expect.stringContaining('list_pages has no page at /no-hay-nada-aqui'),
      ],
    });

    const renamed = await call(
      client,
      'save_draft',
      draft(one, { base_revision: saved(first.text).draft_revision, body: '# Los peligros' }),
    );
    expect(renamed.text).toContain(`${other} links to ${one}#los-riesgos`);
  });

  it('list the pages with what the site shows of each', async () => {
    const shown = freshPath();
    const { id, revisionId } = await pageByHand(publisher, shown);
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    const listed = async () =>
      (
        JSON.parse((await call(client, 'list_pages')).text) as {
          path: string;
          on_the_site: string;
        }[]
      ).find(({ path }) => path === shown);
    expect(await listed()).toMatchObject({
      title: 'Página a mano',
      on_the_site: 'shows the draft',
    });

    const next = await call(client, 'save_draft', draft(shown, { base_revision: revisionId }));
    expect(next.refused, next.text).toBe(false);
    expect(await listed()).toMatchObject({ on_the_site: 'shows an earlier version' });
    const { rows } = await superuser.query(
      'SELECT published_revision_id FROM app.content_publications WHERE item_id = $1',
      [id],
    );
    expect(rows).toEqual([{ published_revision_id: revisionId }]);
  });

  it('never write over what someone saved since, nor over a page they had not read', async () => {
    const path = freshPath();
    const { id, revisionId } = await pageByHand(writer, path);
    const unread = await call(client, 'save_draft', draft(path));
    expect([unread.refused, unread.text]).toEqual([
      true,
      expect.stringContaining('already a page'),
    ]);

    await writer.who.send('POST', `/api/content/${id}/revisions`, {
      title: 'Página a mano',
      body: 'Cambiada mientras tanto.',
    });
    const late = await call(client, 'save_draft', draft(path, { base_revision: revisionId }));
    expect([late.refused, late.text]).toEqual([true, expect.stringContaining('newer draft')]);

    const missing = await call(
      client,
      'save_draft',
      draft(freshPath(), { base_revision: revisionId }),
    );
    expect([missing.refused, missing.text]).toEqual([true, expect.stringContaining('no page at')]);
    const { rowCount } = await superuser.query(
      'SELECT FROM app.content_revisions WHERE item_id = $1',
      [id],
    );
    expect(rowCount).toBe(2);
  });

  it('leave a signed page to people', async () => {
    const path = freshPath();
    const { revisionId } = await pageByHand(writer, path, { byline: 'Persona de ejemplo' });
    const read = await call(client, 'read_page', { path });
    expect(read.refused).toBe(false);
    expect(read.text).not.toContain('Persona de ejemplo');
    const refused = await call(client, 'save_draft', draft(path, { base_revision: revisionId }));
    expect([refused.refused, refused.text]).toEqual([true, expect.stringContaining('byline')]);
  });

  it('keep a translation apart from the page it’s of', async () => {
    const original = await pageByHand(writer, freshPath());
    const path = `/ca${freshPath()}`;
    const added = await writer.who.send('POST', `/api/content/${original.id}/translations`, {
      language: 'ca',
      path,
      title: 'Pàgina a mà',
      body: 'Text.',
      authorship: { written: null, translated: 'people' },
      translatedFrom: original.revisionId,
    });
    expect(added.statusCode, added.body).toBe(201);
    const { revisionId } = added.json<{ revisionId: string }>();
    const listed = JSON.parse((await call(client, 'list_pages')).text) as {
      path: string;
      translations: unknown[];
    }[];
    expect(listed.some((one) => one.path === path)).toBe(false);
    expect(listed.flatMap((one) => one.translations)).toContainEqual({
      language: 'ca',
      address: path,
      on_the_site: 'not shown',
      up_to_date: true,
    });
    for (const [to, base] of [
      [path, revisionId],
      [`/ca${freshPath()}`, null],
    ] as const) {
      const refused = await call(client, 'save_draft', draft(to, { base_revision: base }));
      expect([refused.refused, refused.text]).toEqual([
        true,
        expect.stringContaining('save_translation'),
      ]);
    }
  });

  it('say what to fix in a body, all at once, and save nothing', async () => {
    const path = freshPath();
    const refused = await call(
      client,
      'save_draft',
      draft(path, { body: 'Bien.\n\n<b>mal</b>\n\n::mapa' }),
    );
    expect(refused.refused).toBe(true);
    expect(refused.text).toContain('- Line 3: HTML');
    expect(refused.text).toContain('- Line 5: there is no block called "mapa"');
    expect((await call(client, 'read_page', { path })).refused).toBe(true);
  });

  /** A section seen as questions, made in the staff app with these themes: its address. */
  const sectionWithThemes = async (...themes: string[]) => {
    const path = `/preguntas${freshPath()}`;
    const { id } = await pageByHand(writer, path, { body: '::subpaginas{como="preguntas"}' });
    for (const name of themes) {
      const response = await writer.who.send('POST', `/api/sections/${id}/themes`, { name });
      expect(response.statusCode, response.body).toBe(201);
    }
    return path;
  };
  const readOf = async (path: string) =>
    JSON.parse((await call(client, 'read_page', { path })).parts[0] ?? '') as Record<
      string,
      unknown
    >;

  it('save a question in a section, unpublished, and read it back with all it says', async () => {
    const section = await sectionWithThemes('Otro', 'Tema de prueba');
    const path = `${section}${freshPath()}`;
    const added = await call(client, 'save_draft', questionDraft(path));
    expect(added.refused, added.text).toBe(false);
    const { draft_revision: revision, review_at: review } = saved(added.text);
    expect(review).toMatch(new RegExp(`^${STAFF_ORIGIN}/contenido/[\\da-f-]{36}$`, 'u'));
    const read = await readOf(path);
    expect(read).toMatchObject({
      title: '¿Una pregunta de prueba?',
      description: null,
      theme: 'Tema de prueba',
      claim: 'Es una pregunta.',
      answer: 'Una respuesta de prueba.',
      sources: 'De ahí.',
      draft_revision: revision,
      on_the_site: 'not shown',
    });
    for (const absent of ['keywords', 'themeId']) {
      expect(read).not.toHaveProperty(absent);
    }
    const pages = JSON.parse((await call(client, 'list_pages')).text) as { path: string }[];
    expect(pages.find((page) => page.path === path)).toMatchObject({ theme: 'Tema de prueba' });
    expect(pages.find((page) => page.path === section)).toMatchObject({
      shows_its_pages_as: 'questions',
      themes: ['Otro', 'Tema de prueba'],
    });
    expect((await call(client, 'save_draft', questionDraft(path))).text).toContain(
      'already a page',
    );
  });

  it('keep what a draft doesn’t say of a page’s texts, and take off what it empties', async () => {
    const section = await sectionWithThemes('Tema de prueba');
    const path = `${section}${freshPath()}`;
    const added = saved((await call(client, 'save_draft', questionDraft(path))).text);
    const next = await call(
      client,
      'save_draft',
      draft(path, { base_revision: added.draft_revision, sources: '' }),
    );
    expect(next.refused, next.text).toBe(false);
    const read = await readOf(path);
    expect(read).toMatchObject({
      title: 'Página de prueba',
      theme: 'Tema de prueba',
      claim: 'Es una pregunta.',
      answer: 'Una respuesta de prueba.',
    });
    expect(read).not.toHaveProperty('sources');
    await call(
      client,
      'save_draft',
      draft(path, { base_revision: saved(next.text).draft_revision, theme: '' }),
    );
    expect(await readOf(path)).not.toHaveProperty('theme');
  });

  it('say that a question without its short answer needs one, and ask it of no other page', async () => {
    const section = await sectionWithThemes();
    const without = await call(client, 'save_draft', draft(`${section}${freshPath()}`));
    expect([without.refused, without.text]).toEqual([
      false,
      expect.stringContaining(`${section} shows its pages as questions`),
    ]);
    expect((await call(client, 'save_draft', draft(freshPath()))).text).not.toContain(
      'to_complete',
    );
  });

  it('put a page under a theme of its section, never under one that isn’t there', async () => {
    const section = await sectionWithThemes('Uno', 'Dos');
    const path = `${section}${freshPath()}`;
    const unknown = await call(client, 'save_draft', questionDraft(path, { theme: 'Tres' }));
    expect(unknown.refused).toBe(true);
    expect(unknown.text).toContain(`${section} has no theme "Tres". It has "Uno", "Dos".`);
    const nowhere = await call(client, 'save_draft', questionDraft(`${freshPath()}/una`));
    expect([nowhere.refused, nowhere.text]).toEqual([true, expect.stringContaining('no section')]);
    const added = await call(client, 'save_draft', questionDraft(path, { theme: 'dos' }));
    expect(added.refused, added.text).toBe(false);
    expect(await readOf(path)).toMatchObject({ theme: 'Dos' });
  });

  it('keep whether a page’s description is under its title, unless told', async () => {
    const path = freshPath();
    const { revisionId } = await pageByHand(writer, path, {
      description: 'De qué va.',
      descriptionShown: false,
    });
    const shown = async () =>
      (
        JSON.parse((await call(client, 'read_page', { path })).parts[0] ?? '') as {
          description_shown: boolean;
        }
      ).description_shown;
    expect(await shown()).toBe(false);
    const next = await call(client, 'save_draft', draft(path, { base_revision: revisionId }));
    expect(await shown()).toBe(false);
    await call(
      client,
      'save_draft',
      draft(path, {
        base_revision: saved(next.text).draft_revision,
        description_shown: true,
      }),
    );
    expect(await shown()).toBe(true);
  });

  it('keep whether a page is to be found, which a person says', async () => {
    const path = freshPath();
    const { revisionId } = await pageByHand(writer, path, { findable: false });
    const found = async () =>
      (
        JSON.parse((await call(client, 'read_page', { path })).parts[0] ?? '') as {
          findable: boolean;
        }
      ).findable;
    expect(await found()).toBe(false);
    await call(client, 'save_draft', draft(path, { base_revision: revisionId }));
    expect(await found()).toBe(false);
  });

  it('keep a page’s cover, unless told of another or of none', async () => {
    const path = freshPath();
    const image = randomUUID();
    await superuser.query(
      `INSERT INTO app.content_images (id, alt, width, height) VALUES ($1, 'Una', 1000, 500)`,
      [image],
    );
    const { revisionId } = await pageByHand(writer, path);
    const cover = async () =>
      (
        JSON.parse((await call(client, 'read_page', { path })).parts[0] ?? '') as {
          cover: unknown;
        }
      ).cover;
    let base = revisionId;
    const save = async (fields: object) => {
      const { text } = await call(
        client,
        'save_draft',
        draft(path, { base_revision: base, ...fields }),
      );
      base = saved(text).draft_revision;
    };
    expect(await cover()).toBeNull();
    await save({ cover: { image } });
    expect(await cover()).toEqual({ image, across: 50, down: 50 });
    await save({});
    expect(await cover()).toEqual({ image, across: 50, down: 50 });
    await save({ cover: { image, across: 0, down: 100 } });
    expect(await cover()).toEqual({ image, across: 0, down: 100 });
    await save({ cover: null });
    expect(await cover()).toBeNull();
    const gone = await call(
      client,
      'save_draft',
      draft(path, { base_revision: base, cover: { image: randomUUID() } }),
    );
    expect(gone.text).toContain('isn’t in the library');
    await superuser.query('DELETE FROM app.content_images WHERE id = $1', [image]);
  });

  it('say how a page was made, and never more than the assistant can say', async () => {
    const path = freshPath();
    const authorship = { written: 'people', translated: null };
    const { id, revisionId } = await pageByHand(writer, path, { authorship });
    const made = async () => {
      const { written_by, translated_by } = JSON.parse(
        (await call(client, 'read_page', { path })).parts[0] ?? '',
      ) as { written_by: string | null; translated_by: string | null };
      return [written_by, translated_by];
    };
    let base = revisionId;
    const save = async (fields: object = {}) => {
      const answer = await call(
        client,
        'save_draft',
        draft(path, { base_revision: base, ...fields }),
      );
      expect(answer.refused, answer.text).toBe(false);
      base = saved(answer.text).draft_revision;
      return JSON.parse(answer.text) as object;
    };
    const byHand = async (said: object) => {
      const next = await writer.who.send('POST', `/api/content/${id}/revisions`, {
        title: 'T',
        body: 'B',
        authorship: said,
      });
      base = next.json<{ revisionId: string }>().revisionId;
    };
    expect(await made()).toEqual(['people', null]);
    expect(await save()).toMatchObject({ written_by: 'people_with_ai', translated_by: null });
    expect(await made()).toEqual(['people_with_ai', null]);
    await save({ written_by: 'people' });
    expect(await made()).toEqual(['people_with_ai', null]);
    await byHand({ written: 'ai_reviewed', translated: null });
    await save();
    expect(await made()).toEqual(['ai', null]);
    // A translation: people wrote the original, and whoever read this one through hasn't read what it says now.
    await byHand({ written: 'people', translated: 'ai_reviewed' });
    await save();
    expect(await made()).toEqual(['people', 'ai']);
    await save({ written_by: 'ai', translated_by: null });
    expect(await made()).toEqual(['ai', null]);
    // Nobody has said how the page was made, and it's not for the assistant to guess.
    await byHand({ written: null, translated: null });
    await save();
    expect(await made()).toEqual([null, null]);
  });

  it('say a new page is the AI’s, unless told', async () => {
    const made = async (fields: Record<string, unknown>) =>
      JSON.parse((await call(client, 'save_draft', fields)).text) as object;
    expect(await made(draft(freshPath()))).toMatchObject({ written_by: 'ai', translated_by: null });
    expect(
      await made(draft(freshPath(), { written_by: 'people', translated_by: 'ai' })),
    ).toMatchObject({ written_by: 'people', translated_by: 'ai' });
    expect(await made(draft(freshPath(), { written_by: 'people_with_ai' }))).toMatchObject({
      written_by: 'people_with_ai',
      translated_by: null,
    });
  });

  it('say what to fix in each of a page’s texts', async () => {
    const path = freshPath();
    const wrong = await call(
      client,
      'save_draft',
      draft(path, { answer: 'Uno.\n\n::dudas', sources: '<b>Dos</b>', body: '::mapa' }),
    );
    expect(wrong.refused).toBe(true);
    expect(wrong.text).toContain('In answer:\n- Line 3: there are no blocks here');
    expect(wrong.text).toContain('In sources:\n- Line 1: HTML');
    expect(wrong.text).toContain('In body:\n- Line 1: there is no block called "mapa"');
    expect((await call(client, 'read_page', { path })).refused).toBe(true);
  });

  it('refuse what is not an address, and one that redirects', async () => {
    for (const path of ['pausa', '/Pausa', '/pausa/', '//otra.ejemplo.test', '/pausa?x=1']) {
      expect((await call(client, 'read_page', { path })).refused, path).toBe(true);
    }
    const [from, to] = [freshPath(), freshPath()];
    const { id } = await pageByHand(publisher, from);
    await publisher.who.send('POST', `/api/content/${id}/move`, { path: to });
    const { rowCount } = await superuser.query('SELECT FROM app.redirects WHERE from_path = $1', [
      from,
    ]);
    const redirected = await call(client, 'save_draft', draft(from));
    await superuser.query('DELETE FROM app.redirects WHERE from_path = $1', [from]);
    expect(rowCount).toBe(1);
    expect([redirected.refused, redirected.text]).toEqual([
      true,
      expect.stringContaining('redirects'),
    ]);
  });
});

describe('the home page and the menu, to an assistant (ADR-0008)', () => {
  let client: Connected;
  beforeAll(async () => {
    client = await connect((await addKey(writer, 'Portada y menú')).key);
  });
  afterAll(() => client.close());

  const read = async (tool: 'read_home' | 'read_menu') => {
    const { parts } = await call(client, tool);
    return {
      about: JSON.parse(parts[0] ?? '') as { draft_revision: string; on_the_site: string },
      document: JSON.parse(parts[1] ?? '') as Record<string, unknown>,
    };
  };
  /** A version saved in the staff app by someone: its id. */
  const byHand = async (what: 'home' | 'navigation', document: unknown) => {
    const response = await publisher.who.send('POST', `/api/${what}/revisions`, { document });
    expect(response.statusCode, response.body).toBe(201);
    return response.json<{ revisionId: string }>().revisionId;
  };
  const hero = (page: string) => ({
    type: 'hero',
    kicker: '',
    title: 'Portada de prueba',
    lead: '',
    buttons: [{ label: 'Leer', page }],
  });
  const quotes = (extra: Record<string, unknown> = {}) => ({
    type: 'quotes',
    title: 'Citas',
    columns: 2,
    quotes: [{ text: 'Una frase.', who: 'Persona de ejemplo', role: '', ...extra }],
  });
  const menuTo = (page: string, extra: Record<string, unknown> = {}) => ({
    menu: [{ label: 'Grupo', links: [{ label: 'Prueba', page, ...extra }] }],
    footer: { columns: [] },
    icons: [{ icon: 'brands/x-twitter', label: 'X', url: 'https://x.ejemplo.test' }],
  });

  it('give the page whole, its links by their addresses, and take it back as a draft', async () => {
    const path = freshPath();
    const { id } = await pageByHand(writer, path);
    const base = await byHand('home', { blocks: [hero(id), quotes()] });
    const refreshes = refreshed.length;
    const { rows: before } = await superuser.query('SELECT * FROM app.site_home_publication');

    const { about, document } = await read('read_home');
    expect(about).toMatchObject({
      draft_revision: base,
      on_the_site: 'shows an earlier version',
      review_at: `${STAFF_ORIGIN}/contenido/portada`,
    });
    expect(document).toEqual({ blocks: [hero(path), quotes()] });

    const next = await call(client, 'save_home', {
      document: { blocks: [hero(path), quotes({ role: 'De ejemplo' })] },
      base_revision: base,
    });
    expect(next.refused, next.text).toBe(false);
    expect(JSON.parse(next.text)).toMatchObject({
      saved: true,
      review_at: `${STAFF_ORIGIN}/contenido/portada`,
      // The page is a draft: visitors don't get the button until it's published.
      links_not_shown_yet: [path],
    });

    // Kept with the page's id, as the staff app does, and said to be the assistant's.
    const home = (await writer.who.send('GET', '/api/home')).json<{
      draft: Record<string, unknown>;
      revisions: { byAssistant: boolean }[];
    }>();
    expect(home.draft).toMatchObject({
      document: { blocks: [hero(id), quotes({ role: 'De ejemplo' })] },
      savedBy: 'Persona de ejemplo',
      byAssistant: true,
    });
    expect(home.revisions.slice(0, 2).map(({ byAssistant }) => byAssistant)).toEqual([true, false]);
    const { rows: after } = await superuser.query('SELECT * FROM app.site_home_publication');
    expect(after).toEqual(before);
    expect(refreshed).toHaveLength(refreshes);
  });

  it('give the menu the same way, and take a link’s few words', async () => {
    const path = freshPath();
    const { id } = await pageByHand(writer, path);
    const base = await byHand('navigation', menuTo(id));
    const { about, document } = await read('read_menu');
    expect(about.draft_revision).toBe(base);
    expect(document).toEqual(menuTo(path));

    const next = await call(client, 'save_menu', {
      document: menuTo(path, { text: 'Lo que hay ahí' }),
      base_revision: base,
    });
    expect(next.refused, next.text).toBe(false);
    expect(JSON.parse(next.text)).toMatchObject({ review_at: `${STAFF_ORIGIN}/contenido/menu` });
    const menu = (await writer.who.send('GET', '/api/navigation')).json<{
      draft: Record<string, unknown>;
    }>();
    expect(menu.draft).toMatchObject({
      document: menuTo(id, { text: 'Lo que hay ahí' }),
      byAssistant: true,
    });
  });

  it('are never written over what someone saved since', async () => {
    const { id } = await pageByHand(writer, freshPath());
    const old = await byHand('home', { blocks: [hero(id)] });
    const last = await byHand('home', { blocks: [hero(id), quotes()] });
    for (const base_revision of [old, null]) {
      const answer = await call(client, 'save_home', {
        document: { blocks: [hero(id)] },
        base_revision,
      });
      expect(answer.refused).toBe(true);
      expect(answer.text).toContain('newer draft');
    }
    expect((await read('read_home')).about.draft_revision).toBe(last);
  });

  it('say where each thing that can’t be is, and save nothing', async () => {
    const { id } = await pageByHand(writer, freshPath());
    const base_revision = await byHand('home', { blocks: [hero(id)] });
    const refusal = async (tool: string, document: unknown, base: string = base_revision) => {
      const answer = await call(client, tool, { document, base_revision: base });
      expect(answer.refused, answer.text).toBe(true);
      return answer.text;
    };
    expect(
      await refusal('save_home', { blocks: [hero(id), quotes({ text: '', image: 'cara.png' })] }),
    ).toMatch(/blocks\.1\.quotes\.0\.text can’t be empty.*\n.*blocks\.1\.quotes\.0\.image isn’t/u);
    expect(await refusal('save_home', { blocks: [hero('/no-existe')] })).toContain(
      'there is no page at /no-existe',
    );
    // An id is only good where it was there already.
    const nobodys = randomUUID();
    expect(await refusal('save_home', { blocks: [hero(nobodys)] })).toContain(nobodys);
    expect(
      await refusal('save_home', {
        blocks: [hero(id), quotes({ image: `imagen:${randomUUID()}` })],
      }),
    ).toContain('list_images');
    expect((await read('read_home')).about.draft_revision).toBe(base_revision);

    const menu = await byHand('navigation', menuTo(id));
    const wrong = menuTo(id, { text: 'x'.repeat(81) });
    expect(await refusal('save_menu', wrong, menu)).toContain('menu.0.links.0 isn’t');
    expect((await read('read_menu')).about.draft_revision).toBe(menu);
  });

  it('keep the home page’s feeds, and take no other', async () => {
    const { id } = await pageByHand(writer, freshPath());
    const addFeed = async (name: string) =>
      (
        await superuser.query<{ id: string }>(
          `INSERT INTO app.site_feeds (kind, name, url, source_url, created_by)
           VALUES ('rss', $1, 'https://ejemplo.test', $2, $3) RETURNING id`,
          [name, `https://ejemplo.test/${randomUUID()}`, publisher.id],
        )
      ).rows[0]?.id ?? '';
    const [mine, other] = [await addFeed('Una'), await addFeed('Otra')];
    const news = (...feeds: string[]) => ({
      type: 'news',
      title: '',
      feeds,
      count: 3,
      look: 'list',
      columns: 1,
      photo: false,
      feedLinks: false,
      link: null,
      order: 'latest',
      date: true,
      summary: false,
    });
    const base_revision = await byHand('home', { blocks: [hero(id), news(mine)] });
    const refused = await call(client, 'save_home', {
      document: { blocks: [hero(id), news(mine, other)] },
      base_revision,
    });
    expect(refused.refused).toBe(true);
    expect(refused.text).toContain('a feed the home page didn’t have');
    const kept = await call(client, 'save_home', {
      document: { blocks: [hero(id), news(mine), quotes()] },
      base_revision,
    });
    expect(kept.refused, kept.text).toBe(false);
  });

  it('are for whoever writes the pages, while they do', async () => {
    const leaving = await staffMember('redaccion');
    const theirs = await connect((await addKey(leaving)).key);
    expect((await call(theirs, 'read_menu')).refused).toBe(false);
    await superuser.query('UPDATE app.staff SET active = false WHERE user_id = $1', [leaving.id]);
    await expect(call(theirs, 'read_menu')).rejects.toThrow();
    await theirs.close();
  });
});

describe('the site’s other languages, to an assistant (ADR-0008)', () => {
  let client: Connected;
  beforeAll(async () => {
    client = await connect((await addKey(writer, 'Idiomas')).key);
  });
  afterAll(() => client.close());

  interface About {
    spanish: Record<string, unknown>;
    original_revision: string;
    language_notes: string;
    translation: { address: string; draft_revision: string; up_to_date: boolean } | null;
  }
  const read = async (path: string, language = 'ca') => {
    const answer = await call(client, 'read_translation', { path, language });
    expect(answer.refused, answer.text).toBe(false);
    return {
      about: JSON.parse(answer.parts[0] ?? '') as About,
      text: answer.parts.slice(1).join('\n'),
    };
  };
  const inCatalan = (path: string, overrides: Record<string, unknown> = {}) => ({
    path,
    language: 'ca',
    address: `/ca${freshPath()}`,
    title: 'Pàgina a mà',
    body: 'Escrita al backoffice.',
    base_revision: null,
    ...overrides,
  });

  it('give a page to translate, and take its translation as a draft the AI made', async () => {
    const path = freshPath();
    const { id, revisionId } = await pageByHand(publisher, path, {
      authorship: { written: 'people', translated: null },
    });
    const { about, text } = await read(path);
    expect(about).toMatchObject({ original_revision: revisionId, translation: null });
    expect(about.spanish).toEqual({ title: 'Página a mano' });
    expect(about.language_notes).toContain('Valencian');
    expect(text).toBe('<body_in_spanish>\nEscrita en el backoffice.\n</body_in_spanish>');

    const refreshes = refreshed.length;
    const added = await call(
      client,
      'save_translation',
      inCatalan(path, { original_revision: revisionId }),
    );
    expect(added.refused, added.text).toBe(false);
    const { translations } = (await publisher.who.send('GET', `/api/content/${id}`)).json<{
      translations: { id: string }[];
    }>();
    expect(translations).toMatchObject([
      {
        language: 'ca',
        title: 'Pàgina a mà',
        published: false,
        isBehind: false,
        authorship: { written: 'people', translated: 'ai' },
      },
    ]);
    expect(saved(added.text).review_at).toBe(
      `${STAFF_ORIGIN}/contenido/${translations[0]?.id ?? ''}`,
    );
    expect(refreshed).toHaveLength(refreshes);
  });

  it('show what changed in Spanish since, and take the next version from it', async () => {
    const path = freshPath();
    const first = await pageByHand(publisher, path);
    const show = (revisionId: string) =>
      publisher.who.send('POST', `/api/content/${first.id}/publish`, { revisionId });
    await show(first.revisionId);
    const translation = inCatalan(path, { original_revision: first.revisionId });
    const { draft_revision: base } = saved(
      (await call(client, 'save_translation', translation)).text,
    );
    const next = await publisher.who.send('POST', `/api/content/${first.id}/revisions`, {
      title: 'Página a mano',
      body: 'Escrita y [corregida](/pausa).',
    });
    const { revisionId } = next.json<{ revisionId: string }>();
    // A draft in Spanish is nothing to translate until the site shows it.
    expect((await read(path)).about.translation).toMatchObject({ up_to_date: true });
    await show(revisionId);
    const behind = await read(path);
    expect(behind.about).toMatchObject({
      original_revision: revisionId,
      translation: { up_to_date: false, draft_revision: base, address: translation.address },
    });
    expect(behind.text).toContain('Escrita y [corregida](/pausa).');
    expect(behind.text).toContain(
      '<body_in_spanish_it_was_made_from>\nEscrita en el backoffice.\n',
    );

    const save = (overrides: Record<string, unknown>) =>
      call(client, 'save_translation', {
        ...inCatalan(path, { base_revision: base, original_revision: revisionId }),
        address: undefined,
        ...overrides,
      });
    // Not from what it was, nor over what somebody saved, nor to another address.
    for (const [wrong, why] of [
      [{ original_revision: first.revisionId }, 'has changed since'],
      [{ base_revision: null }, 'newer draft'],
      [{ address: `/ca${freshPath()}` }, 'can’t change that'],
      [{ body: '<b>Escrita</b>' }, 'HTML'],
    ] as const) {
      const refused = await save(wrong);
      expect([refused.refused, refused.text]).toEqual([true, expect.stringContaining(why)]);
    }
    const lost = JSON.parse((await save({ body: 'Escrita i corregida.' })).text) as {
      draft_revision: string;
      differs: string[];
    };
    expect(lost.differs).toEqual([expect.stringContaining('/pausa')]);
    const right = await save({
      base_revision: lost.draft_revision,
      body: 'Escrita i [corregida](/pausa).',
    });
    expect(right.refused, right.text).toBe(false);
    expect(right.text).not.toContain('differs');
    expect((await read(path)).about.translation).toMatchObject({ up_to_date: true });
  });

  it('take all the Spanish says and nothing else, under the theme it has', async () => {
    const section = freshPath();
    const { id } = await pageByHand(publisher, section, { body: '::subpaginas' });
    const theme = await publisher.who.send('POST', `/api/sections/${id}/themes`, {
      name: 'Tema de prueba',
    });
    expect(theme.statusCode, theme.body).toBe(201);
    const path = `${section}/una`;
    const added = await call(client, 'save_draft', questionDraft(path));
    expect(added.refused, added.text).toBe(false);
    const { about } = await read(path, 'gl');
    expect(about.spanish).toEqual({
      title: '¿Una pregunta de prueba?',
      claim: 'Es una pregunta.',
      answer: 'Una respuesta de prueba.',
      sources: 'De ahí.',
    });
    const galician = {
      path,
      language: 'gl',
      address: `/gl${path}`,
      title: 'Unha pregunta de proba?',
      claim: 'É unha pregunta.',
      sources: 'De aí.',
      body: '',
      original_revision: about.original_revision,
      base_revision: null,
    };
    const without = await call(client, 'save_translation', galician);
    expect([without.refused, without.text]).toEqual([
      true,
      expect.stringContaining('it has no answer'),
    ]);
    const more = await call(client, 'save_translation', {
      ...galician,
      answer: 'Unha resposta.',
      description: 'De que vai.',
    });
    expect([more.refused, more.text]).toEqual([
      true,
      expect.stringContaining('the Spanish has no description'),
    ]);
    // What people look for it with is each language's own.
    const whole = await call(client, 'save_translation', {
      ...galician,
      answer: 'Unha resposta.',
      keywords: 'palabras',
    });
    expect(whole.refused, whole.text).toBe(false);
    const item = saved(whole.text).review_at.split('/').at(-1) ?? '';
    expect((await publisher.who.send('GET', `/api/content/${item}`)).json()).toMatchObject({
      language: 'gl',
      draft: {
        theme: 'Tema de prueba',
        answer: 'Unha resposta.',
        claim: 'É unha pregunta.',
        keywords: 'palabras',
      },
    });
  });

  it('need a page in Spanish, and an address in its language', async () => {
    const path = freshPath();
    const { revisionId } = await pageByHand(writer, path);
    const none = await call(client, 'read_translation', { path: freshPath(), language: 'ca' });
    expect([none.refused, none.text]).toEqual([
      true,
      expect.stringContaining('nothing in Spanish'),
    ]);
    for (const address of [undefined, freshPath(), `/gl${freshPath()}`]) {
      const refused = await call(
        client,
        'save_translation',
        inCatalan(path, { address, original_revision: revisionId }),
      );
      expect([refused.refused, refused.text]).toEqual([true, expect.stringContaining('/ca/')]);
    }
  });

  it('give the short texts, and take only the site’s, as drafts, over nobody’s later words', async () => {
    const texts = async () =>
      (
        JSON.parse((await call(client, 'read_texts', { language: 'eu' })).text) as {
          texts: { spanish: string; draft: string | null; published: boolean }[];
        }
      ).texts;
    const one = (await texts()).find(({ draft: said }) => said === null);
    expect(one).toMatchObject({ published: false });
    const spanish = one?.spanish ?? '';
    const save = (text: string, was: string | null, of = spanish) =>
      call(client, 'save_texts', { language: 'eu', texts: [{ spanish: of, text, was }] });
    const added = await save('Proba', null);
    expect(added.refused, added.text).toBe(false);
    expect(JSON.parse(added.text)).toEqual({
      saved: 1,
      review_at: `${STAFF_ORIGIN}/contenido/idiomas/eu`,
    });
    expect((await texts()).find((now) => now.spanish === spanish)).toMatchObject({
      draft: 'Proba',
      published: false,
    });
    const late = await save('Beste bat', null);
    expect([late.refused, late.text]).toEqual([
      true,
      expect.stringContaining('someone has changed'),
    ]);
    const next = await save('Beste bat', 'Proba');
    expect(next.refused, next.text).toBe(false);
    const other = await save('Datuak', null, 'Los datos de alguien');
    expect([other.refused, other.text]).toEqual([true, expect.stringContaining('doesn’t say')]);
    const { rows } = await superuser.query(
      'SELECT text, published FROM app.site_texts WHERE created_by = $1',
      [writer.id],
    );
    expect(rows).toEqual([{ text: 'Beste bat', published: false }]);
  });
});

describe('a picture an assistant adds (ADR-0008)', () => {
  let client: Connected;
  beforeAll(async () => {
    client = await connect((await addKey(writer)).key);
  });
  afterAll(() => client.close());

  const photo = () =>
    sharp({ create: { width: 1000, height: 500, channels: 3, background: '#ff9416' } })
      .jpeg()
      .withExif({ IFD0: { Copyright: 'Persona de ejemplo' } })
      .toBuffer();
  const asked = async (alt = 'Una pancarta que dice «Pausa»', by = client) => {
    const answer = await call(by, 'add_image', { alt });
    expect(answer.refused, answer.text).toBe(false);
    return JSON.parse(answer.text) as { upload_url: string; command: string; minutes: number };
  };
  /** The file as `curl --upload-file` sends it: a PUT with the bytes and no type, no key nor cookie. */
  const send = (url: string, bytes: Buffer | undefined, headers: Record<string, string> = {}) =>
    app.inject({
      method: 'PUT',
      url: url.slice(STAFF_ORIGIN.length),
      headers: { host: STAFF_HOST, 'x-forwarded-for': testAddress(), ...headers },
      ...(bytes === undefined ? {} : { payload: bytes }),
    });
  const listed = async () =>
    JSON.parse((await call(client, 'list_images')).text) as { id: string; alt: string }[];

  it('is sent once to an address of its own, and goes in a draft', async () => {
    const refreshes = refreshed.length;
    const { upload_url: url, command, minutes } = await asked('  Una pancarta\nque dice «Pausa» ');
    expect(url).toMatch(new RegExp(`^${STAFF_ORIGIN}/api/mcp/images\\?ticket=[\\w-]{43}$`, 'u'));
    expect([command, minutes]).toEqual([`curl -sS --upload-file 'FILE' '${url}'`, 10]);

    const sent = await send(url, await photo());
    expect(sent.statusCode, sent.body).toBe(201);
    const image = sent.json<{ id: string; markdown: string }>();
    expect(image).toEqual({
      id: image.id,
      alt: 'Una pancarta que dice «Pausa»',
      width: 1000,
      height: 500,
      credit: null,
      markdown: `![Una pancarta que dice «Pausa»](imagen:${image.id})`,
    });
    expect((await readdir(join(volume, 'images', image.id))).sort()).toEqual([
      '1000.webp',
      '480.webp',
      '960.webp',
    ]);
    expect((await listed())[0]).toMatchObject({ id: image.id });

    const again = await send(url, await photo());
    expect([again.statusCode, again.json()]).toEqual([
      404,
      { error: 'notFound', help: expect.stringContaining('add_image') },
    ]);

    const path = freshPath();
    const drafted = await call(client, 'save_draft', draft(path, { body: image.markdown }));
    expect(drafted.refused, drafted.text).toBe(false);
    // In its person's name, and the library says an assistant added it; the site isn't told of anything.
    const { images } = (await writer.who.send('GET', '/api/images')).json<{
      images: { id: string; addedBy: string; byAssistant: boolean; pages: { path: string }[] }[];
    }>();
    expect(images.find(({ id }) => id === image.id)).toMatchObject({
      byAssistant: true,
      pages: [{ path }],
    });
    const { rows } = await superuser.query<{ created_by: string }>(
      'SELECT created_by FROM app.content_images WHERE id = $1',
      [image.id],
    );
    expect(rows).toEqual([{ created_by: writer.id }]);
    expect(refreshed).toHaveLength(refreshes);
  });

  it('is a picture, whatever the file says it is, and no bigger than a person’s', async () => {
    const before = (await listed()).length;
    const text = await send((await asked()).upload_url, Buffer.from('{"no":"es una imagen"}'), {
      'content-type': 'application/json',
    });
    expect([text.statusCode, text.json()]).toEqual([
      415,
      { error: 'fileType', help: expect.stringContaining('JPEG') },
    ]);
    expect((await send((await asked()).upload_url, undefined)).statusCode).toBe(415);
    const big = await send((await asked()).upload_url, Buffer.alloc(MAX_IMAGE_BYTES + 1));
    expect([big.statusCode, big.json()]).toMatchObject([413, { error: 'tooLarge' }]);
    expect(await listed()).toHaveLength(before);
    const typed = await send((await asked()).upload_url, await photo(), {
      'content-type': 'image/jpeg',
    });
    expect(typed.statusCode).toBe(201);
  });

  it('comes from no browser, nor without a ticket', async () => {
    const { upload_url: url } = await asked();
    const browsed = await send(url, await photo(), { origin: STAFF_ORIGIN });
    expect(browsed.statusCode).toBe(403);
    // Refused before its ticket was taken.
    expect((await send(url, await photo())).statusCode).toBe(201);
    const none = `${STAFF_ORIGIN}/api/mcp/images?ticket=${'a'.repeat(43)}`;
    expect((await send(none, await photo())).statusCode).toBe(404);
    for (const bare of ['', '?ticket=', '?ticket=a&ticket=b']) {
      const url = `${STAFF_ORIGIN}/api/mcp/images${bare}`;
      expect((await send(url, await photo())).statusCode, bare).toBe(404);
    }
  });

  it('is refused once its person no longer writes the pages', async () => {
    const leaving = await staffMember('redaccion');
    const theirs = await connect((await addKey(leaving)).key);
    const { upload_url: url } = await asked('Una', theirs);
    await superuser.query('DELETE FROM app.staff_roles WHERE user_id = $1', [leaving.id]);
    const late = await send(url, await photo());
    expect([late.statusCode, late.json()]).toMatchObject([403, { error: 'forbidden' }]);
    await theirs.close();
  });

  it('is counted by address with everything an assistant asks', async () => {
    const address = testAddress();
    const url = `${STAFF_ORIGIN}/api/mcp/images?ticket=${'b'.repeat(43)}`;
    const answers = await Promise.all(
      Array.from({ length: 241 }, () => send(url, undefined, { 'x-forwarded-for': address })),
    );
    expect(answers.filter(({ statusCode }) => statusCode === 429)).toHaveLength(1);
    expect((await knock(undefined, { address })).statusCode).toBe(429);
  });

  it('isn’t asked for where there’s nowhere to keep it', async () => {
    const without = buildApp({ api: apiFor() });
    const theirs = await connect((await addKey(writer)).key, 'auto', without);
    const answer = await call(theirs, 'add_image', { alt: 'Una' });
    expect(answer).toMatchObject({ refused: true, text: expect.stringContaining('nowhere') });
    await theirs.close();
    await without.close();
  });

  it('has no more said of it than the library keeps', async () => {
    expect((await call(client, 'add_image', { alt: 'x'.repeat(301) })).refused).toBe(true);
  });

  it('comes with whose it is, which it’s never told of any', async () => {
    const [text, url] = ['Foto: Persona de ejemplo', 'https://ejemplo.test/persona'];
    const asking = await call(client, 'add_image', { alt: 'Una', credit: text, credit_url: url });
    const { upload_url: address } = JSON.parse(asking.text) as { upload_url: string };
    const { id } = (await send(address, await photo())).json<{ id: string }>();
    const { rows } = await superuser.query(
      'SELECT credit, credit_url FROM app.content_images WHERE id = $1',
      [id],
    );
    expect(rows).toEqual([{ credit: text, credit_url: url }]);
    const [first] = await listed();
    expect(first).toEqual({ id, alt: 'Una', width: 1000, height: 500, credited: true });
    for (const wrong of [{ credit_url: url }, { credit: text, credit_url: 'ejemplo.test' }]) {
      const answer = await call(client, 'add_image', { alt: 'Una', ...wrong });
      expect(answer).toMatchObject({ refused: true, text: expect.stringContaining('https') });
    }
  });
});
