import type { HomeBlock, SiteHome } from '@backoffice/domain/home';

import { createAuthPool } from '@backoffice/db/auth-pool';
import { createDatabase } from '@backoffice/db/client';
import { imageMarkdown, MAX_IMAGE_BYTES } from '@backoffice/domain/images';
import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp, buildSiteApp } from '../src/app.js';
import { createAuth } from '../src/auth/auth.js';
import { createImageStore } from '../src/content/image-store.js';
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
 * The library of the site's pictures through the staff API, and as the site reads them (content spec §3, §6). Versions
 * are never deleted, so the clean-up puts the database back past the triggers.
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

/** The pictures' volume, a folder of its own for these tests. */
const volume = await mkdtemp(join(tmpdir(), 'imagenes-'));
const images = createImageStore(volume);
const folders = () => readdir(join(volume, 'images'));

/** What the API told the site to refresh, call by call. */
const refreshed: string[][] = [];

const appWith = (store: typeof images | undefined) =>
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
      images: store,
      refreshSite: (tags) => {
        refreshed.push([...tags]);
      },
    },
  });
const app = appWith(images);
const appWithoutVolume = appWith(undefined);

const SITE_TOKEN = 'a-test-site-token-of-more-than-thirty-two-characters';
const siteApp = buildSiteApp({ site: { db: publicDb, token: SITE_TOKEN, images } });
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
/** The published home page before these tests, to go back to. */
let before: string;

const NOBODY = '0190f8c4-0000-7000-8000-00000000fffd';
const photo = (width = 1000, height = 500) =>
  sharp({ create: { width, height, channels: 3, background: '#ff9416' } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'Persona de ejemplo' } })
    .toBuffer();

/** A picture as the staff app sends one: its bytes as the body, what is seen in it in X-Image-Alt. */
const upload = (
  who: Member,
  bytes: Buffer,
  {
    alt = 'Una imagen de prueba, ¿sí?',
    headers = {},
    to = app,
  }: { alt?: string | null; headers?: Record<string, string>; to?: typeof app } = {},
) =>
  to.inject({
    method: 'POST',
    url: '/api/images',
    headers: {
      host: new URL(STAFF_ORIGIN).host,
      origin: STAFF_ORIGIN,
      'x-forwarded-for': who.who.address,
      cookie: [...who.who.jar].map(([key, value]) => `${key}=${value}`).join('; '),
      'content-type': 'application/octet-stream',
      ...(alt === null ? {} : { 'x-image-alt': encodeURIComponent(alt) }),
      ...headers,
    },
    payload: bytes,
  });

interface StaffImage {
  id: string;
  alt: string;
  width: number;
  height: number;
  credit: { text: string; url: string | null } | null;
  addedBy: string | null;
  pages: { id: string; path: string; title: string }[];
  onHome: boolean;
}
const added = async (alt?: string): Promise<string> => {
  const response = await upload(writer, await photo(), alt === undefined ? {} : { alt });
  expect(response.statusCode, response.body).toBe(201);
  return response.json<{ id: string }>().id;
};
const library = async (who = writer) =>
  (await who.who.send('GET', '/api/images')).json<{ on: boolean; images: StaffImage[] }>();
const inLibrary = async (id: string) => (await library()).images.find((image) => image.id === id);

/** A page of its own with this body: its address, its ids. */
const page = async (body: string) => {
  const path = `/prueba-${randomBytes(6).toString('hex')}`;
  const response = await writer.who.send('POST', '/api/content', {
    kind: 'page',
    path,
    title: 'Página de prueba',
    body,
  });
  return { path, response, ...response.json<{ id: string; revisionId: string }>() };
};
const saveBody = (id: string, body: string) =>
  writer.who.send('POST', `/api/content/${id}/revisions`, { title: 'Página de prueba', body });
const publish = (id: string, revisionId: string) =>
  publisher.who.send('POST', `/api/content/${id}/publish`, { revisionId });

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
});

afterAll(async () => {
  await superuser.query("SET session_replication_role = 'replica'");
  await superuser.query('UPDATE app.site_home_publication SET revision_id = $1', [before]);
  await superuser.query('DELETE FROM app.site_home_revisions WHERE created_by = ANY($1::uuid[])', [
    accounts,
  ]);
  const items = '(SELECT id FROM app.content_items WHERE created_by = ANY($1::uuid[]))';
  await superuser.query(`DELETE FROM app.content_publications WHERE item_id IN ${items}`, [
    accounts,
  ]);
  await superuser.query(`DELETE FROM app.content_revisions WHERE item_id IN ${items}`, [accounts]);
  for (const table of ['content_items', 'content_images']) {
    await superuser.query(`DELETE FROM app.${table} WHERE created_by = ANY($1::uuid[])`, [
      accounts,
    ]);
  }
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
  await appWithoutVolume.close();
  await siteApp.close();
  await appDb.destroy();
  await publicDb.destroy();
  await superuser.end();
  await authPool.end();
  await rm(volume, { recursive: true, force: true });
});

