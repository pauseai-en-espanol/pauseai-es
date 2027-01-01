import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { madridToday } from '@backoffice/domain/days';
import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { randomBytes, randomUUID } from 'node:crypto';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { buildApp, buildSiteApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import { FeedProblem } from '../src/feeds/problem.js';
import { lookAtLinks } from '../src/links/checking.js';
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
 * The site's content through the staff API (content spec, step C1): who may list, create and save, and what is
 * refused. Revisions are never deleted, so the clean-up puts the database back past the triggers.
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
const publicDb = createDatabase({
  connectionString: env('TEST_PUBLIC_DATABASE_URL'),
  maxConnections: 2,
});

/** What the API told the site to refresh, call by call. */
const refreshed: string[][] = [];

const app = buildApp({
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
    refreshSite: (tags) => {
      refreshed.push([...tags]);
    },
  },
});

/** The site's routes, on their own server (SITE_PORT), as the public role. */
const SITE_TOKEN = 'a-test-site-token-of-more-than-thirty-two-characters';
const siteApp = buildSiteApp({ site: { db: publicDb, token: SITE_TOKEN } });
/** A read as the site makes it; `null` sends no secret. */
const site = (url: string, token: string | null = SITE_TOKEN) =>
  siteApp.inject({
    method: 'GET',
    url: `/site${url}`,
    headers: token === null ? {} : { [SITE_TOKEN_HEADER]: token },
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
let admin: Member;
let adminPublisher: Member;
let onboarder: Member;

/** An address of the site nobody has taken, so tests and their reruns never collide. */
const freshPath = (): string => `/prueba-${randomBytes(6).toString('hex')}`;
const page = (overrides: Record<string, unknown> = {}) => ({
  path: freshPath(),
  title: 'Página de prueba',
  body: 'Texto de prueba.',
  ...overrides,
});

interface Item {
  id: string;
  path: string;
  publishedRevisionId: string | null;
  draft: {
    id: string;
    title: string;
    body: string;
    description: string | null;
    byline: string | null;
  };
  revisions: { id: string; title: string; shown: boolean }[];
}
interface Summary {
  id: string;
  path: string;
  title: string;
  savedBy: string | null;
  published: boolean;
  publishedIsDraft: boolean;
}

beforeAll(async () => {
  await app.ready();
  await siteApp.ready();
  writer = await staffMember('redaccion');
  publisher = await staffMember('publicacion');
  admin = await staffMember('admin');
  adminPublisher = await staffMember('admin', 'publicacion');
  onboarder = await staffMember('onboarding');
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  const made = `(SELECT id FROM app.content_items WHERE created_by = ANY($1::uuid[]))`;
  await superuser.query(
    'DELETE FROM app.redirects WHERE to_path IN (SELECT path FROM app.content_items WHERE created_by = ANY($1::uuid[]))',
    [accounts],
  );
  // The site's menu goes back to the fixtures', and the notices made here go.
  await superuser.query(
    `UPDATE app.site_navigation_publication SET revision_id =
       (SELECT id FROM app.site_navigation_revisions WHERE NOT created_by = ANY($1::uuid[]) ORDER BY id LIMIT 1)`,
    [accounts],
  );
  await superuser.query(
    'DELETE FROM app.site_navigation_revisions WHERE created_by = ANY($1::uuid[])',
    [accounts],
  );
  await superuser.query('DELETE FROM app.site_notices WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  await superuser.query('DELETE FROM app.outside_links');
  await superuser.query(`DELETE FROM app.content_publications WHERE item_id IN ${made}`, [
    accounts,
  ]);
  await superuser.query(`DELETE FROM app.content_revisions WHERE item_id IN ${made}`, [accounts]);
  await superuser.query(`DELETE FROM app.section_themes WHERE page_id IN ${made}`, [accounts]);
  await superuser.query('DELETE FROM app.content_items WHERE created_by = ANY($1::uuid[])', [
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
  await siteApp.close();
  await appDb.destroy();
  await publicDb.destroy();
  await superuser.end();
  await authPool.end();
});

describe('who reaches the content (content spec §2)', () => {
  it('lets Redacción and Publicación in, and no one else', async () => {
    for (const who of [writer, publisher, adminPublisher]) {
      const response = await who.who.send('GET', '/api/content');
      expect(response.statusCode).toBe(200);
      expect(Array.isArray(response.json<{ items: unknown[] }>().items)).toBe(true);
    }
    const refused = await onboarder.who.send('GET', '/api/content');
    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toEqual({ error: 'forbidden' });
    expect((await onboarder.who.send('POST', '/api/content', page())).statusCode).toBe(403);
    expect((await browser(app).send('GET', '/api/content')).statusCode).toBe(401);
  });

  it('refuses an admin without either role everything (PLAN R105)', async () => {
    const made = await writer.who.send('POST', '/api/content', page());
    const { id } = made.json<{ id: string }>();
    const { revisions } = (await writer.who.send('GET', `/api/content/${id}`)).json<{
      revisions: { id: string }[];
    }>();
    for (const [method, url, body] of [
      ['GET', '/api/content', undefined],
      ['GET', `/api/content/${id}`, undefined],
      ['POST', '/api/content', page()],
      ['POST', `/api/content/${id}/publish`, { revisionId: revisions[0]?.id }],
      ['POST', `/api/content/${id}/withdraw`, undefined],
      ['POST', `/api/content/${id}/move`, { path: freshPath() }],
      ['GET', '/api/redirects', undefined],
    ] as const) {
      const refused = await admin.who.send(method, url, body);
      expect([method, url, refused.statusCode]).toEqual([method, url, 403]);
    }
  });

  it('refuses a write from another site', async () => {
    const response = await writer.who.send('POST', '/api/content', page(), {
      origin: 'https://otro.example.test',
    });
    expect(response.statusCode).toBe(403);
  });
});

describe('creating and saving (content spec §5)', () => {
  it('creates a page with its first revision, listed as not shown on the site', async () => {
    const input = page({ description: '  Resumen  ', byline: '' });
    const created = await writer.who.send('POST', '/api/content', input);
    expect(created.statusCode).toBe(201);
    const { id, revisionId } = created.json<{ id: string; revisionId: string }>();

    const { items } = (await publisher.who.send('GET', '/api/content')).json<{
      items: Summary[];
    }>();
    expect(items.find((item) => item.id === id)).toMatchObject({
      path: input.path,
      title: 'Página de prueba',
      description: 'Resumen',
      savedBy: expect.any(String),
      published: false,
      publishedIsDraft: false,
    });

    const item = (await writer.who.send('GET', `/api/content/${id}`)).json<Item>();
    expect(item).toMatchObject({ id, path: input.path, publishedRevisionId: null });
    expect(item.draft).toMatchObject({ id: revisionId, description: 'Resumen', byline: null });
    expect(item.revisions.map((revision) => revision.id)).toEqual([revisionId]);
  });

  it('saves a revision, which becomes the draft, and keeps the earlier one', async () => {
    const { id, revisionId: first } = (await writer.who.send('POST', '/api/content', page())).json<{
      id: string;
      revisionId: string;
    }>();
    const saved = await publisher.who.send('POST', `/api/content/${id}/revisions`, {
      title: 'Página corregida',
      body: 'Texto corregido.',
    });
    expect(saved.statusCode).toBe(201);
    const { revisionId: second } = saved.json<{ revisionId: string }>();

    const item = (await writer.who.send('GET', `/api/content/${id}`)).json<Item>();
    expect(item.draft).toMatchObject({
      id: second,
      title: 'Página corregida',
      body: 'Texto corregido.',
    });
    expect(item.revisions.map((revision) => revision.id)).toEqual([second, first]);

    const earlier = await writer.who.send('GET', `/api/content/${id}/revisions/${first}`);
    expect(earlier.json()).toMatchObject({ id: first, title: 'Página de prueba' });
  });

  it('says whether the site shows the draft or an earlier revision', async () => {
    const { id, revisionId: first } = (await writer.who.send('POST', '/api/content', page())).json<{
      id: string;
      revisionId: string;
    }>();
    // Publishing comes with step C2: here the database is told directly.
    await superuser.query(
      'INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)',
      [id, first],
    );
    const listed = async () =>
      (await writer.who.send('GET', '/api/content'))
        .json<{ items: Summary[] }>()
        .items.find((item) => item.id === id);
    expect(await listed()).toMatchObject({ published: true, publishedIsDraft: true });

    await writer.who.send('POST', `/api/content/${id}/revisions`, {
      title: 'Nueva',
      body: 'Nuevo.',
    });
    expect(await listed()).toMatchObject({ published: true, publishedIsDraft: false });
    const item = (await writer.who.send('GET', `/api/content/${id}`)).json<Item>();
    expect(item.publishedRevisionId).toBe(first);
    expect(item.revisions.map((revision) => revision.shown)).toEqual([false, true]);
  });

  it("answers 404 for an item that isn't there, and for a revision of another item", async () => {
    const { revisionId } = (await writer.who.send('POST', '/api/content', page())).json<{
      revisionId: string;
    }>();
    const { id: other } = (await writer.who.send('POST', '/api/content', page())).json<{
      id: string;
    }>();
    const missing = '0190f8c4-0000-7000-8000-00000000ffff';
    expect((await writer.who.send('GET', `/api/content/${missing}`)).statusCode).toBe(404);
    expect(
      (
        await writer.who.send('POST', `/api/content/${missing}/revisions`, {
          title: 'T',
          body: 'B',
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (await writer.who.send('GET', `/api/content/${other}/revisions/${revisionId}`)).statusCode,
    ).toBe(404);
  });
});

describe('the sections and their pages (content spec §3d)', () => {
  const section = `/preguntas${freshPath()}`;
  let sectionId = '';
  let themeId = '';
  const addTheme = async (name: string, by: Member = writer, to = sectionId) =>
    by.who.send('POST', `/api/sections/${to}/themes`, { name });
  const newTheme = async (name: string) => (await addTheme(name)).json<{ id: string }>().id;
  const publish = (id: string, revisionId: string) =>
    publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });

  beforeAll(async () => {
    const made = (
      await writer.who.send(
        'POST',
        '/api/content',
        page({ path: section, title: 'Preguntas', body: '::subpaginas{como="preguntas"}' }),
      )
    ).json<{ id: string; revisionId: string }>();
    sectionId = made.id;
    themeId = await newTheme('Tema de prueba');
    await publish(made.id, made.revisionId);
  });

  const texts = {
    claim: ' Es una pregunta. ',
    answer: ' Una **respuesta** de prueba. ',
    sources: '',
    keywords: 'palabra',
  };
  const kept = {
    ...texts,
    theme: 'Tema de prueba',
    claim: 'Es una pregunta.',
    answer: 'Una **respuesta** de prueba.',
  };
  const under = () => ({ path: `${section}${freshPath()}` });
  const question = (overrides: Record<string, unknown> = {}) =>
    page({ ...under(), body: '', themeId, ...texts, ...overrides });
  const make = async (input: Record<string, unknown>) => {
    const answer = await writer.who.send('POST', '/api/content', input);
    expect(answer.statusCode, answer.body).toBe(201);
    return answer.json<{ id: string; revisionId: string }>();
  };
  const read = async () =>
    (await writer.who.send('GET', '/api/sections')).json<{
      pages: { path: string; theme: string | null }[];
      sections: { id: string; view: string; themes: { id: string; name: string }[] }[];
    }>();
  const listed = async (path: string) => (await read()).pages.find((one) => one.path === path);
  const sectionOf = async (id: string) => (await read()).sections.find((one) => one.id === id);
  const themes = async () => (await sectionOf(sectionId))?.themes ?? [];
  const inSite = async (path: string) =>
    (await site('/pages'))
      .json<{ pages: { path: string }[] }>()
      .pages.find((one) => one.path === path);
  const atSite = async (path: string) =>
    (await site(`/page?path=${encodeURIComponent(path)}`)).json<Record<string, unknown>>();

  it('have pages saved, read and listed with what each says and its theme', async () => {
    const input = question();
    const { id } = await make(input);
    const item = (await writer.who.send('GET', `/api/content/${id}`)).json<Item>();
    expect(item.draft).toMatchObject({ body: '', ...kept, themeId, sources: null });
    const { items } = (await writer.who.send('GET', '/api/content')).json<{
      items: { id: string; theme: string | null }[];
    }>();
    expect(items.find((one) => one.id === id)).toMatchObject({ theme: 'Tema de prueba' });
    expect(items.find((one) => one.id === sectionId)).toMatchObject({ theme: null });
    expect(await listed(input.path)).toEqual({
      path: input.path,
      title: 'Página de prueba',
      description: null,
      theme: 'Tema de prueba',
      position: 0,
      claim: kept.claim,
      answer: kept.answer,
      keywords: 'palabra',
      hasMore: false,
      published: false,
    });
  });

  it('list each page as the site shows it, or as last saved while it doesn’t', async () => {
    const input = question();
    const { id, revisionId } = await make(input);
    const { title } = input;
    await publish(id, revisionId);
    await writer.who.send('POST', `/api/content/${id}/revisions`, {
      ...texts,
      title: 'Otra',
      body: 'Más.',
      themeId,
    });
    expect(await listed(input.path)).toMatchObject({ title, hasMore: false, published: true });
    await publisher.who.send('POST', `/api/content/${id}/withdraw`);
    expect(await listed(input.path)).toMatchObject({
      title: 'Otra',
      hasMore: true,
      published: false,
    });
  });

  it('are under none of a section’s themes once they move out of it', async () => {
    const { id, revisionId } = await make(question());
    await publish(id, revisionId);
    const to = freshPath();
    await publisher.who.send('POST', `/api/content/${id}/move`, { path: to });
    expect(await listed(to)).toMatchObject({ theme: null, position: null });
    expect(await inSite(to)).toMatchObject({ theme: null, position: null });
  });

  it('reach the site with what each page says, its sources at its address alone, and tell it when it changes', async () => {
    const input = question({ sources: 'De ahí.' });
    const { id, revisionId } = await make(input);
    expect(await inSite(input.path)).toBeUndefined();
    refreshed.length = 0;
    await publish(id, revisionId);
    expect(refreshed).toEqual([
      [`content:${input.path}`, 'pages', 'translations', 'navigation', 'home', 'notice'],
    ]);
    const { keywords, ...own } = kept;
    const shown = await atSite(input.path);
    expect(shown).toMatchObject({ description: null, ...own, sources: 'De ahí.' });
    expect(shown).not.toHaveProperty('keywords');
    expect(await inSite(input.path)).toEqual({
      path: input.path,
      title: input.title,
      description: null,
      theme: own.theme,
      position: 0,
      claim: own.claim,
      answer: own.answer,
      keywords,
      hasMore: false,
      publishedAt: expect.stringMatching(/^\d{4}-/u),
      cover: null,
      findable: true,
      language: 'es',
      originalPath: null,
    });
  });

  it('give the site of before these what it read: a page with a theme, as a doubt', async () => {
    const input = question({ sources: 'De ahí.' });
    const { id, revisionId } = await make(input);
    await publish(id, revisionId);
    const { theme, claim, answer, keywords } = kept;
    expect((await site(`/content?path=${encodeURIComponent(input.path)}`)).json()).toMatchObject({
      kind: 'doubt',
      doubt: { theme, claim, answer, sources: 'De ahí.' },
    });
    expect((await site(`/content?path=${encodeURIComponent(section)}`)).json()).toMatchObject({
      kind: 'page',
      doubt: null,
      happenedOn: null,
      byline: null,
    });
    expect((await site('/doubts')).json<{ doubts: unknown[] }>().doubts).toContainEqual({
      path: input.path,
      title: input.title,
      page: section,
      theme,
      position: 0,
      claim,
      answer,
      keywords,
      hasMore: false,
      language: 'es',
      originalPath: null,
    });
    const paths = async (kind: string) =>
      (await site(`/index?kind=${kind}`))
        .json<{ items: { path: string }[] }>()
        .items.map(({ path }) => path);
    expect(await paths('doubt')).toContain(input.path);
    expect(await paths('page')).toContain(section);
    expect(await paths('page')).not.toContain(input.path);
    expect(await paths('article')).toEqual([]);
    expect((await site('/index?kind=event')).statusCode).toBe(400);
  });

  it('have pages without any of it, and refuse a theme that isn’t theirs, and blocks in the texts', async () => {
    const plain = page(under());
    await make(plain);
    expect(await listed(plain.path)).toMatchObject({ theme: null, position: null, answer: null });
    const refused = async (overrides: Record<string, unknown>, status = 400) => {
      const response = await writer.who.send('POST', '/api/content', question(overrides));
      expect(response.statusCode, response.body).toBe(status);
      return response.json<Record<string, unknown>>();
    };
    const gone = { error: 'themeGone' };
    expect(await refused({ themeId: sectionId }, 409)).toEqual(gone);
    expect(await refused({ path: freshPath() }, 409)).toEqual(gone);
    await refused({ doubt: null });
    await refused({ kind: 'page' });
    expect(await refused({ answer: 'Uno.\n\n::subpaginas' })).toEqual({
      error: 'invalidBody',
      field: 'answer',
      problems: [{ kind: 'blockHere', line: 3, name: 'subpaginas' }],
    });
    expect(await refused({ sources: '<b>Uno</b>' })).toMatchObject({
      error: 'invalidBody',
      field: 'sources',
    });
  });

  it('are for who writes the content alone', async () => {
    expect((await onboarder.who.send('GET', '/api/sections')).statusCode).toBe(403);
    expect((await browser(app).send('GET', '/api/sections')).statusCode).toBe(401);
    expect((await addTheme('Uno más', onboarder)).statusCode).toBe(403);
  });

  it('are the pages with the block, seen as it says, and those with themes already', async () => {
    const other = page({ title: 'Con el bloque', body: 'Antes.\n\n::subpaginas' });
    const { id } = await make(other);
    const said = { id, path: other.path, title: other.title, themes: [] };
    expect(await sectionOf(id)).toEqual({ ...said, view: 'cards' });
    const save = (body: string) =>
      writer.who.send('POST', `/api/content/${id}/revisions`, { title: other.title, body });
    for (const block of ['::subpaginas{como="preguntas"}', '::dudas']) {
      await save(block);
      expect(await sectionOf(id)).toEqual({ ...said, view: 'questions' });
    }
    await save('Se escribe `::subpaginas`.');
    expect(await sectionOf(id)).toBeUndefined();
    await addTheme('Uno', writer, id);
    expect(await sectionOf(id)).toMatchObject({ view: 'questions', themes: [{ name: 'Uno' }] });
  });

  it('have their themes renamed, ordered and taken off by Publicación, and the site is told', async () => {
    const second = await newTheme('El segundo');
    const input = question({ themeId: second });
    const { id, revisionId } = await make(input);
    await publish(id, revisionId);
    const url = `/api/sections/themes/${second}`;
    const order = (ids: string[], by: Member = publisher) =>
      by.who.send('PUT', `/api/sections/${sectionId}/themes`, { themes: ids });
    const now = (await themes()).map((theme) => theme.id);
    const turned = [...now].reverse();

    for (const refused of [
      await writer.who.send('PATCH', url, { name: 'Otro' }),
      await order(turned, writer),
      await writer.who.send('DELETE', url),
    ]) {
      expect(refused.statusCode, refused.body).toBe(403);
    }

    refreshed.length = 0;
    expect((await publisher.who.send('PATCH', url, { name: 'Con comas, y todo' })).statusCode).toBe(
      204,
    );
    expect(refreshed).toEqual([['pages', 'translations', `content:${input.path}`]]);
    expect(await inSite(input.path)).toMatchObject({ theme: 'Con comas, y todo' });
    expect(await atSite(input.path)).toMatchObject({ theme: 'Con comas, y todo' });
    expect(await listed(input.path)).toMatchObject({ theme: 'Con comas, y todo' });

    refreshed.length = 0;
    expect((await order(turned)).statusCode).toBe(204);
    expect(refreshed).toEqual([['pages']]);
    expect((await themes()).map((theme) => theme.id)).toEqual(turned);
    expect(await inSite(input.path)).toMatchObject({ position: turned.indexOf(second) });

    const taken = await publisher.who.send('PATCH', url, { name: 'tema de prueba' });
    expect([taken.statusCode, taken.json()]).toMatchObject([409, { error: 'taken' }]);
    const used = await publisher.who.send('DELETE', url);
    expect([used.statusCode, used.json()]).toEqual([409, { error: 'themeUsed' }]);
    for (const wrong of ['', ' Uno', 'a'.repeat(61)]) {
      expect((await addTheme(wrong)).statusCode).toBe(400);
    }
  });

  it('refuse an order that isn’t of their themes, all of them and no other, and one that is gone', async () => {
    const gone = await newTheme('Se va a ir');
    const url = `/api/sections/themes/${gone}`;
    const other = await make(page({ body: '::subpaginas' }));
    const foreign = (await addTheme('De otra', writer, other.id)).json<{ id: string }>().id;
    const now = (await themes()).map((theme) => theme.id);
    for (const order of [now.slice(1), [...now, foreign], [...now.slice(1), foreign]]) {
      const stale = await publisher.who.send('PUT', `/api/sections/${sectionId}/themes`, {
        themes: order,
      });
      expect([stale.statusCode, stale.json()]).toEqual([409, { error: 'stale' }]);
    }
    const { id, revisionId } = await make(question({ themeId: gone }));
    await writer.who.send('POST', `/api/content/${id}/revisions`, {
      title: 'Otra',
      body: '',
      themeId,
    });
    expect((await publisher.who.send('DELETE', url)).statusCode).toBe(204);
    expect((await publisher.who.send('DELETE', url)).statusCode).toBe(404);
    expect((await publisher.who.send('PATCH', url, { name: 'Vuelve' })).statusCode).toBe(404);
    expect((await themes()).map((theme) => theme.id)).not.toContain(gone);
    const again = await publish(id, revisionId);
    expect([again.statusCode, again.json()]).toEqual([409, { error: 'themeGone' }]);
  });
});

describe('the translations (ADR-0005 of the repository)', () => {
  interface Text {
    id: string;
    title: string;
    body: string;
    cover: unknown;
    authorship: { written: string | null; translated: string | null };
  }
  interface Translated {
    language: string;
    original: {
      id: string;
      path: string;
      published: boolean;
      isBehind: boolean;
      current: Text;
      madeFrom: Text;
    } | null;
    translations: { id: string; language: string; title: string; isBehind: boolean }[];
    draft: Text;
    revisions: unknown[];
  }
  const make = async (url: string, input: Record<string, unknown>, by: Member = writer) => {
    const answer = await by.who.send('POST', url, input);
    expect(answer.statusCode, answer.body).toBe(201);
    return answer.json<{ id: string; revisionId: string }>();
  };
  const MADE = { written: null, translated: 'people' };
  const inCatalan = (overrides: Record<string, unknown> = {}) => ({
    language: 'ca',
    path: `/ca${freshPath()}`,
    title: 'Pàgina de prova',
    body: 'Text de prova.',
    authorship: MADE,
    ...overrides,
  });
  const publish = async (id: string, revisionId: string) => {
    const answer = await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    expect(answer.statusCode, answer.body).toBe(204);
  };
  const read = async (id: string) =>
    (await writer.who.send('GET', `/api/content/${id}`)).json<Translated>();
  const listed = async (id: string) =>
    (await writer.who.send('GET', '/api/content'))
      .json<{
        items: (Summary & { language: string; translationOf: string | null; isBehind: boolean })[];
      }>()
      .items.find((item) => item.id === id);

  it('is a page of its own, that knows what it translates and from which version', async () => {
    const original = await make(
      '/api/content',
      page({ authorship: { written: 'people', translated: null } }),
    );
    const { id, revisionId } = await make(`/api/content/${original.id}/translations`, {
      ...inCatalan(),
      translatedFrom: original.revisionId,
    });
    expect(await listed(id)).toMatchObject({
      language: 'ca',
      translationOf: original.id,
      isBehind: false,
      published: false,
    });
    expect(await listed(original.id)).toMatchObject({
      language: 'es',
      translationOf: null,
      isBehind: false,
    });

    const catalan = await read(id);
    expect(catalan).toMatchObject({
      language: 'ca',
      translations: [],
      original: {
        id: original.id,
        // Nothing of it is on the site yet: its draft is what there is to translate.
        published: false,
        isBehind: false,
        current: { id: original.revisionId, title: 'Página de prueba' },
        madeFrom: { id: original.revisionId },
      },
      draft: {
        id: revisionId,
        title: 'Pàgina de prova',
        authorship: { written: 'people', translated: 'people' },
      },
    });
    expect(await read(original.id)).toMatchObject({
      language: 'es',
      original: null,
      translations: [{ id, language: 'ca', title: 'Pàgina de prova', isBehind: false }],
    });
  });

  it('is behind once its original is published in other words, until it’s saved as made from those', async () => {
    const original = await make('/api/content', page());
    await publish(original.id, original.revisionId);
    const { id } = await make(`/api/content/${original.id}/translations`, {
      ...inCatalan(),
      translatedFrom: original.revisionId,
    });
    const next = await make(`/api/content/${original.id}/revisions`, {
      title: 'Otra',
      body: 'Otro texto.',
    });
    expect((await listed(id))?.isBehind).toBe(false);
    await publish(original.id, next.revisionId);
    expect((await listed(id))?.isBehind).toBe(true);
    expect((await read(id)).original).toMatchObject({
      published: true,
      isBehind: true,
      current: { id: next.revisionId, body: 'Otro texto.' },
      madeFrom: { id: original.revisionId, body: 'Texto de prueba.' },
    });
    expect((await read(original.id)).translations).toMatchObject([{ id, isBehind: true }]);

    // A word put right in Catalan catches up with nothing, unless it's said.
    const words = { title: 'Una altra', body: 'Un altre text.' };
    await make(`/api/content/${id}/revisions`, words);
    expect((await listed(id))?.isBehind).toBe(true);
    expect((await read(id)).draft.authorship).toEqual(MADE);
    await make(`/api/content/${id}/revisions`, { ...words, translatedFrom: next.revisionId });
    expect((await listed(id))?.isBehind).toBe(false);
  });

  it('is one for each language, at an address of its own, of what is in Spanish', async () => {
    const original = await make('/api/content', page());
    const other = await make('/api/content', page());
    const add = async (of: string, overrides: Record<string, unknown> = {}) => {
      const answer = await writer.who.send('POST', `/api/content/${of}/translations`, {
        ...inCatalan(overrides),
        translatedFrom: original.revisionId,
        ...overrides,
      });
      return [answer.statusCode, answer.json<Record<string, unknown>>()] as const;
    };
    const [status, { id }] = await add(original.id);
    expect(status).toBe(201);
    expect(await add(original.id)).toEqual([409, { error: 'translated' }]);
    const gl = { language: 'gl', path: `/gl${freshPath()}` };
    expect(await add(original.id, { ...gl, path: freshPath() })).toEqual([
      400,
      { error: 'languagePath' },
    ]);
    expect(await add(original.id, { ...gl, language: 'en' })).toMatchObject([
      400,
      { field: 'language' },
    ]);
    expect(await add(String(id), gl)).toEqual([400, { error: 'invalid', field: 'id' }]);
    expect(await add(original.id, { ...gl, translatedFrom: other.revisionId })).toEqual([
      400,
      { error: 'invalid', field: 'translatedFrom' },
    ]);
    expect(
      await add(original.id, { ...gl, authorship: { written: null, translated: null } }),
    ).toEqual([400, { error: 'invalid', field: 'authorship' }]);
    expect(await add('0190f8c4-0000-7000-8000-00000000ffff', gl)).toEqual([
      404,
      { error: 'notFound' },
    ]);

    // Nor is what isn't one saved as if it were, or at one's address.
    const wrong = await writer.who.send('POST', `/api/content/${original.id}/revisions`, {
      title: 'Una',
      body: 'Texto.',
      translatedFrom: original.revisionId,
    });
    expect([wrong.statusCode, wrong.json()]).toEqual([
      400,
      { error: 'invalid', field: 'translatedFrom' },
    ]);
    const spanish = await writer.who.send(
      'POST',
      '/api/content',
      page({ path: `/ca${freshPath()}` }),
    );
    expect([spanish.statusCode, spanish.json()]).toEqual([400, { error: 'languagePath' }]);
    const moved = await publisher.who.send('POST', `/api/content/${String(id)}/move`, {
      path: freshPath(),
    });
    expect([moved.statusCode, moved.json()]).toEqual([400, { error: 'languagePath' }]);
  });

  it('reaches the site once Publicación turns its language on, while its original is there', async () => {
    const languages = async () => (await site('/languages')).json<{ languages: string[] }>();
    const inIndex = async (path: string) =>
      (await site('/pages'))
        .json<{ pages: { path: string }[] }>()
        .pages.find((one) => one.path === path);
    const shown = (path: string) => site(`/page?path=${encodeURIComponent(path)}`);
    const turn = (by: Member, isOn: boolean, language = 'ca') =>
      by.who.send('PUT', `/api/languages/${language}`, { shown: isOn });

    const input = page();
    const original = await make('/api/content', input);
    await publish(original.id, original.revisionId);
    const text = inCatalan({ translatedFrom: original.revisionId });
    const translation = await make(`/api/content/${original.id}/translations`, text);
    await publish(translation.id, translation.revisionId);
    expect((await shown(text.path)).statusCode).toBe(404);
    expect(await inIndex(text.path)).toBeUndefined();
    expect(await languages()).toEqual({ languages: [] });

    expect((await turn(writer, true)).statusCode).toBe(403);
    expect((await turn(publisher, true, 'fr')).statusCode).toBe(400);
    refreshed.length = 0;
    expect((await turn(publisher, true)).statusCode).toBe(204);
    try {
      expect(refreshed).toEqual([['languages', 'translations', 'pages', 'redirects']]);
      expect(await languages()).toEqual({ languages: ['ca'] });
      expect((await writer.who.send('GET', '/api/languages')).json()).toEqual({
        languages: [
          { language: 'ca', shown: true },
          { language: 'gl', shown: false },
          { language: 'eu', shown: false },
        ],
      });
      const said = { language: 'ca', originalPath: input.path };
      expect((await shown(text.path)).json()).toMatchObject({ ...said, isBehind: false });
      expect(await inIndex(text.path)).toMatchObject(said);

      const { revisionId } = await make(`/api/content/${original.id}/revisions`, {
        title: 'Otra cosa',
        body: 'Otro texto.',
      });
      await publish(original.id, revisionId);
      expect((await shown(text.path)).json()).toMatchObject({ isBehind: true });
      await publisher.who.send('POST', `/api/content/${original.id}/withdraw`);
      expect((await shown(text.path)).statusCode).toBe(404);
    } finally {
      await turn(publisher, false);
    }
    expect(await languages()).toEqual({ languages: [] });
  });

  it('is for who writes the content alone', async () => {
    const original = await make('/api/content', page());
    const answer = await onboarder.who.send('POST', `/api/content/${original.id}/translations`, {
      ...inCatalan(),
      translatedFrom: original.revisionId,
    });
    expect(answer.statusCode).toBe(403);
  });

  it('is no page or section of its own, and is under its original’s theme', async () => {
    const section = page({ body: '::subpaginas{como="preguntas"}' });
    const shows = await make('/api/content', section);
    const theme = await make(`/api/sections/${shows.id}/themes`, { name: 'Tema traducido' });
    const question = await make(
      '/api/content',
      page({
        path: `${section.path}/una`,
        body: '',
        themeId: theme.id,
        answer: 'Respuesta.',
      }),
    );
    const sectionInCatalan = await make(`/api/content/${shows.id}/translations`, {
      ...inCatalan({ body: '::subpaginas{como="preguntas"}' }),
      translatedFrom: shows.revisionId,
    });
    const translated = await make(`/api/content/${question.id}/translations`, {
      ...inCatalan({ body: '', answer: 'Resposta.' }),
      translatedFrom: question.revisionId,
    });
    const { path, draft } = (
      await writer.who.send('GET', `/api/content/${translated.id}`)
    ).json<Item>();
    expect(draft).toMatchObject({ theme: 'Tema traducido', answer: 'Resposta.' });
    const all = (await writer.who.send('GET', '/api/sections')).json<{
      pages: { path: string }[];
      sections: { id: string }[];
    }>();
    expect(all.pages.map((one) => one.path)).not.toContain(path);
    expect(all.sections.map((one) => one.id)).toContain(shows.id);
    expect(all.sections.map((one) => one.id)).not.toContain(sectionInCatalan.id);
  });
});

describe('the languages of the site', () => {
  it('are for who writes the content alone', async () => {
    expect((await onboarder.who.send('GET', '/api/languages')).statusCode).toBe(403);
    expect((await onboarder.who.send('PUT', '/api/languages/ca', { shown: true })).statusCode).toBe(
      403,
    );
    expect((await onboarder.who.send('GET', '/api/languages/ca/texts')).statusCode).toBe(403);
    expect((await admin.who.send('GET', '/api/languages/ca/texts')).statusCode).toBe(403);
    expect((await writer.who.send('GET', '/api/languages/fr/texts')).statusCode).toBe(400);
  });
});

describe('the site’s short texts in another language (ADR-0005 of the repository)', () => {
  interface Listed {
    units: { place: string; onSite: boolean; image: { id: string } | null; texts: string[] }[];
    translations: { spanish: string; draft: string | null; shown: string | null }[];
  }
  const texts = async (language = 'ca') =>
    (await writer.who.send('GET', `/api/languages/${language}/texts`)).json<Listed>();
  const translationOf = async (spanish: string, language?: string) =>
    (await texts(language)).translations.find((one) => one.spanish === spanish);
  const save = (
    by: Member,
    given: { spanish: string; text: string; was?: string }[],
    published = false,
  ) =>
    by.who.send('PUT', '/api/languages/ca/texts', {
      texts: given.map((one) => ({ was: '', ...one })),
      published,
    });
  const unique = (name: string) => `${name} ${randomBytes(4).toString('hex')}`;
  afterEach(async () => {
    await superuser.query('DELETE FROM app.site_texts WHERE created_by = ANY($1::uuid[])', [
      accounts,
    ]);
  });

  it('are what the site says besides its pages, and what a draft would, each once', async () => {
    const [group, dona, correo, next, theme] = ['Grupo', 'Dona', 'Correo', 'Luego', 'Tema'].map(
      unique,
    );
    const url = 'https://ejemplo.test/uno';
    const link = { label: dona, url };
    const menu = (label: string | undefined) => ({
      menu: [{ label, links: [{ ...link, text: 'Lo que hay' }] }, link],
      footer: { columns: [{ label: 'Pie de ejemplo', links: [link] }] },
      icons: [
        { icon: 'solid/envelope', label: correo, url },
        { icon: 'brands/tiktok', label: 'TikTok', url },
      ],
    });
    const saveMenu = async (label: string | undefined) =>
      (
        await publisher.who.send('POST', '/api/navigation/revisions', { document: menu(label) })
      ).json<{ revisionId: string }>().revisionId;
    await publisher.who.send('POST', '/api/navigation/publish', {
      revisionId: await saveMenu(group),
    });
    await saveMenu(next);
    const [toCome, ended] = ['Aviso por venir', 'Aviso acabado'].map(unique);
    const startsAt = new Date(Date.now() + 86_400_000).toISOString();
    for (const text of [toCome, ended]) {
      const { id } = (await publisher.who.send('POST', '/api/notices', { text, startsAt })).json<{
        id: string;
      }>();
      if (text === ended) {
        await publisher.who.send('POST', `/api/notices/${id}/end`);
      }
    }
    const { id: pageId } = (
      await writer.who.send('POST', '/api/content', page({ body: '::subpaginas' }))
    ).json<{ id: string }>();
    await writer.who.send('POST', `/api/sections/${pageId}/themes`, { name: theme });

    const { units } = await texts();
    const saying = (text: string | undefined) =>
      units.filter((unit) => unit.texts.includes(text ?? ''));
    expect(saying(group)).toEqual([
      expect.objectContaining({ place: 'menu', onSite: true, texts: [group, dona, 'Lo que hay'] }),
    ]);
    // Said already: only what is new is asked for.
    expect(saying(next)).toEqual([
      expect.objectContaining({ place: 'menu', onSite: false, texts: [next] }),
    ]);
    expect(saying(dona)).toHaveLength(1);
    expect(saying('Pie de ejemplo')).toMatchObject([
      { place: 'footer', texts: ['Pie de ejemplo'] },
    ]);
    expect(saying(correo)).toMatchObject([{ place: 'footer', texts: [correo] }]);
    expect(saying('TikTok')).toEqual([]);
    expect(saying(toCome)).toMatchObject([{ place: 'notices', onSite: false }]);
    expect(saying(ended)).toEqual([]);
    expect(saying(theme)).toMatchObject([{ place: 'themes', onSite: true }]);
  });

  it('ask for what is seen in a picture where the page in that language doesn’t say it', async () => {
    const id = randomUUID();
    const alt = unique('Una pancarta');
    await superuser.query(
      'INSERT INTO app.content_images (id, alt, width, height) VALUES ($1, $2, 800, 600)',
      [id, alt],
    );
    const original = (
      await writer.who.send('POST', '/api/content', page({ body: `![](imagen:${id})` }))
    ).json<{ id: string; revisionId: string }>();
    const translation = (
      await writer.who.send('POST', `/api/content/${original.id}/translations`, {
        language: 'ca',
        path: `/ca${freshPath()}`,
        title: 'Pàgina de prova',
        body: `![](imagen:${id})`,
        authorship: { written: 'people', translated: 'people' },
        translatedFrom: original.revisionId,
      })
    ).json<{ id: string; revisionId: string }>();
    const asked = async (language: string) =>
      (await texts(language)).units.filter((unit) => unit.image?.id === id);
    expect(await asked('ca')).toEqual([
      { place: 'images', block: null, image: { id, width: 800 }, onSite: true, texts: [alt] },
    ]);
    expect(await asked('gl')).toEqual([]);
    await writer.who.send('POST', `/api/content/${translation.id}/revisions`, {
      title: 'Pàgina de prova',
      body: `![Una pancarta](imagen:${id})`,
      translatedFrom: original.revisionId,
    });
    expect(await asked('ca')).toEqual([]);
  });

  it('are the site’s once Publicación publishes them, while their language is on', async () => {
    const spanish = unique('Riesgos');
    const onSite = async () =>
      (await site('/texts?language=ca'))
        .json<{ texts: { spanish: string; text: string }[] }>()
        .texts.find((one) => one.spanish === spanish)?.text;
    refreshed.length = 0;
    expect((await save(writer, [{ spanish, text: 'Riscs' }])).statusCode).toBe(204);
    expect(await translationOf(spanish)).toEqual({ spanish, draft: 'Riscs', shown: null });
    expect(await translationOf(spanish, 'gl')).toBeUndefined();
    expect((await save(writer, [{ spanish, text: 'Riscs', was: 'Riscs' }], true)).statusCode).toBe(
      403,
    );
    expect(refreshed).toEqual([]);
    expect(
      (await save(publisher, [{ spanish, text: 'Els riscs', was: 'Riscs' }], true)).statusCode,
    ).toBe(204);
    expect(refreshed).toEqual([['translations']]);
    expect(await translationOf(spanish)).toEqual({
      spanish,
      draft: 'Els riscs',
      shown: 'Els riscs',
    });
    expect(await onSite()).toBeUndefined();
    await publisher.who.send('PUT', '/api/languages/ca', { shown: true });
    try {
      expect(await onSite()).toBe('Els riscs');
      // Someone goes on working: the site says what was published until it is again.
      await save(writer, [{ spanish, text: '', was: 'Els riscs' }]);
      expect(await translationOf(spanish)).toEqual({ spanish, draft: null, shown: 'Els riscs' });
      expect(await onSite()).toBe('Els riscs');
      await save(publisher, [{ spanish, text: '' }], true);
      expect(await translationOf(spanish)).toBeUndefined();
      expect(await onSite()).toBeUndefined();
    } finally {
      await publisher.who.send('PUT', '/api/languages/ca', { shown: false });
    }
    expect((await site('/texts?language=fr')).statusCode).toBe(400);
  });

  it('are refused whole when someone changed one since it was read', async () => {
    const [one, other] = ['Uno', 'Otro'].map(unique) as [string, string];
    await save(writer, [{ spanish: one, text: 'Un' }]);
    const late = await save(publisher, [
      { spanish: other, text: 'Un altre' },
      { spanish: one, text: 'U' },
    ]);
    expect([late.statusCode, late.json()]).toEqual([409, { error: 'changed' }]);
    expect(await translationOf(one)).toMatchObject({ draft: 'Un' });
    expect(await translationOf(other)).toBeUndefined();
    // The same words from both aren't a clash.
    expect((await save(publisher, [{ spanish: one, text: 'Un' }])).statusCode).toBe(204);
  });

  it('are refused with space around them, or to nothing', async () => {
    for (const given of [
      { spanish: 'Dona', text: ' Fes una donació' },
      { spanish: '', text: 'Res' },
    ]) {
      expect((await save(writer, [given])).statusCode).toBe(400);
    }
    // Lines are a text's own.
    expect(
      (await save(writer, [{ spanish: unique('Dos'), text: 'Una.\n\nDues.' }])).statusCode,
    ).toBe(204);
  });
});

describe('a description (content spec §3)', () => {
  it('is under the title unless its version says not, on the site too', async () => {
    const input = page({ description: 'De qué va.' });
    const { id } = (await writer.who.send('POST', '/api/content', input)).json<{ id: string }>();
    const draft = async () =>
      (await writer.who.send('GET', `/api/content/${id}`)).json<{ draft: unknown }>().draft;
    expect(await draft()).toMatchObject({ descriptionShown: true });
    const { revisionId } = (
      await writer.who.send('POST', `/api/content/${id}/revisions`, {
        title: 'T',
        description: 'De qué va.',
        descriptionShown: false,
        body: 'B',
      })
    ).json<{ revisionId: string }>();
    expect(await draft()).toMatchObject({ descriptionShown: false });
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    expect((await site(`/page?path=${encodeURIComponent(input.path)}`)).json()).toMatchObject({
      description: 'De qué va.',
      descriptionShown: false,
    });
  });
});

describe('whether a page is to be found (content spec §6)', () => {
  it('is, unless its version says not, and the site is told at its address and in the list', async () => {
    const input = page();
    const { id, revisionId } = (await writer.who.send('POST', '/api/content', input)).json<{
      id: string;
      revisionId: string;
    }>();
    const told = async (revision: string) => {
      await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId: revision });
      const at = (await site(`/page?path=${encodeURIComponent(input.path)}`)).json<object>();
      const { pages } = (await site('/pages')).json<{ pages: { path: string }[] }>();
      return [at, pages.find(({ path }) => path === input.path)];
    };
    expect(await told(revisionId)).toMatchObject([{ findable: true }, { findable: true }]);
    const hidden = (
      await writer.who.send('POST', `/api/content/${id}/revisions`, {
        title: 'T',
        body: 'B',
        findable: false,
      })
    ).json<{ revisionId: string }>();
    expect(
      (await writer.who.send('GET', `/api/content/${id}`)).json<{ draft: unknown }>().draft,
    ).toMatchObject({ findable: false });
    expect(await told(hidden.revisionId)).toMatchObject([{ findable: false }, { findable: false }]);
  });
});

describe('what a word comes down to, for the site’s search (content spec §6)', () => {
  const ask = (
    payload: object,
    headers: Record<string, string> = { [SITE_TOKEN_HEADER]: SITE_TOKEN },
  ) => siteApp.inject({ method: 'POST', url: '/site/stems', headers, payload });
  const stems = async (language: string, ...words: string[]) =>
    (await ask({ language, words })).json<{ stems: (string | null)[] }>().stems;

  it('is the same for those of a family, in each language, in the order they came', async () => {
    expect(await stems('es', 'regulación', 'de', 'regular', 'empleos')).toEqual([
      'regul',
      null,
      'regul',
      'emple',
    ]);
    for (const [language, one, other] of [
      ['ca', 'votació', 'votar'],
      ['eu', 'arriskuen', 'arriskuak'],
      // There's no dictionary of Galician: the Spanish one reads what it can of it.
      ['gl', 'votar', 'votado'],
    ] as const) {
      const [first, second] = await stems(language, one, other);
      expect(first, language).toBe(second);
      expect(first, language).toBeTruthy();
    }
  });

  it('is for the site alone, which asks in a language it has and a page’s words at most', async () => {
    expect((await ask({ language: 'es', words: ['uno'] }, {})).statusCode).toBe(404);
    for (const body of [
      { language: 'fr', words: ['un'] },
      { language: 'es', words: [''] },
      { language: 'es', words: ['a'.repeat(61)] },
      { language: 'es', words: Array.from({ length: 2001 }, () => 'uno') },
      { language: 'es' },
    ]) {
      expect((await ask(body)).statusCode).toBe(400);
    }
    expect(await stems('es')).toEqual([]);
  });
});

describe('how a text was made (content spec §3e)', () => {
  it('is each version’s, kept where one doesn’t say it, and the site’s with what it shows', async () => {
    const input = page();
    const { id, revisionId: first } = (await writer.who.send('POST', '/api/content', input)).json<{
      id: string;
      revisionId: string;
    }>();
    const draft = async () =>
      (await writer.who.send('GET', `/api/content/${id}`)).json<{ draft: unknown }>().draft;
    expect(await draft()).toMatchObject({ authorship: { written: null, translated: null } });
    const said = { written: 'people', translated: 'ai_reviewed' };
    const save = async (more: object) =>
      writer.who.send('POST', `/api/content/${id}/revisions`, { title: 'T', body: 'B', ...more });
    const { revisionId } = (await save({ authorship: said })).json<{ revisionId: string }>();
    expect(await draft()).toMatchObject({ authorship: said });
    // A staff app from before it was asked doesn't say it, while both are released.
    await save({});
    expect(await draft()).toMatchObject({ authorship: said });
    const listed = (await writer.who.send('GET', '/api/content')).json<{
      items: { id: string }[];
    }>();
    expect(listed.items.find((one) => one.id === id)).toMatchObject({ authorship: said });

    const shown = async () =>
      (await site(`/page?path=${encodeURIComponent(input.path)}`)).json<{
        authorship: unknown;
      }>().authorship;
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    expect(await shown()).toEqual(said);
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId: first });
    expect(await shown()).toEqual({ written: null, translated: null });
  });

  it('is one of the ways there are, both of them said', async () => {
    for (const authorship of [
      { written: 'nobody', translated: null },
      { written: null, translated: 'people_with_ai' },
      { written: 'people' },
      null,
    ]) {
      const refused = await writer.who.send('POST', '/api/content', page({ authorship }));
      expect(refused.statusCode, JSON.stringify(authorship)).toBe(400);
    }
  });
});

describe('the links between pages (content spec §4)', () => {
  it('are each page’s, with its headings, as last saved and as the site shows them', async () => {
    const made = page({ title: 'Con apartados', body: '# Los riesgos\n\n[otra](/otra#parte)' });
    const { id, revisionId } = (await writer.who.send('POST', '/api/content', made)).json<{
      id: string;
      revisionId: string;
    }>();
    const listed = async () =>
      (await writer.who.send('GET', '/api/content/links'))
        .json<{ pages: { path: string }[] }>()
        .pages.find(({ path }) => path === made.path);
    const anchors = ['los-riesgos'];
    const links = [{ path: '/otra', anchor: 'parte' }];
    expect(await listed()).toEqual({
      id,
      path: made.path,
      title: 'Con apartados',
      shown: false,
      anchors,
      links,
      shownAnchors: [],
      shownLinks: [],
    });
    const published = await publisher.who.send('POST', `/api/content/${id}/publish`, {
      revisionId,
    });
    expect(published.statusCode, published.body).toBe(204);
    await writer.who.send('POST', `/api/content/${id}/revisions`, {
      title: 'Con apartados',
      body: '# Otros riesgos',
    });
    expect(await listed()).toMatchObject({
      shown: true,
      anchors: ['otros-riesgos'],
      links: [],
      shownAnchors: anchors,
      shownLinks: links,
    });
  });

  it('are for who writes the content alone', async () => {
    expect((await onboarder.who.send('GET', '/api/content/links')).statusCode).toBe(403);
  });
});

describe('the links to other sites (content spec §4)', () => {
  const GONE = 'https://ejemplo.test/no-esta';
  /** Whether each is there, by its address; the rest are. */
  const look = async (gone: string[]) => {
    const asked: string[] = [];
    const looked = await lookAtLinks(appDb, async (url) => {
      asked.push(url);
      if (gone.includes(url)) {
        throw new FeedProblem('notThere', 'answered 404');
      }
      return { body: Buffer.alloc(0), type: 'text/html', url };
    });
    return { ...looked, asked };
  };
  const report = async () =>
    (await writer.who.send('GET', '/api/content/gone-links')).json<{
      checkedAt: string | null;
      links: { url: string; since: string; places: object[] }[];
    }>();
  const save = async (path: string, body: object) =>
    (await publisher.who.send('POST', path, body)).json<{ id: string; revisionId: string }>();

  it('are said to lead nowhere once found gone twice, with where they are, until what is there is mended', async () => {
    const text = `[a](${GONE}#parte) y [b](https://ejemplo.test/esta)`;
    const { id, revisionId } = await save(
      '/api/content',
      page({ title: 'Con enlaces', body: text }),
    );
    // A draft's aren't looked at: nobody reads them yet.
    expect((await look([GONE])).asked).not.toContain(GONE);
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    const menu = {
      menu: [{ label: 'Fuera', url: GONE }],
      footer: { columns: [] },
      icons: [],
    };
    const saved = await save('/api/navigation/revisions', { document: menu });
    await publisher.who.send('POST', '/api/navigation/publish', { revisionId: saved.revisionId });

    const first = await look([GONE]);
    expect(first.asked).toEqual(expect.arrayContaining([GONE, 'https://ejemplo.test/esta']));
    expect(first.answers.gone).toBe(1);
    expect((await report()).links).toEqual([]);
    // The next night, those gone alone.
    expect(await look([GONE])).toMatchObject({ asked: [GONE], answers: { gone: 1, there: 0 } });

    const { checkedAt, links } = await report();
    expect(Date.parse(checkedAt ?? '')).toBeGreaterThan(Date.now() - 60_000);
    const inPage = { in: 'page', id, title: 'Con enlaces' };
    expect(links).toEqual([
      {
        url: GONE,
        since: expect.stringMatching(/^\d{4}-\d\d-\d\dT/u),
        places: [
          { in: 'menu', mended: false },
          { ...inPage, path: expect.any(String), mended: false },
        ],
      },
    ]);
    const { gone } = (await writer.who.send('GET', '/api/content/links')).json<{
      gone: { url: string }[];
    }>();
    expect(gone.map(({ url }) => url)).toEqual([GONE]);

    const mended = await save(`/api/content/${id}/revisions`, {
      title: 'Con enlaces',
      body: 'Ya no.',
    });
    expect((await report()).links[0]?.places[1]).toMatchObject({ ...inPage, mended: true });
    await publisher.who.send('POST', `/api/content/${id}/publish`, {
      revisionId: mended.revisionId,
    });
    expect((await report()).links[0]?.places).toEqual([{ in: 'menu', mended: false }]);
  });

  it('are for who writes the content alone', async () => {
    expect((await onboarder.who.send('GET', '/api/content/gone-links')).statusCode).toBe(403);
  });
});

describe('what is refused (content spec §3, §4)', () => {
  it('refuses a body with raw HTML or an unknown block, saying what and where', async () => {
    const response = await writer.who.send(
      'POST',
      '/api/content',
      page({ body: 'Hola.\n\n<div class="info-box">Texto</div>\n\n:::caja\nTexto\n:::' }),
    );
    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: 'invalidBody',
      problems: [
        { kind: 'html', line: 3 },
        { kind: 'unknownBlock', line: 5, name: 'caja' },
      ],
    });
  });

  it("refuses an address already taken, and one that isn't the site's form", async () => {
    const input = page();
    expect((await writer.who.send('POST', '/api/content', input)).statusCode).toBe(201);
    const taken = await writer.who.send('POST', '/api/content', input);
    expect(taken.statusCode).toBe(409);
    expect(taken.json()).toEqual({ error: 'taken', constraint: 'content_items_path_key' });
    // The site's own search is at the last ones, in each language: it would hide a page.
    for (const path of ['/Con-Mayusculas', '/acaba/', 'sin-barra', '/buscar', '/ca/cerca']) {
      expect((await writer.who.send('POST', '/api/content', page({ path }))).statusCode, path).toBe(
        400,
      );
    }
  });

  it('refuses a day in the future', async () => {
    const tomorrow = new Date(`${madridToday()}T12:00:00Z`);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    const future = await writer.who.send(
      'POST',
      '/api/content',
      page({ happenedOn: tomorrow.toISOString().slice(0, 10) }),
    );
    expect(future.statusCode).toBe(400);
    expect(future.json()).toEqual({ error: 'invalid', field: 'happenedOn' });
  });

  it('takes a long page, and refuses a body past what any page needs', async () => {
    const long = 'Un párrafo de ejemplo, con tildes. '.repeat(5_000);
    expect(long.length).toBeGreaterThan(150_000);
    expect((await writer.who.send('POST', '/api/content', page({ body: long }))).statusCode).toBe(
      201,
    );
    const tooBig = await writer.who.send(
      'POST',
      '/api/content',
      page({ body: 'x'.repeat(700 * 1024) }),
    );
    expect(tooBig.statusCode).toBe(413);
  });

  it("refuses a big body from someone not signed in, or from another site, before it's read", async () => {
    const big = page({ body: 'x'.repeat(100 * 1024) });
    expect((await browser(app).send('POST', '/api/content', big)).statusCode).toBe(401);
    expect(
      (await writer.who.send('POST', '/api/content', big, { origin: 'https://otro.example.test' }))
        .statusCode,
    ).toBe(403);
  });

  it('refuses a title of blanks, and fields the editor never sends', async () => {
    expect((await writer.who.send('POST', '/api/content', page({ title: '   ' }))).statusCode).toBe(
      400,
    );
    expect(
      (await writer.who.send('POST', '/api/content', page({ publishedRevisionId: null })))
        .statusCode,
    ).toBe(400);
  });
});

