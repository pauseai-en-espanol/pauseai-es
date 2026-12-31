import type { HomeBlock, SiteHome } from '@backoffice/domain/home';

import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { FetchPublic } from '../src/feeds/fetch.js';

import { buildApp, buildSiteApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import { FeedProblem } from '../src/feeds/problem.js';
import { readFeeds } from '../src/feeds/reading.js';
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
 * The home page and its feeds through the staff API, and as the site reads them (content spec §3c). The internet is a
 * made-up one: what each address has is in `pages`, and what was asked of it in `asked`. Versions and feeds are never
 * deleted, so the clean-up puts the database back past the triggers.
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

const pages = new Map<string, Buffer | string>();
const asked: string[] = [];
const fetchPublic: FetchPublic = async (url) => {
  asked.push(url);
  const body = pages.get(url);
  if (body === undefined) {
    throw new FeedProblem('notThere');
  }
  return { body: Buffer.from(body), type: 'application/xml', url };
};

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
    fetchPublic,
    refreshSite: (tags) => {
      refreshed.push([...tags]);
    },
  },
});

const SITE_TOKEN = 'a-test-site-token-of-more-than-thirty-two-characters';
const siteApp = buildSiteApp({ site: { db: publicDb, token: SITE_TOKEN } });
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

const NOBODY = '0190f8c4-0000-7000-8000-00000000fffd';
/** The published home page before these tests, to go back to. */
let before: string;

/** A feed of a site of its own, so tests and their reruns never collide. */
const blog = () => {
  const host = `https://blog-${randomBytes(6).toString('hex')}.ejemplo.test`;
  const source = `${host}/feed`;
  return {
    input: { kind: 'rss', name: 'Blog de ejemplo', url: host, sourceUrl: source },
    source,
    picture: `${host}/foto.jpg`,
    /** Has the feed carry these posts, the first the latest. */
    write: (...titles: string[]) =>
      pages.set(
        source,
        `<?xml version="1.0"?><rss><channel><title>Blog de ejemplo</title><link>${host}</link>${titles
          .map(
            (title, index) =>
              `<item><title>${title}</title><link>${host}/${encodeURIComponent(title)}</link>
               <pubDate>${new Date(Date.UTC(2026, 10, 28 - index)).toUTCString()}</pubDate>
               ${index === 0 ? `<enclosure url="${host}/foto.jpg" type="image/jpeg"/>` : ''}</item>`,
          )
          .join('')}</channel></rss>`,
      ),
  };
};

interface StaffFeed {
  id: string;
  name: string;
  problem: string | null;
  succeededAt: string | null;
  items: { id: string; title: string; image: string | null; hidden: boolean }[];
}
const feedOf = async (id: string, who = writer) =>
  (await who.who.send('GET', '/api/feeds'))
    .json<{ feeds: StaffFeed[] }>()
    .feeds.find((feed) => feed.id === id);
const added = async (one: ReturnType<typeof blog>): Promise<string> => {
  const response = await publisher.who.send('POST', '/api/feeds', one.input);
  expect(response.statusCode).toBe(201);
  return response.json<{ id: string }>().id;
};

const HERO: HomeBlock = {
  type: 'hero',
  kicker: '',
  title: 'Portada de prueba',
  lead: 'Texto de prueba.',
  buttons: [],
};
const news = (...feeds: string[]): Extract<HomeBlock, { type: 'news' }> => ({
  type: 'news',
  title: 'Noticias de prueba',
  feeds,
  count: 3,
  look: 'carousel',
  columns: 3,
  photo: true,
  feedLinks: true,
  link: null,
  order: 'latest',
  date: true,
  summary: false,
});
const save = (who: Member, document: unknown) =>
  who.who.send('POST', '/api/home/revisions', { document });
const publish = (who: Member, revisionId: string) =>
  who.who.send('POST', '/api/home/publish', { revisionId });
const shown = async (...blocks: HomeBlock[]) => {
  const saved = await save(publisher, { blocks: [HERO, ...blocks] } satisfies SiteHome);
  expect(saved.statusCode).toBe(201);
  const { revisionId } = saved.json<{ revisionId: string }>();
  expect((await publish(publisher, revisionId)).statusCode).toBe(204);
  return revisionId;
};
const siteHome = async () =>
  (await site('/home')).json<{
    home: {
      blocks: (Record<string, unknown> & { type: string })[];
      feeds: StaffFeed[];
    } | null;
  }>().home;