describe('the library of pictures (content spec §3)', () => {
  it('adds one drawn anew, and gives it back in each of its widths', async () => {
    const response = await upload(writer, await photo(), { alt: '  Una\n pancarta: «Pausa» ' });
    expect(response.statusCode).toBe(201);
    const { id, ...image } = response.json<StaffImage>();
    expect(image).toEqual({
      alt: 'Una pancarta: «Pausa»',
      width: 1000,
      height: 500,
      credit: null,
    });
    expect(await inLibrary(id)).toMatchObject({ ...image, pages: [], onHome: false });
    expect((await library()).on).toBe(true);
    for (const width of [480, 960, 1000]) {
      const served = await publisher.who.send('GET', `/api/images/${id}/${width}`);
      expect(served.statusCode).toBe(200);
      expect(served.headers).toMatchObject({
        'content-type': 'image/webp',
        'x-content-type-options': 'nosniff',
        'cache-control': 'private, max-age=31536000, immutable',
      });
      expect((await sharp(served.rawPayload).metadata()).width).toBe(width);
      expect(served.rawPayload.toString('latin1')).not.toContain('Persona de ejemplo');
    }
    for (const missing of [`${id}/720`, `${NOBODY}/480`]) {
      expect((await writer.who.send('GET', `/api/images/${missing}`)).statusCode).toBe(404);
    }
  });

  it('says whose one is, to whoever adds it and to the site, which is told when it changes', async () => {
    const headers = (text: string, url = '') => ({
      'x-image-credit': encodeURIComponent(text),
      'x-image-credit-url': encodeURIComponent(url),
    });
    const url = 'https://ejemplo.test/persona';
    const response = await upload(writer, await photo(), {
      headers: headers('  Foto:\nPersona de ejemplo ', url),
    });
    const credit = { text: 'Foto: Persona de ejemplo', url };
    const { id, credit: kept } = response.json<StaffImage>();
    expect(kept).toEqual(credit);
    expect((await inLibrary(id))?.credit).toEqual(credit);

    const { path, id: pageId, revisionId } = await page(`![](imagen:${id})`);
    await publish(pageId, revisionId);
    const shown = async () =>
      (await site(`/content?path=${encodeURIComponent(path)}`)).json<{
        images: StaffImage[];
      }>().images[0]?.credit;
    expect(await shown()).toEqual(credit);

    refreshed.length = 0;
    const say = (change: object) =>
      writer.who.send('PATCH', `/api/images/${id}`, { alt: 'Otra', ...change });
    // Without a word on it, it stays; both fields empty take it out.
    expect((await say({})).statusCode).toBe(204);
    expect(await shown()).toEqual(credit);
    expect((await say({ credit: { text: 'Dibujo: otra', url: '' } })).statusCode).toBe(204);
    expect(await shown()).toEqual({ text: 'Dibujo: otra', url: null });
    expect((await say({ credit: { text: ' ', url: '' } })).statusCode).toBe(204);
    expect(await shown()).toBeNull();
    expect(refreshed).toHaveLength(3);

    for (const [text, where, field] of [
      ['a'.repeat(201), '', 'credit'],
      ['', url, 'credit'],
      ['Foto: una', 'http://ejemplo.test', 'creditUrl'],
    ] as const) {
      const refusal = { error: 'invalid', field };
      const sent = await upload(writer, await photo(60, 40), { headers: headers(text, where) });
      expect([sent.statusCode, sent.json()]).toEqual([400, refusal]);
      const changed = await say({ credit: { text, url: where } });
      expect([changed.statusCode, changed.json()]).toEqual([400, refusal]);
    }
    const broken = await upload(writer, await photo(60, 40), {
      headers: { 'x-image-credit': '%E0%A4%A' },
    });
    expect([broken.statusCode, broken.json()]).toEqual([
      400,
      { error: 'invalid', field: 'credit' },
    ]);
  });

  it('is for who writes the content alone, from the staff app', async () => {
    const id = await added();
    const bytes = await photo(60, 40);
    const here = await folders();
    for (const [method, url, body] of [
      ['GET', '/api/images', undefined],
      ['GET', `/api/images/${id}/480`, undefined],
      ['PATCH', `/api/images/${id}`, { alt: 'Otra' }],
      ['DELETE', `/api/images/${id}`, undefined],
    ] as const) {
      expect((await admin.who.send(method, url, body)).statusCode, `${method} ${url}`).toBe(403);
    }
    expect((await upload(admin, bytes)).statusCode).toBe(403);
    // Refused for who they are before what they send is looked at.
    expect((await upload(admin, Buffer.from('%PDF-1.7'))).statusCode).toBe(403);
    const elsewhere = { origin: 'https://otra.ejemplo.test' };
    expect((await upload(writer, bytes, { headers: elsewhere })).statusCode).toBe(403);
    expect((await upload(writer, bytes, { headers: { cookie: '' } })).statusCode).toBe(401);
    expect(await folders()).toEqual(here);
    expect(await inLibrary(id)).toBeDefined();
  });

  it('refuses what isn’t a picture, one too big, and one without a word on what is seen in it', async () => {
    const here = await folders();
    const refusals = [
      [await upload(writer, Buffer.from('%PDF-1.7')), 415, 'fileType'],
      [await upload(writer, Buffer.alloc(0)), 415, 'fileType'],
      [await upload(writer, await photo(60, 40), { alt: null }), 400, 'invalid'],
      [await upload(writer, await photo(60, 40), { alt: 'a'.repeat(301) }), 400, 'invalid'],
      [
        await upload(writer, await photo(60, 40), { headers: { 'x-image-alt': '%E0%A4%A' } }),
        400,
        'invalid',
      ],
      [
        await upload(
          writer,
          await sharp({ create: { width: 5000, height: 5000, channels: 3, background: '#fff' } })
            .png()
            .toBuffer(),
        ),
        413,
        'tooLarge',
      ],
    ] as const;
    for (const [response, status, error] of refusals) {
      expect([response.statusCode, response.json<{ error: string }>().error]).toEqual([
        status,
        error,
      ]);
    }
    expect((await upload(writer, Buffer.alloc(MAX_IMAGE_BYTES + 1))).statusCode).toBe(413);
    expect(await folders()).toEqual(here);
    // One that only decorates says so with no words.
    expect((await upload(writer, await photo(60, 40), { alt: '' })).statusCode).toBe(201);
  });

  it('has nowhere to keep one without its volume, and says so', async () => {
    const id = await added();
    const without = browser(appWithoutVolume, writer.who.address);
    for (const [name, value] of writer.who.jar) {
      without.jar.set(name, value);
    }
    const listed = (await without.send('GET', '/api/images')).json<{
      on: boolean;
      images: StaffImage[];
    }>();
    expect(listed.on).toBe(false);
    expect(listed.images.some((image) => image.id === id)).toBe(true);
    expect((await upload(writer, await photo(), { to: appWithoutVolume })).json()).toEqual({
      error: 'unavailable',
    });
    expect((await without.send('GET', `/api/images/${id}/480`)).statusCode).toBe(503);
    // Nor is one deleted while its files would stay.
    expect((await without.send('DELETE', `/api/images/${id}`)).statusCode).toBe(503);
    expect(await inLibrary(id)).toBeDefined();
  });

  it('says which pages have one, in their draft or as shown, and deletes it only once none does', async () => {
    const id = await added();
    const { path, ...first } = await page(imageMarkdown({ id, alt: 'Una', caption: 'Pie' }));
    expect(await inLibrary(id)).toMatchObject({
      pages: [{ id: first.id, path, title: 'Página de prueba' }],
    });
    const refused = await writer.who.send('DELETE', `/api/images/${id}`);
    expect([refused.statusCode, refused.json()]).toEqual([409, { error: 'imageUsed' }]);
    // Published, and out of the draft since: the site still has it.
    expect((await publish(first.id, first.revisionId)).statusCode).toBe(204);
    const next = (await saveBody(first.id, 'Sin ella.')).json<{ revisionId: string }>();
    expect((await inLibrary(id))?.pages).toHaveLength(1);
    expect((await writer.who.send('DELETE', `/api/images/${id}`)).statusCode).toBe(409);
    expect(await folders()).toContain(id);

    expect((await publish(first.id, next.revisionId)).statusCode).toBe(204);
    expect((await inLibrary(id))?.pages).toEqual([]);
    expect((await writer.who.send('DELETE', `/api/images/${id}`)).statusCode).toBe(204);
    expect(await folders()).not.toContain(id);
    expect((await writer.who.send('DELETE', `/api/images/${id}`)).statusCode).toBe(404);
    // What had it is neither shown again nor saved again with it.
    const again = await publish(first.id, first.revisionId);
    expect([again.statusCode, again.json()]).toEqual([409, { error: 'imageGone' }]);
    expect((await page(`![Una](imagen:${id})`)).response.json()).toEqual({ error: 'imageGone' });
  });

  it('is described anew by whoever writes, and the site told where it shows', async () => {
    const id = await added('Una');
    expect(
      (await writer.who.send('PATCH', `/api/images/${id}`, { alt: ' Otra ' })).statusCode,
    ).toBe(204);
    expect(await inLibrary(id)).toMatchObject({ alt: 'Otra' });
    expect(refreshed).toEqual([]);
    const { path, id: item, revisionId } = await page(`![](imagen:${id})`);
    await publish(item, revisionId);
    refreshed.length = 0;
    await writer.who.send('PATCH', `/api/images/${id}`, { alt: '' });
    expect(refreshed).toEqual([[`content:${path}`]]);
    for (const [target, alt, status] of [
      [id, 'a'.repeat(301), 400],
      [NOBODY, 'Una', 404],
    ] as const) {
      expect((await writer.who.send('PATCH', `/api/images/${target}`, { alt })).statusCode).toBe(
        status,
      );
    }
  });
});