describe('publishing and withdrawing (content spec §5, step C2)', () => {
  const create = async () => {
    const { id, revisionId: first } = (await writer.who.send('POST', '/api/content', page())).json<{
      id: string;
      revisionId: string;
    }>();
    const { revisionId: second } = (
      await writer.who.send('POST', `/api/content/${id}/revisions`, {
        title: 'Corregida',
        body: 'Texto corregido.',
      })
    ).json<{ revisionId: string }>();
    return { id, first, second };
  };
  const itemOf = async (id: string) =>
    (await writer.who.send('GET', `/api/content/${id}`)).json<
      Item & { scheduledRevisionId: string | null }
    >();

  it('lets Publicación publish the draft, and an earlier revision, an admin holding it too', async () => {
    const { id, first, second } = await create();
    const published = await publisher.who.send('POST', `/api/content/${id}/publish`, {
      revisionId: second,
    });
    expect(published.statusCode).toBe(204);
    expect((await itemOf(id)).publishedRevisionId).toBe(second);

    expect(
      (await adminPublisher.who.send('POST', `/api/content/${id}/publish`, { revisionId: first }))
        .statusCode,
    ).toBe(204);
    const item = await itemOf(id);
    expect(item.publishedRevisionId).toBe(first);
    expect(item.revisions.map((revision) => revision.shown)).toEqual([false, true]);
  });

  it("refuses Redacción, and a revision that isn't the item's", async () => {
    const { id, second } = await create();
    const refused = await writer.who.send('POST', `/api/content/${id}/publish`, {
      revisionId: second,
    });
    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toEqual({ error: 'forbidden' });
    expect((await writer.who.send('POST', `/api/content/${id}/withdraw`)).statusCode).toBe(403);

    const other = await create();
    expect(
      (await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId: other.first }))
        .statusCode,
    ).toBe(404);
    const missing = '0190f8c4-0000-7000-8000-00000000ffff';
    expect(
      (await publisher.who.send('POST', `/api/content/${missing}/publish`, { revisionId: second }))
        .statusCode,
    ).toBe(404);
    expect((await publisher.who.send('POST', `/api/content/${missing}/withdraw`)).statusCode).toBe(
      404,
    );
  });

  it('withdraws what the site shows and what was scheduled, and again without harm', async () => {
    const { id, first, second } = await create();
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId: first });
    // Scheduling comes with step C5: here the database is told directly.
    await superuser.query(
      `UPDATE app.content_publications SET scheduled_revision_id = $1, publish_at = now() + interval '1 day'
        WHERE item_id = $2`,
      [second, id],
    );
    expect((await publisher.who.send('POST', `/api/content/${id}/withdraw`)).statusCode).toBe(204);
    const item = await itemOf(id);
    expect(item.publishedRevisionId).toBeNull();
    expect(item.scheduledRevisionId).toBeNull();
    const { items } = (await writer.who.send('GET', '/api/content')).json<{ items: Summary[] }>();
    expect(items.find((listed) => listed.id === id)).toMatchObject({ published: false });

    expect((await publisher.who.send('POST', `/api/content/${id}/withdraw`)).statusCode).toBe(204);
    const never = await create();
    expect((await publisher.who.send('POST', `/api/content/${never.id}/withdraw`)).statusCode).toBe(
      204,
    );
  });

  it('refuses a publication from another site', async () => {
    const { id, second } = await create();
    const response = await publisher.who.send(
      'POST',
      `/api/content/${id}/publish`,
      { revisionId: second },
      { origin: 'https://otro.example.test' },
    );
    expect(response.statusCode).toBe(403);
  });
});

