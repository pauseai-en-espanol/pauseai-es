import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * What the site shows of its other languages (ADR-0005 of the repository, migration site_languages): nothing until
 * Publicación turns one on. Each rule is broken by a mutation in scripts/mutations/site-languages.json.
 */

const FORBIDDEN = '42501';

const as = (client: pg.Client, user: string = USERS.publisher) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');

const id = async (client: pg.Client, sql: string, values: unknown[]): Promise<string> =>
  (await client.query<{ id: string }>(sql, values)).rows[0]?.id ?? '';
const show = (client: pg.Client, item: string, revision: string | null) =>
  client.query(
    `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)
     ON CONFLICT (item_id) DO UPDATE SET published_revision_id = excluded.published_revision_id`,
    [item, revision],
  );
/** A published translation: its own words, from this version of its original. */
const translated = async (
  client: pg.Client,
  of: 'page' | 'question',
  language: string,
  path: string,
  words: { title?: string; body?: string; answer?: string } = {},
): Promise<string> => {
  const [original, from] =
    of === 'page'
      ? [CONTENT.page, CONTENT.pageRevision]
      : [CONTENT.question, CONTENT.questionRevision];
  const item = await id(
    client,
    'INSERT INTO app.content_items (path, language, translation_of) VALUES ($1, $2, $3) RETURNING id',
    [path, language, original],
  );
  const revision = await id(
    client,
    `INSERT INTO app.content_revisions (item_id, title, body, answer, translated_from, translated_by)
     VALUES ($1, $2, $3, $4, $5, 'people') RETURNING id`,
    [item, words.title ?? 'Exemple', words.body ?? 'Text.', words.answer ?? null, from],
  );
  await show(client, item, revision);
  return item;
};
const turn = (client: pg.Client, language: string, isOn = true) =>
  client.query('UPDATE app.site_languages SET shown = $2 WHERE language = $1', [language, isOn]);

const at = async (client: pg.Client, path: string) =>
  (await client.query('SELECT * FROM private.published_page($1)', [path])).rows[0] as
    Record<string, unknown> | undefined;
const listed = async (client: pg.Client) =>
  (await client.query<Record<string, unknown>>('SELECT * FROM private.published_pages()')).rows;
const pages = async (client: pg.Client) => (await listed(client)).map(({ path }) => path);

/** How many of the page's pictures the site is given, and of the addresses its Catalan had. */
const pictures = async (client: pg.Client) =>
  (await client.query('SELECT id FROM private.published_images($1)', [[CONTENT.image]])).rowCount;
const leads = async (client: pg.Client) =>
  (await client.query("SELECT 1 FROM private.content_redirects() WHERE from_path LIKE '/ca%'"))
    .rowCount;

describe('a language of the site’s', () => {
  it('is off until Publicación turns it on, and the site is told which are on', async () => {
    await inRolledBackTransaction(async (client) => {
      const offered = async () =>
        (
          await client.query<{ language: string }>('SELECT language FROM private.site_languages()')
        ).rows.map(({ language }) => language);
      await asSite(client);
      expect(await offered()).toEqual([]);
      await as(client, USERS.writer);
      expect((await turn(client, 'ca')).rowCount).toBe(0);
      await as(client);
      expect((await turn(client, 'gl')).rowCount).toBe(1);
      expect((await turn(client, 'ca')).rowCount).toBe(1);
      expect(
        await errorCode(client, "INSERT INTO app.site_languages (language) VALUES ('fr')"),
      ).toBe(FORBIDDEN);
      await asSite(client);
      expect(await offered()).toEqual(['ca', 'gl']);
      expect(await errorCode(client, 'SELECT * FROM app.site_languages')).toBe(FORBIDDEN);
    });
  });
});