describe('a page’s cover (content spec §3)', () => {
  const cover = (id: string, x = 50, y = 20) => ({ id, x, y });
  const covered = async (one: ReturnType<typeof cover> | null | undefined, item?: string) => {
    const path = `/prueba-${randomBytes(6).toString('hex')}`;
    const fields = { title: 'Con portada', body: 'Texto.', cover: one };
    const response = await writer.who.send(
      'POST',
      item === undefined ? '/api/content' : `/api/content/${item}/revisions`,
      item === undefined ? { kind: 'page', path, ...fields } : fields,
    );
    return { path, response, ...response.json<{ id: string; revisionId: string }>() };
  };
  const draftOf = async (id: string) =>
    (await writer.who.send('GET', `/api/content/${id}`)).json<{ draft: { cover: unknown } }>().draft
      .cover;

  it('is saved with a version, and kept by the next one unless it says another, or none', async () => {
    const [one, other] = [await added('Una'), await added('Otra')];
    const { id } = await covered(cover(one));
    expect(await draftOf(id)).toEqual(cover(one));
    const { items } = (await writer.who.send('GET', '/api/content')).json<{
      items: { id: string; cover: unknown }[];
    }>();
    expect(items.find((item) => item.id === id)?.cover).toEqual(cover(one));
    // As a staff app from before the covers saves one.
    await covered(undefined, id);
    expect(await draftOf(id)).toEqual(cover(one));
    await covered(cover(other, 0, 100), id);
    expect(await draftOf(id)).toEqual(cover(other, 0, 100));
    await covered(undefined, id);
    expect(await draftOf(id)).toEqual(cover(other, 0, 100));
    await covered(null, id);
    expect(await draftOf(id)).toBeNull();
    expect(await draftOf((await covered(undefined)).id)).toBeNull();
  });

  it('is refused if it isn’t a picture there is, or the point isn’t one of it', async () => {
    const id = await added();
    const missing = await covered(cover(NOBODY));
    expect([missing.response.statusCode, missing.response.json()]).toEqual([
      409,
      { error: 'imageGone' },
    ]);
    for (const wrong of [cover(id, 101), cover(id, 50, -1), cover(id, 0.5), cover('una')]) {
      expect((await covered(wrong)).response.statusCode, JSON.stringify(wrong)).toBe(400);
    }
  });

  it('is a use of its picture: the library says so, and it isn’t deleted meanwhile', async () => {
    const id = await added();
    const { path, ...item } = await covered(cover(id));
    expect((await inLibrary(id))?.pages).toEqual([{ id: item.id, path, title: 'Con portada' }]);
    expect((await publish(item.id, item.revisionId)).statusCode).toBe(204);
    const without = await covered(null, item.id);
    expect((await inLibrary(id))?.pages).toHaveLength(1);
    expect((await writer.who.send('DELETE', `/api/images/${id}`)).json()).toEqual({
      error: 'imageUsed',
    });
    await publish(item.id, without.revisionId);
    expect((await writer.who.send('DELETE', `/api/images/${id}`)).statusCode).toBe(204);
  });

  it('is the site’s with its picture, in the page and in the index, and the cards change when its words do', async () => {
    const id = await added('Una');
    const { path, ...item } = await covered(cover(id, 10, 90));
    const onSite = async () => {
      const page = await site(`/content?path=${path}`);
      const { items } = (await site('/index?kind=page')).json<{
        items: { path: string; cover: unknown }[];
      }>();
      return [
        page.json<{ cover?: unknown }>().cover,
        items.find((one) => one.path === path)?.cover,
        (await site(`/images/${id}/480`)).statusCode,
      ];
    };
    expect(await onSite()).toEqual([undefined, undefined, 404]);
    await publish(item.id, item.revisionId);
    const shown = { id, alt: 'Una', width: 1000, height: 500, credit: null, x: 10, y: 90 };
    expect(await onSite()).toEqual([shown, shown, 200]);
    // Not one of the pictures its body has.
    expect((await site(`/content?path=${path}`)).json()).toMatchObject({ images: [] });
    refreshed.length = 0;
    await writer.who.send('PATCH', `/api/images/${id}`, { alt: 'Otra' });
    expect(refreshed).toEqual([[`content:${path}`, 'index:page', 'translations']]);
  });
});