describe('what the site reads (content spec §6, step C3b)', () => {
  const created = async (fields: Record<string, unknown> = {}) => {
    const body = page(fields);
    const { id, revisionId } = (await writer.who.send('POST', '/api/content', body)).json<{
      id: string;
      revisionId: string;
    }>();
    return { id, revisionId, path: body.path as string };
  };
  const publish = (id: string, revisionId: string) =>
    publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });

  it('answers only the site, which sends the shared secret', async () => {
    expect((await site('/redirects')).statusCode).toBe(200);
    expect((await site('/redirects', null)).statusCode).toBe(404);
    expect((await site('/redirects', `${SITE_TOKEN}x`)).statusCode).toBe(404);
    expect((await site('/redirects')).headers['cache-control']).toBe('no-store');
  });

  it('reads the revision published, nothing before or after, and tells the site each time it changes', async () => {
    const { id, revisionId: first, path } = await created();
    const read = async () => site(`/page?path=${encodeURIComponent(path)}`);
    expect((await read()).statusCode).toBe(404);

    const { revisionId: second } = (
      await writer.who.send('POST', `/api/content/${id}/revisions`, {
        title: 'Corregida',
        body: 'Texto corregido.',
        description: 'Una descripción.',
      })
    ).json<{ revisionId: string }>();
    expect((await read()).statusCode).toBe(404);

    refreshed.length = 0;
    expect((await publish(id, second)).statusCode).toBe(204);
    const shown = await read();
    expect(shown.statusCode).toBe(200);
    expect(shown.json()).toEqual({
      path,
      title: 'Corregida',
      description: 'Una descripción.',
      descriptionShown: true,
      findable: true,
      body: 'Texto corregido.',
      theme: null,
      claim: null,
      answer: null,
      sources: null,
      publishedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/u),
      cover: null,
      authorship: { written: null, translated: null },
      images: [],
      language: 'es',
      originalPath: null,
      isBehind: false,
    });
    expect(refreshed).toEqual([
      [`content:${path}`, 'pages', 'translations', 'navigation', 'home', 'notice'],
    ]);

    expect((await publish(id, first)).statusCode).toBe(204);
    expect((await read()).json<{ title: string }>().title).toBe('Página de prueba');

    expect((await publisher.who.send('POST', `/api/content/${id}/withdraw`)).statusCode).toBe(204);
    expect((await read()).statusCode).toBe(404);
    expect(refreshed).toHaveLength(3);
    expect(refreshed[2]).toEqual([
      `content:${path}`,
      'pages',
      'translations',
      'navigation',
      'home',
      'notice',
    ]);
  });

  it("tells the site nothing when nothing changed: a refusal, or a revision that isn't the item's", async () => {
    const { id, revisionId } = await created();
    const other = await created();
    refreshed.length = 0;
    expect(
      (await writer.who.send('POST', `/api/content/${id}/publish`, { revisionId })).statusCode,
    ).toBe(403);
    expect((await publish(id, other.revisionId)).statusCode).toBe(404);
    expect(refreshed).toEqual([]);
  });

  it('lists every page published, without its body', async () => {
    const { id, revisionId, path } = await created({ description: 'De qué va.' });
    const listed = async () =>
      (await site('/pages'))
        .json<{ pages: Record<string, unknown>[] }>()
        .pages.find((one) => one.path === path);
    expect(await listed()).toBeUndefined();
    await publish(id, revisionId);
    expect(await listed()).toMatchObject({ description: 'De qué va.', hasMore: true });
    expect(await listed()).not.toHaveProperty('body');
  });

  it('reads the redirects', async () => {
    const { id, revisionId, path } = await created();
    await publish(id, revisionId);
    const from = freshPath();
    await superuser.query('INSERT INTO app.redirects (from_path, to_path) VALUES ($1, $2)', [
      from,
      path,
    ]);
    const { redirects } = (await site('/redirects')).json<{
      redirects: { from: string; to: string }[];
    }>();
    expect(redirects).toContainEqual({ from, to: path });
  });

  it("refuses an address that isn't of the site's form, and anything else", async () => {
    expect((await site('/page?path=pausa')).statusCode).toBe(400);
    expect((await site('/page?path=%2FPausa')).statusCode).toBe(400);
    expect((await site('/page')).statusCode).toBe(400);
    expect((await site('/page?path=%2Fpausa&id=1')).statusCode).toBe(400);
    expect((await site('/staff')).statusCode).toBe(404);
  });
});