describe('what the site is given of a translation', () => {
  it('is nothing while its language is off: neither it, nor in a list, nor its pictures, nor where it was', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      const page = await translated(client, 'page', 'ca', '/ca/antiga', {
        body: `![Una foto](imagen:${CONTENT.image})`,
      });
      await client.query("UPDATE app.content_items SET path = '/ca/pagina' WHERE id = $1", [page]);
      await translated(client, 'question', 'ca', '/ca/dubtes/un', { answer: 'Resposta.' });
      await translated(client, 'page', 'gl', '/gl/paxina');

      await turn(client, 'gl');
      await asSite(client);
      expect(await at(client, '/ca/pagina')).toBeUndefined();
      expect(await at(client, '/ca/dubtes/un')).toBeUndefined();
      expect(await pages(client)).toEqual([
        '/gl/paxina',
        '/pagina-de-ejemplo',
        '/pagina-de-ejemplo/una-pregunta',
      ]);
      expect(await pictures(client)).toBe(0);
      expect(await leads(client)).toBe(0);

      await as(client);
      await turn(client, 'ca');
      await asSite(client);
      expect(await at(client, '/ca/pagina')).toMatchObject({
        language: 'ca',
        original_path: '/pagina-de-ejemplo',
        is_behind: false,
      });
      expect(await listed(client)).toMatchObject([
        { path: '/ca/dubtes/un', language: 'ca', original_path: '/pagina-de-ejemplo/una-pregunta' },
        { path: '/ca/pagina', language: 'ca', original_path: '/pagina-de-ejemplo' },
        { path: '/gl/paxina', language: 'gl', original_path: '/pagina-de-ejemplo' },
        { path: '/pagina-de-ejemplo', language: 'es', original_path: null },
        { path: '/pagina-de-ejemplo/una-pregunta', language: 'es', original_path: null },
      ]);
      expect(await pictures(client)).toBe(1);
      expect(await leads(client)).toBe(1);
      expect(await at(client, '/pagina-de-ejemplo')).toMatchObject({
        language: 'es',
        original_path: null,
        is_behind: false,
      });
    });
  });

  it('is nothing of a draft, nor of one whose original isn’t on the site', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      await turn(client, 'ca');
      const page = await translated(client, 'page', 'ca', '/ca/antiga', {
        body: `![Una foto](imagen:${CONTENT.image})`,
      });
      await client.query("UPDATE app.content_items SET path = '/ca/pagina' WHERE id = $1", [page]);
      await show(client, CONTENT.page, null);
      await asSite(client);
      expect(await at(client, '/ca/pagina')).toBeUndefined();
      expect(await pages(client)).toEqual(['/pagina-de-ejemplo/una-pregunta']);
      expect(await pictures(client)).toBe(0);
      expect(await leads(client)).toBe(0);

      await as(client);
      await show(client, CONTENT.page, CONTENT.pageRevision);
      await show(client, page, null);
      await asSite(client);
      expect(await at(client, '/ca/pagina')).toBeUndefined();
      expect(await pages(client)).toEqual([
        '/pagina-de-ejemplo',
        '/pagina-de-ejemplo/una-pregunta',
      ]);
    });
  });

  it('is its own words, and everything else as its original has it now', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      await turn(client, 'ca');
      await translated(client, 'page', 'ca', '/ca/pagina', { title: 'Pàgina' });
      await translated(client, 'question', 'ca', '/ca/dubtes/un', { answer: 'Resposta.' });
      const version = await id(
        client,
        `INSERT INTO app.content_revisions (item_id, title, body, description_shown, findable, cover_image, cover_x, cover_y)
         SELECT item_id, title, body, false, false, $2, 10, 90 FROM app.content_revisions WHERE id = $1 RETURNING id`,
        [CONTENT.pageRevision, CONTENT.image],
      );
      await show(client, CONTENT.page, version);
      await client.query("UPDATE app.section_themes SET name = 'Otro nombre' WHERE id = $1", [
        CONTENT.theme,
      ]);

      await asSite(client);
      const cover = { cover_image: CONTENT.image, cover_x: 10, cover_y: 90 };
      expect(await at(client, '/ca/pagina')).toMatchObject({
        title: 'Pàgina',
        description_shown: false,
        findable: false,
        is_behind: false,
        ...cover,
      });
      const [question, page, , original] = await listed(client);
      expect(page).toMatchObject({
        title: 'Pàgina',
        original_path: '/pagina-de-ejemplo',
        findable: false,
        ...cover,
      });
      expect(await at(client, '/ca/dubtes/un')).toMatchObject({
        theme: 'Otro nombre',
        answer: 'Resposta.',
      });
      expect(question).toMatchObject({
        path: '/ca/dubtes/un',
        theme: 'Otro nombre',
        answer: 'Resposta.',
      });
      expect([original?.path, original?.position]).toEqual([
        '/pagina-de-ejemplo/una-pregunta',
        question?.position,
      ]);
    });
  });

  it('says that its original says something else since, once the site shows it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client);
      await turn(client, 'ca');
      await translated(client, 'page', 'ca', '/ca/pagina');
      const version = await id(
        client,
        `INSERT INTO app.content_revisions (item_id, title, body)
         SELECT item_id, title, 'Otro texto.' FROM app.content_revisions WHERE id = $1 RETURNING id`,
        [CONTENT.pageRevision],
      );
      await asSite(client);
      expect((await at(client, '/ca/pagina'))?.is_behind).toBe(false);
      await as(client);
      await show(client, CONTENT.page, version);
      await asSite(client);
      expect((await at(client, '/ca/pagina'))?.is_behind).toBe(true);
      expect((await at(client, '/pagina-de-ejemplo'))?.is_behind).toBe(false);
    });
  });
});