describe('the pictures as the site reads them (content spec §6)', () => {
  it('gives those of what it shows, never one that only a draft has', async () => {
    const [shown, drafted] = [await added('A la vista'), await added('En borrador')];
    const { path, id, revisionId } = await page(`![](imagen:${shown} "Pie")`);
    expect((await site(`/images/${shown}/480`)).statusCode).toBe(404);
    await publish(id, revisionId);
    await saveBody(id, `![](imagen:${drafted})`);

    expect((await site(`/content?path=${path}`)).json()).toMatchObject({
      images: [{ id: shown, alt: 'A la vista', width: 1000, height: 500 }],
    });
    const picture = await site(`/images/${shown}/480`);
    expect([picture.statusCode, picture.headers['content-type']]).toEqual([200, 'image/webp']);
    expect((await sharp(picture.rawPayload).metadata()).width).toBe(480);
    expect((await site(`/images/${shown}/480`, null)).statusCode).toBe(404);
    for (const url of [`/images/${shown}/720`, `/images/${drafted}/480`, `/images/${NOBODY}/480`]) {
      expect((await site(url)).statusCode, url).toBe(404);
    }
    expect((await site(`/images/${shown}/..%2F480`)).statusCode).toBe(400);
  });

  it('gives a page without any an empty list', async () => {
    const { path, id, revisionId } = await page('Sin imágenes.');
    await publish(id, revisionId);
    expect((await site(`/content?path=${path}`)).json()).toMatchObject({ images: [] });
  });

  it('gives the home page’s: a text’s, a portrait and a logo, and tells it when one’s words change', async () => {
    const [inText, portrait, logo, hidden] = [
      await added('En el texto'),
      await added('Retrato'),
      await added('Logotipo'),
      await added('Oculta'),
    ];
    const blocks: HomeBlock[] = [
      { type: 'hero', kicker: '', title: 'Portada de prueba', lead: '', buttons: [] },
      { type: 'text', title: '', body: `![](imagen:${inText})` },
      {
        type: 'quotes',
        title: '',
        columns: 2,
        quotes: [
          { text: 'Una cita.', who: 'Persona de ejemplo', role: '', image: `imagen:${portrait}` },
        ],
      },
      {
        type: 'press',
        title: '',
        outlets: [{ name: 'Medio', url: 'https://medio.ejemplo.test/a', image: `imagen:${logo}` }],
      },
      { type: 'text', title: '', body: `![](imagen:${hidden})`, hidden: true },
    ];
    const save = (document: SiteHome) =>
      publisher.who.send('POST', '/api/home/revisions', { document });
    const { revisionId } = (await save({ blocks })).json<{ revisionId: string }>();
    expect(await inLibrary(portrait)).toMatchObject({ pages: [], onHome: true });
    expect((await publisher.who.send('POST', '/api/home/publish', { revisionId })).statusCode).toBe(
      204,
    );

    const { home } = (await site('/home')).json<{ home: { images: { id: string }[] } }>();
    expect(home.images.map(({ id }) => id).sort()).toEqual([inText, portrait, logo].sort());
    refreshed.length = 0;
    await writer.who.send('PATCH', `/api/images/${logo}`, { alt: 'Otro logotipo' });
    expect(refreshed).toEqual([['home']]);
    expect((await writer.who.send('DELETE', `/api/images/${logo}`)).json()).toEqual({
      error: 'imageUsed',
    });
    const gone = await save({
      blocks: [...blocks, { type: 'text', title: '', body: `![](imagen:${NOBODY})` }],
    });
    expect([gone.statusCode, gone.json()]).toEqual([409, { error: 'imageGone' }]);
  });
});