describe('moving a page and the redirects (content spec §3, step C3c)', () => {
  const published = async () => {
    const body = page();
    const { id, revisionId } = (await writer.who.send('POST', '/api/content', body)).json<{
      id: string;
      revisionId: string;
    }>();
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    return { id, path: body.path };
  };
  const redirects = async () =>
    (await writer.who.send('GET', '/api/redirects')).json<{
      redirects: { id: string; from: string; to: string }[];
    }>().redirects;

  it('lets Publicación move a page: its old address redirects, the site reads it at the new one and is told', async () => {
    const { id, path } = await published();
    const to = freshPath();
    refreshed.length = 0;
    const moved = await publisher.who.send('POST', `/api/content/${id}/move`, { path: to });
    expect(moved.statusCode).toBe(200);
    expect(moved.json()).toEqual({ path: to });
    expect(await redirects()).toContainEqual(expect.objectContaining({ from: path, to }));
    expect((await site(`/page?path=${encodeURIComponent(to)}`)).statusCode).toBe(200);
    expect((await site(`/page?path=${encodeURIComponent(path)}`)).statusCode).toBe(404);
    expect(refreshed).toEqual([
      [
        `content:${path}`,
        `content:${to}`,
        'pages',
        'translations',
        'redirects',
        'navigation',
        'home',
        'notice',
      ],
    ]);
  });

  it("refuses Redacción, another page's address and one not of the site's form; moving it where it is tells no one", async () => {
    const { id, path } = await published();
    const other = await published();
    refreshed.length = 0;
    expect(
      (await writer.who.send('POST', `/api/content/${id}/move`, { path: freshPath() })).statusCode,
    ).toBe(403);
    const taken = await publisher.who.send('POST', `/api/content/${id}/move`, { path: other.path });
    expect(taken.statusCode).toBe(409);
    expect(taken.json()).toMatchObject({ error: 'taken', constraint: 'content_items_path_key' });
    expect(
      (await publisher.who.send('POST', `/api/content/${id}/move`, { path: '/Mal' })).statusCode,
    ).toBe(400);
    expect(
      (
        await publisher.who.send('POST', `/api/content/${crypto.randomUUID()}/move`, {
          path: freshPath(),
        })
      ).statusCode,
    ).toBe(404);
    const still = await publisher.who.send('POST', `/api/content/${id}/move`, { path });
    expect(still.statusCode).toBe(200);
    expect(refreshed).toEqual([]);
  });

  it('lets Publicación add a redirect to a page and remove it; refuses one from a page, to none, or twice', async () => {
    const { path } = await published();
    const other = await published();
    const from = freshPath();
    refreshed.length = 0;
    const added = await publisher.who.send('POST', '/api/redirects', { from, to: path });
    expect(added.statusCode).toBe(201);
    const { id } = added.json<{ id: string }>();
    expect(refreshed).toEqual([['redirects']]);
    expect((await site('/redirects')).json<{ redirects: unknown[] }>().redirects).toContainEqual({
      from,
      to: path,
    });

    const refusal = async (body: { from: string; to: string }) => {
      const answer = await publisher.who.send('POST', '/api/redirects', body);
      return [answer.statusCode, answer.json<{ error: string }>().error];
    };
    expect(await refusal({ from: other.path, to: path })).toEqual([409, 'pageThere']);
    expect(await refusal({ from: freshPath(), to: freshPath() })).toEqual([409, 'noPage']);
    expect(await refusal({ from, to: path })).toEqual([409, 'taken']);
    expect(
      (await writer.who.send('POST', '/api/redirects', { from: freshPath(), to: path })).statusCode,
    ).toBe(403);
    expect((await writer.who.send('DELETE', `/api/redirects/${id}`)).statusCode).toBe(403);

    expect((await publisher.who.send('DELETE', `/api/redirects/${id}`)).statusCode).toBe(204);
    expect((await publisher.who.send('DELETE', `/api/redirects/${id}`)).statusCode).toBe(404);
    expect((await redirects()).map((redirect) => redirect.id)).not.toContain(id);
    expect(refreshed).toEqual([['redirects'], ['redirects']]);
  });

  it('refuses a new page at an address that redirects, and lets no one else read the redirects', async () => {
    const { path } = await published();
    const from = freshPath();
    await publisher.who.send('POST', '/api/redirects', { from, to: path });
    const answer = await writer.who.send('POST', '/api/content', page({ path: from }));
    expect(answer.statusCode).toBe(409);
    expect(answer.json()).toMatchObject({ error: 'redirected' });
    expect((await onboarder.who.send('GET', '/api/redirects')).statusCode).toBe(403);
  });
});