beforeAll(async () => {
  await app.ready();
  await siteApp.ready();
  writer = await staffMember('redaccion');
  publisher = await staffMember('publicacion');
  admin = await staffMember('admin');
  const { rows } = await superuser.query<{ revision_id: string }>(
    'SELECT revision_id FROM app.site_home_publication',
  );
  before = rows[0]?.revision_id ?? '';
});

beforeEach(() => {
  refreshed.length = 0;
  asked.length = 0;
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  await superuser.query('UPDATE app.site_home_publication SET revision_id = $1', [before]);
  await superuser.query('DELETE FROM app.site_home_revisions WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  const made = '(SELECT id FROM app.site_feeds WHERE created_by = ANY($1::uuid[]))';
  for (const table of ['site_feed_hidden_items', 'site_feed_items', 'site_feed_reads']) {
    await superuser.query(`DELETE FROM app.${table} WHERE feed_id IN ${made}`, [accounts]);
  }
  await superuser.query('DELETE FROM app.site_feeds WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  const items = '(SELECT id FROM app.content_items WHERE created_by = ANY($1::uuid[]))';
  await superuser.query(`DELETE FROM app.content_publications WHERE item_id IN ${items}`, [
    accounts,
  ]);
  await superuser.query(`DELETE FROM app.content_revisions WHERE item_id IN ${items}`, [accounts]);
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

describe('the home page through the staff app (content spec §3c)', () => {
  it('lets Redacción save a version and Publicación alone publish it, telling the site', async () => {
    const saved = await save(writer, { blocks: [HERO] });
    expect(saved.statusCode).toBe(201);
    const { revisionId } = saved.json<{ revisionId: string }>();
    expect(refreshed).toEqual([]);
    expect((await publish(writer, revisionId)).statusCode).toBe(403);
    expect((await publish(admin, revisionId)).statusCode).toBe(403);
    expect((await publish(publisher, revisionId)).statusCode).toBe(204);
    expect(refreshed).toEqual([['home']]);
    const state = (await writer.who.send('GET', '/api/home')).json<{
      draft: { id: string; document: unknown };
      revisions: { id: string; shown: boolean }[];
    }>();
    expect(state.draft).toMatchObject({ id: revisionId, document: { blocks: [HERO] } });
    expect(state.revisions.filter((one) => one.shown).map(({ id }) => id)).toEqual([revisionId]);
    const read = await writer.who.send('GET', `/api/home/revisions/${revisionId}`);
    expect(read.json()).toMatchObject({ document: { blocks: [HERO] } });
    expect((await publish(publisher, NOBODY)).statusCode).toBe(404);
  });

  it('answers no one else, nor a write from another site', async () => {
    for (const [method, url, body] of [
      ['GET', '/api/home', undefined],
      ['POST', '/api/home/revisions', { document: { blocks: [HERO] } }],
      ['GET', '/api/feeds', undefined],
      ['POST', '/api/feeds/find', { address: 'https://example.org' }],
    ] as const) {
      expect((await admin.who.send(method, url, body)).statusCode, url).toBe(403);
      expect((await browser(app).send(method, url, body)).statusCode, url).toBe(401);
    }
    const elsewhere = await writer.who.send(
      'POST',
      '/api/home/revisions',
      { document: { blocks: [HERO] } },
      { origin: 'https://otro.example.test' },
    );
    expect(elsewhere.statusCode).toBe(403);
    expect(asked).toEqual([]);
  });

  it('refuses a page that isn’t one, saying where, and one that names a page or a feed there isn’t', async () => {
    const bad = await save(writer, { blocks: [{ ...HERO, title: '' }] });
    expect(bad.statusCode).toBe(400);
    expect(bad.json()).toEqual({
      error: 'invalidHome',
      problems: [{ at: 'blocks.0.title', kind: 'required' }],
    });
    const page = await save(writer, {
      blocks: [{ ...HERO, buttons: [{ label: 'Nada', page: NOBODY }] }],
    });
    expect(page.json()).toEqual({ error: 'noPage', pages: [NOBODY] });
    const feed = await save(writer, { blocks: [HERO, news(NOBODY)] });
    expect(feed.json()).toEqual({ error: 'noFeed', feeds: [NOBODY] });
  });
});

describe('the feeds through the staff app (content spec §3c)', () => {
  it('finds what an address has, for Publicación alone, and writes none of it', async () => {
    const one = blog();
    one.write('Entrada');
    const find = (who: Member, address: string) =>
      who.who.send('POST', '/api/feeds/find', { address });
    expect((await find(writer, one.source)).statusCode).toBe(403);
    expect(asked).toEqual([]);
    const found = await find(publisher, one.source);
    expect(found.json()).toEqual({
      feeds: [
        {
          kind: 'rss',
          name: 'Blog de ejemplo',
          url: `${one.input.url}/`,
          sourceUrl: one.source,
          count: 1,
          latest: ['Entrada'],
        },
      ],
    });
    const nothing = await find(publisher, 'https://nada.ejemplo.test/');
    expect(nothing.statusCode).toBe(422);
    expect(nothing.json()).toEqual({ error: 'feed', problem: 'notThere' });
    const { feeds } = (await writer.who.send('GET', '/api/feeds')).json<{ feeds: StaffFeed[] }>();
    expect(feeds.some(({ name }) => name === 'Blog de ejemplo')).toBe(false);
  });

  it('calls a channel’s videos what they are, for whoever adds it to change', async () => {
    const id = `UC${randomBytes(11).toString('hex')}`;
    const one = blog();
    one.write('Un vídeo');
    pages.set(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${id.slice(2)}`,
      pages.get(one.source) ?? '',
    );
    const found = await publisher.who.send('POST', '/api/feeds/find', {
      address: `youtube.com/channel/${id}`,
    });
    expect(found.json<{ feeds: unknown[] }>().feeds).toMatchObject([
      { kind: 'youtube_videos', name: 'Vídeo' },
    ]);
  });

  it('adds one that can be read, with what it has, its picture drawn anew; once', async () => {
    const one = blog();
    one.write('Con foto', 'Sin foto');
    pages.set(
      one.picture,
      await sharp({ create: { width: 1200, height: 600, channels: 3, background: '#ff9416' } })
        .jpeg()
        .toBuffer(),
    );
    expect((await writer.who.send('POST', '/api/feeds', one.input)).statusCode).toBe(403);
    const id = await added(one);
    expect(refreshed).toEqual([['home']]);
    const feed = await feedOf(id);
    expect(feed).toMatchObject({ name: 'Blog de ejemplo', problem: null });
    expect(feed?.items).toMatchObject([
      { title: 'Con foto', hidden: false, image: expect.stringMatching(/^[\da-f]{16}$/u) },
      { title: 'Sin foto', hidden: false, image: null },
    ]);

    const [item] = feed?.items ?? [];
    const picture = await writer.who.send(
      'GET',
      `/api/feeds/items/${item?.id}/picture/${item?.image}`,
    );
    expect(picture.headers).toMatchObject({
      'content-type': 'image/webp',
      'cache-control': 'private, max-age=31536000, immutable',
    });
    expect((await sharp(picture.rawPayload).metadata()).width).toBe(800);
    const other = await writer.who.send(
      'GET',
      `/api/feeds/items/${item?.id}/picture/${'0'.repeat(16)}`,
    );
    expect(other.statusCode).toBe(404);

    const again = await publisher.who.send('POST', '/api/feeds', one.input);
    expect(again.statusCode).toBe(409);
    expect(again.json()).toEqual({ error: 'feedThere' });
  });

  it('adds none that can’t be read, or isn’t where its kind is read', async () => {
    const one = blog();
    const unread = await publisher.who.send('POST', '/api/feeds', one.input);
    expect(unread.statusCode).toBe(422);
    expect(unread.json()).toEqual({ error: 'feed', problem: 'notThere' });
    asked.length = 0;
    const luma = await publisher.who.send('POST', '/api/feeds', { ...one.input, kind: 'luma' });
    expect(luma.statusCode).toBe(400);
    expect(luma.json()).toEqual({ error: 'invalid', field: 'sourceUrl' });
    expect(asked).toEqual([]);
  });

  it('reads one when Publicación asks, asking for no picture twice, and says what went wrong', async () => {
    const one = blog();
    one.write('Primera');
    pages.set(
      one.picture,
      await sharp({ create: { width: 80, height: 60, channels: 3, background: '#221c16' } })
        .png()
        .toBuffer(),
    );
    const id = await added(one);
    const read = (who: Member) => who.who.send('POST', `/api/feeds/${id}/read`);
    refreshed.length = 0;
    asked.length = 0;
    expect((await read(writer)).statusCode).toBe(403);
    expect((await read(publisher)).json()).toEqual({ problem: null });
    expect(asked).toEqual([one.source]);
    expect(refreshed).toEqual([]);

    one.write('Primera', 'Segunda');
    expect((await read(publisher)).json()).toEqual({ problem: null });
    expect(refreshed).toEqual([['home']]);

    pages.delete(one.source);
    expect((await read(publisher)).json()).toEqual({ problem: 'notThere' });
    expect(refreshed).toHaveLength(1);
    const feed = await feedOf(id);
    expect(feed).toMatchObject({ problem: 'notThere', succeededAt: expect.any(String) });
    expect(feed?.items.map(({ title }) => title)).toEqual(['Primera', 'Segunda']);
    expect((await publisher.who.send('POST', `/api/feeds/${NOBODY}/read`)).statusCode).toBe(404);
  });

  it('reads every feed as the job does, and one that fails holds up no other', async () => {
    const [good, bad] = [blog(), blog()];
    good.write('Una');
    bad.write('Una');
    const goodId = await added(good);
    const badId = await added(bad);
    good.write('Una', 'Otra');
    pages.set(bad.source, '<html>Ya no</html>');
    const results = await readFeeds(appDb, fetchPublic);
    expect(results).toEqual(
      expect.arrayContaining([
        { id: goodId, kind: 'rss', changed: true, problem: undefined },
        { id: badId, kind: 'rss', changed: false, problem: 'notAFeed' },
      ]),
    );
  });
});

describe('the home page’s texts in another language (ADR-0005 of the repository)', () => {
  it('are asked for by block, but for a hidden one’s; a text’s, as Markdown as good as the original', async () => {
    const one = blog();
    one.write('Primera');
    const id = await added(one);
    const body = `Un **texto** de ${randomBytes(4).toString('hex')}.`;
    await shown(
      news(id),
      { type: 'text', title: '', body },
      { type: 'text', title: 'Bloque oculto', body: 'Oculto.', hidden: true },
    );
    const { units } = (await writer.who.send('GET', '/api/languages/ca/texts')).json<{
      units: { place: string; block: string | null; texts: string[] }[];
    }>();
    const home = units.filter(({ place }) => place === 'home');
    expect(home).toContainEqual(
      expect.objectContaining({ block: 'news', texts: ['Noticias de prueba', 'Blog de ejemplo'] }),
    );
    expect(home).toContainEqual(expect.objectContaining({ block: 'text', texts: [body] }));
    expect(home.flatMap(({ texts }) => texts)).not.toContain('Bloque oculto');

    const refused = await writer.who.send('PUT', '/api/languages/ca/texts', {
      texts: [{ spanish: body, text: 'Un <b>text</b>.', was: '' }],
      published: false,
    });
    expect([refused.statusCode, refused.json()]).toEqual([
      400,
      { error: 'markdown', spanish: body },
    ]);
  });
});

describe('the home page as the site reads it (content spec §3c, §6)', () => {
  it('answers the site alone', async () => {
    const picture = `/pictures/${NOBODY}/${'0'.repeat(16)}`;
    for (const url of ['/home', picture]) {
      const refused = await site(url, null);
      expect(refused.statusCode, url).toBe(404);
      expect(refused.json(), url).not.toHaveProperty('home');
    }
    expect((await site('/home')).statusCode).toBe(200);
    expect((await site(picture)).statusCode).toBe(404);
  });

  it('gives what the blocks’ feeds have, by the name each has now, without what was hidden or removed', async () => {
    const one = blog();
    one.write('Se ve', 'Se oculta');
    pages.set(
      one.picture,
      await sharp({ create: { width: 80, height: 60, channels: 3, background: '#985100' } })
        .png()
        .toBuffer(),
    );
    const id = await added(one);
    await shown(news(id));
    const titles = async () =>
      (await siteHome())?.feeds.flatMap(({ items }) => items.map(({ title }) => title));
    expect(await titles()).toEqual(['Se ve', 'Se oculta']);

    const items = (await feedOf(id))?.items ?? [];
    const hidden = items.find(({ title }) => title === 'Se oculta')?.id;
    const change = (who: Member, action: string) =>
      who.who.send('POST', `/api/feeds/items/${hidden}/${action}`);
    refreshed.length = 0;
    expect((await change(writer, 'hide')).statusCode).toBe(403);
    expect((await change(publisher, 'hide')).statusCode).toBe(204);
    expect((await change(publisher, 'hide')).statusCode).toBe(204);
    expect(await titles()).toEqual(['Se ve']);
    expect((await change(publisher, 'show')).statusCode).toBe(204);
    expect(await titles()).toEqual(['Se ve', 'Se oculta']);
    expect(refreshed).toEqual([['home'], ['home'], ['home']]);

    const picture = items.find(({ image }) => image !== null);
    const seen = await site(`/pictures/${picture?.id}/${picture?.image}`);
    expect(seen.headers['content-type']).toBe('image/webp');
    expect((await sharp(seen.rawPayload).metadata()).format).toBe('webp');

    const rename = (who: Member) => who.who.send('PATCH', `/api/feeds/${id}`, { name: 'Blog' });
    expect((await rename(writer)).statusCode).toBe(403);
    expect((await rename(publisher)).statusCode).toBe(204);
    expect((await siteHome())?.feeds.map(({ name }) => name)).toEqual(['Blog']);

    refreshed.length = 0;
    expect((await writer.who.send('DELETE', `/api/feeds/${id}`)).statusCode).toBe(403);
    expect((await publisher.who.send('DELETE', `/api/feeds/${id}`)).statusCode).toBe(204);
    expect(refreshed).toEqual([['home']]);
    expect(await titles()).toEqual([]);
    expect((await site(`/pictures/${picture?.id}/${picture?.image}`)).statusCode).toBe(404);
    expect(await feedOf(id)).toBeUndefined();
    expect((await publisher.who.send('DELETE', `/api/feeds/${id}`)).statusCode).toBe(404);

    // Back as it was, in the block that had it all along.
    expect(await added(one)).toBe(id);
    expect(await titles()).toEqual(['Se ve', 'Se oculta']);
  });

  it('says where each page is now, and tells the site when one comes, moves or goes', async () => {
    const path = `/prueba-${randomBytes(6).toString('hex')}`;
    const { id, revisionId } = (
      await publisher.who.send('POST', '/api/content', {
        kind: 'page',
        path,
        title: 'Página de prueba',
        body: 'Texto de prueba.',
      })
    ).json<{ id: string; revisionId: string }>();
    const saved = await save(publisher, {
      blocks: [{ ...HERO, buttons: [{ label: 'Lee', page: id }] }],
    });
    await publish(publisher, saved.json<{ revisionId: string }>().revisionId);
    const buttons = async () => (await siteHome())?.blocks[0]?.buttons;
    expect(await buttons()).toEqual([]);

    refreshed.length = 0;
    await publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });
    expect(refreshed.flat()).toContain('home');
    expect(await buttons()).toMatchObject([{ label: 'Lee', href: path }]);

    refreshed.length = 0;
    await publisher.who.send('POST', `/api/content/${id}/move`, { path: `${path}-2` });
    expect(refreshed.flat()).toContain('home');
    expect(await buttons()).toMatchObject([{ label: 'Lee', href: `${path}-2` }]);

    refreshed.length = 0;
    await publisher.who.send('POST', `/api/content/${id}/withdraw`);
    expect(refreshed.flat()).toContain('home');
    expect(await buttons()).toEqual([]);
  });

  it('leaves out a block that’s hidden, and what its feeds have', async () => {
    const one = blog();
    one.write('Oculta');
    const id = await added(one);
    await shown({ ...news(id), hidden: true });
    expect((await siteHome())?.blocks.map(({ type }) => type)).toEqual(['hero']);
    expect((await siteHome())?.feeds).toEqual([]);
  });
});