describe('what surrounds the pages (content spec §3b)', () => {
  const NAVIGATION = { menu: [], footer: { columns: [] }, icons: [] };
  const save = (who: typeof writer, document: unknown) =>
    who.who.send('POST', '/api/navigation/revisions', { document });
  const publish = (who: typeof writer, revisionId: string) =>
    who.who.send('POST', '/api/navigation/publish', { revisionId });
  /** A page of the publisher's, published: its id and address. */
  const publishedPage = async () => {
    const fields = page();
    const { id, revisionId } = (await publisher.who.send('POST', '/api/content', fields)).json<{
      id: string;
      revisionId: string;
    }>();
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    return { id, path: fields.path };
  };
  const shownMenu = async () =>
    (await site('/navigation')).json<{
      navigation: { menu: { label: string; href?: string }[] } | null;
    }>().navigation?.menu;

  it('lets Redacción save a menu and Publicación alone publish it, telling the site', async () => {
    const saved = await save(writer, NAVIGATION);
    expect(saved.statusCode).toBe(201);
    const { revisionId } = saved.json<{ revisionId: string }>();
    expect((await publish(writer, revisionId)).statusCode).toBe(403);
    expect((await publish(admin, revisionId)).statusCode).toBe(403);
    refreshed.length = 0;
    expect((await publish(publisher, revisionId)).statusCode).toBe(204);
    expect(refreshed).toEqual([['navigation']]);
    const state = (await writer.who.send('GET', '/api/navigation')).json<{
      draft: { id: string; document: unknown };
      revisions: { id: string; shown: boolean }[];
    }>();
    expect(state.draft).toMatchObject({ id: revisionId, document: NAVIGATION });
    expect(state.revisions.filter(({ shown }) => shown).map(({ id }) => id)).toEqual([revisionId]);
    expect((await publish(publisher, '0190f8c4-0000-7000-8000-00000000ffff')).statusCode).toBe(404);
  });

  it('reads a version saved while the footer had a button and channels, and gives the site both ways to read it', async () => {
    const link = { label: 'Dona', url: 'https://example.org/dona' };
    const { rows } = await superuser.query<{ id: string }>(
      `INSERT INTO app.site_navigation_revisions (document, created_by) VALUES ($1, $2) RETURNING id`,
      [
        {
          menu: [{ label: 'Actúa', links: [link], highlighted: true }],
          footer: { button: { ...link, label: 'Únete' }, columns: [] },
          channels: [{ channel: 'email', url: 'mailto:hola@ejemplo.test' }],
        },
        writer.id,
      ],
    );
    const id = rows[0]?.id ?? '';
    const icons = [{ icon: 'solid/envelope', label: 'Correo', url: 'mailto:hola@ejemplo.test' }];
    const read = await writer.who.send('GET', `/api/navigation/revisions/${id}`);
    expect(read.json()).toMatchObject({
      document: {
        footer: { columns: [{ label: 'Únete', links: [{ label: 'Únete', highlighted: true }] }] },
        icons,
      },
    });
    expect((await publish(publisher, id)).statusCode).toBe(204);
    const shown = (await site('/navigation')).json<{ navigation: Record<string, unknown> }>();
    expect(shown.navigation).toMatchObject({
      menu: [{ label: 'Actúa', highlighted: true }],
      footer: { button: null, columns: [{ label: 'Únete' }] },
      icons,
      channels: [{ channel: 'email', url: 'mailto:hola@ejemplo.test' }],
    });
  });

  it('refuses a menu that isn’t one, saying where, and a link to a page that doesn’t exist', async () => {
    const bad = await save(writer, {
      ...NAVIGATION,
      menu: [{ label: 'Mal', url: 'javascript:alert(1)' }],
    });
    expect(bad.statusCode).toBe(400);
    expect(bad.json()).toEqual({
      error: 'invalidNavigation',
      problems: [{ at: 'menu.0', kind: 'target' }],
    });
    const missing = '0190f8c4-0000-7000-8000-00000000fffe';
    const gone = await save(writer, { ...NAVIGATION, menu: [{ label: 'Nada', page: missing }] });
    expect(gone.statusCode).toBe(400);
    expect(gone.json()).toEqual({ error: 'noPage', pages: [missing] });
  });

  it('gives the site each page’s address, follows it when it moves, and drops the link once it’s withdrawn', async () => {
    const { id, path } = await publishedPage();
    const { revisionId } = (
      await save(publisher, { ...NAVIGATION, menu: [{ label: 'Prueba', page: id }] })
    ).json<{ revisionId: string }>();
    await publish(publisher, revisionId);
    expect(await shownMenu()).toEqual([{ label: 'Prueba', href: path, highlighted: false }]);
    const moved = freshPath();
    refreshed.length = 0;
    await publisher.who.send('POST', `/api/content/${id}/move`, { path: moved });
    expect(refreshed.flat()).toContain('navigation');
    expect(await shownMenu()).toEqual([{ label: 'Prueba', href: moved, highlighted: false }]);
    refreshed.length = 0;
    await publisher.who.send('POST', `/api/content/${id}/withdraw`);
    expect(refreshed.flat()).toEqual(expect.arrayContaining(['navigation', 'home', 'notice']));
    expect(await shownMenu()).toEqual([]);
  });

  it('puts a notice on the site from its start to its end, by Publicación alone', async () => {
    const { id: pageId, path } = await publishedPage();
    const notice = {
      text: ' Aviso de prueba ',
      pageId,
      startsAt: new Date(Date.now() - 60_000).toISOString(),
      endsAt: new Date(Date.now() + 3_600_000).toISOString(),
    };
    for (const who of [writer, admin]) {
      expect((await who.who.send('POST', '/api/notices', notice)).statusCode).toBe(403);
    }
    refreshed.length = 0;
    const added = await publisher.who.send('POST', '/api/notices', notice);
    expect(added.statusCode).toBe(201);
    expect(refreshed).toEqual([['notice']]);
    const { id } = added.json<{ id: string }>();
    const shown = async () => (await site('/notice')).json<{ notice: unknown }>().notice;
    expect(await shown()).toEqual({ id, text: 'Aviso de prueba', href: path });

    const change = { text: 'Cambiado', url: 'https://example.org/a', startsAt: notice.startsAt };
    expect((await publisher.who.send('PUT', `/api/notices/${id}`, change)).statusCode).toBe(204);
    expect(await shown()).toEqual({ id, text: 'Cambiado', href: 'https://example.org/a' });
    const listed = (await writer.who.send('GET', '/api/notices')).json<{
      notices: { id: string; state: string }[];
    }>().notices;
    expect(listed.find((one) => one.id === id)?.state).toBe('shown');

    expect((await writer.who.send('POST', `/api/notices/${id}/end`)).statusCode).toBe(403);
    expect((await publisher.who.send('POST', `/api/notices/${id}/end`)).statusCode).toBe(204);
    expect(await shown()).not.toMatchObject({ id });
    expect((await publisher.who.send('POST', `/api/notices/${id}/end`)).statusCode).toBe(404);
  });

  it('never shows a notice ended before it started', async () => {
    const startsAt = new Date(Date.now() + 86_400_000).toISOString();
    const { id } = (
      await publisher.who.send('POST', '/api/notices', { text: 'Por venir', startsAt })
    ).json<{ id: string }>();
    expect((await publisher.who.send('POST', `/api/notices/${id}/end`)).statusCode).toBe(204);
    const { rows } = await superuser.query<{ never: boolean }>(
      'SELECT ends_at = starts_at AS never FROM app.site_notices WHERE id = $1',
      [id],
    );
    expect(rows[0]?.never).toBe(true);
  });

  it('refuses a notice with two links, one that ends before it starts, or one that isn’t https', async () => {
    const startsAt = new Date().toISOString();
    for (const [body, field] of [
      [{ pageId: '0190f8c4-0000-7000-8000-0000000007a1', url: 'https://example.org' }, 'url'],
      [{ endsAt: new Date(Date.now() - 60_000).toISOString() }, 'endsAt'],
    ] as const) {
      const refused = await publisher.who.send('POST', '/api/notices', {
        text: 'Aviso',
        startsAt,
        ...body,
      });
      expect(refused.statusCode).toBe(400);
      expect(refused.json()).toMatchObject({ error: 'invalid', field });
    }
    expect(
      (
        await publisher.who.send('POST', '/api/notices', {
          text: 'Aviso',
          startsAt,
          url: 'http://example.org',
        })
      ).statusCode,
    ).toBe(400);
  });
});
