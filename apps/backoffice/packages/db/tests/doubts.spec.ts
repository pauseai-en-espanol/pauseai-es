import type pg from 'pg';

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The doubts the site answers (content spec §3d; migrations doubts, doubts_address and doubt_themes), each rule broken
 * by a mutation in scripts/mutations/doubts.json. Who may do what is the access matrix's. The fixtures: a doubt the site
 * shows, with a later draft of it that says more, under one of the two themes of the page there is.
 */

const CHECK = '23514';
const FORBIDDEN = '42501';
const TAKEN = '23505';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');

const save = (client: pg.Client, item: string, over: Record<string, string | null> = {}) => {
  const fields = { title: '¿Otra?', body: '', theme: 'Otro tema', answer: 'Otra.', ...over };
  const names = Object.keys(fields);
  return errorCode(
    client,
    `INSERT INTO app.content_revisions (item_id, ${names.join(', ')})
     VALUES ($1, ${names.map((_, index) => `$${index + 2}`).join(', ')})`,
    [item, ...Object.values(fields)],
  );
};

describe('a doubt’s versions (content spec §3d)', () => {
  it('have a theme and an answer, and nothing of a page’s or an article’s', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      expect(await save(client, CONTENT.doubt)).toBeNull();
      expect(
        await save(client, CONTENT.doubt, { claim: 'Eso.', sources: 'De ahí.', keywords: 'eso' }),
      ).toBeNull();
      for (const over of [
        { theme: null },
        { answer: null },
        { answer: ' ' },
        { theme: null, answer: null },
        { description: 'Una descripción.' },
        { happened_on: '2026-01-01' },
        { byline: 'Persona de ejemplo' },
      ] as Record<string, string | null>[]) {
        expect(await save(client, CONTENT.doubt, over), JSON.stringify(over)).toBe(CHECK);
      }
    });
  });

  it('are a doubt’s alone: a page or an article has none of its fields', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const none = { theme: null, answer: null };
      expect(await save(client, CONTENT.page, none)).toBeNull();
      expect(await save(client, CONTENT.page)).toBe(CHECK);
      expect(await save(client, CONTENT.article)).toBe(CHECK);
      for (const field of ['answer', 'claim', 'sources', 'keywords']) {
        expect(await save(client, CONTENT.page, { ...none, [field]: 'Algo.' }), field).toBe(CHECK);
      }
    });
  });

  it('are of a bounded size', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const [field, most] of [
        ['claim', 200],
        ['answer', 3000],
        ['sources', 5000],
        ['keywords', 300],
      ] as const) {
        expect(await save(client, CONTENT.doubt, { [field]: 'x'.repeat(most) }), field).toBeNull();
        expect(await save(client, CONTENT.doubt, { [field]: 'x'.repeat(most + 1) }), field).toBe(
          CHECK,
        );
      }
    });
  });
});

describe('what the site reads of the doubts (content spec §6)', () => {
  it('is each as published, with its sources at its address and its search words in the list', async () => {
    await inRolledBackTransaction(async (client) => {
      await asSite(client);
      const at = await client.query('SELECT * FROM private.published_content($1)', [
        '/dudas/duda-de-ejemplo',
      ]);
      expect(at.rows).toEqual([
        {
          kind: 'doubt',
          path: '/dudas/duda-de-ejemplo',
          title: '¿Una duda de ejemplo?',
          description: null,
          description_shown: true,
          cover_image: null,
          cover_x: null,
          cover_y: null,
          body: '',
          happened_on: null,
          byline: null,
          published_at: expect.any(Date),
          theme: 'Tema de ejemplo',
          claim: 'Es una duda.',
          answer: 'Respuesta de ejemplo.',
          sources: 'Fuente de ejemplo.',
          written_by: null,
          translated_by: null,
          language: 'es',
          original_path: null,
          is_behind: false,
        },
      ]);
      expect((await client.query('SELECT * FROM private.published_doubts()')).rows).toEqual([
        {
          path: '/dudas/duda-de-ejemplo',
          title: '¿Una duda de ejemplo?',
          theme: 'Tema de ejemplo',
          claim: 'Es una duda.',
          answer: 'Respuesta de ejemplo.',
          keywords: 'palabra',
          has_more: false,
          page: '/pagina-de-ejemplo',
          position: 0,
          language: 'es',
          original_path: null,
        },
      ]);
      expect(await errorCode(client, 'SELECT theme FROM app.content_revisions')).toBe(FORBIDDEN);
    });
  });

  it('says which say more than their short answer, and none that isn’t published', async () => {
    await inRolledBackTransaction(async (client) => {
      const shown = async () => {
        await asSite(client);
        return (await client.query('SELECT title, has_more FROM private.published_doubts()')).rows;
      };
      const publish = async (revision: string | null) => {
        await as(client, USERS.publisher);
        await client.query(
          'UPDATE app.content_publications SET published_revision_id = $1 WHERE item_id = $2',
          [revision, CONTENT.doubt],
        );
      };
      await publish(CONTENT.doubtDraft);
      expect(await shown()).toEqual([
        { title: '¿Una duda de ejemplo, corregida?', has_more: true },
      ]);
      await publish(null);
      expect(await shown()).toEqual([]);
    });
  });
});

describe('the themes of a page (content spec §3d)', () => {
  const add = (client: pg.Client, name: string, page: string = CONTENT.page) =>
    errorCode(client, 'INSERT INTO app.doubt_themes (page_id, name) VALUES ($1, $2)', [page, name]);
  const change = (client: pg.Client, theme: string, set: string) =>
    errorCode(client, `UPDATE app.doubt_themes SET ${set} WHERE id = $1`, [theme]);
  const under = (client: pg.Client, theme: string) =>
    save(client, CONTENT.doubt, { theme: null, theme_id: theme });
  const draft = async (client: pg.Client) =>
    (
      await client.query<{ theme: string; theme_id: string }>(
        `SELECT theme, theme_id FROM app.content_revisions WHERE item_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`,
        [CONTENT.doubt],
      )
    ).rows[0];
  const publish = (client: pg.Client, revision: string | null) =>
    errorCode(
      client,
      'UPDATE app.content_publications SET published_revision_id = $1 WHERE item_id = $2',
      [revision, CONTENT.doubt],
    );

  it('are a page’s, one after another, each with a name of its own', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const name of ['Uno, dos y «tres»', 'á'.repeat(60)]) {
        expect(await add(client, name), name).toBeNull();
      }
      for (const name of ['', ' Europa', 'Europa ', 'a'.repeat(61)]) {
        expect(await add(client, name), name).toBe(CHECK);
      }
      expect(await add(client, 'TEMA DE EJEMPLO')).toBe(TAKEN);
      expect(await add(client, 'De un artículo', CONTENT.article)).toBe(CHECK);
      expect(await add(client, 'De una duda', CONTENT.doubt)).toBe(CHECK);
      const { rows } = await client.query(
        'SELECT name, position FROM app.doubt_themes WHERE page_id = $1 ORDER BY position LIMIT 3',
        [CONTENT.page],
      );
      expect(rows).toEqual([
        { name: 'Tema de ejemplo', position: 0 },
        { name: 'Tema sin dudas', position: 1 },
        { name: 'Uno, dos y «tres»', position: 2 },
      ]);
    });
  });

  it('name each version as they are called when it’s saved, and the site as they are called now', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(
        await change(client, CONTENT.theme, `name = 'Con otro nombre', position = 7`),
      ).toBeNull();
      expect(await draft(client)).toEqual({ theme: 'Tema de ejemplo', theme_id: CONTENT.theme });
      expect(await under(client, CONTENT.theme)).toBeNull();
      expect(await draft(client)).toEqual({ theme: 'Con otro nombre', theme_id: CONTENT.theme });
      await asSite(client);
      const shown = await client.query('SELECT theme, position FROM private.published_doubts()');
      expect(shown.rows).toEqual([{ theme: 'Con otro nombre', position: 7 }]);
      const at = await client.query('SELECT theme FROM private.published_content($1)', [
        '/dudas/duda-de-ejemplo',
      ]);
      expect(at.rows).toEqual([{ theme: 'Con otro nombre' }]);
    });
  });

  it('are where the site says only while it shows their page', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query(
        'UPDATE app.content_publications SET published_revision_id = NULL WHERE item_id = $1',
        [CONTENT.page],
      );
      await asSite(client);
      const { rows } = await client.query('SELECT page FROM private.published_doubts()');
      expect(rows).toEqual([{ page: null }]);
    });
  });

  it('aren’t removed while a doubt has them, by its draft or by what the site shows of it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const remove = () => change(client, CONTENT.theme, 'removed = true');
      expect(await remove()).toBe(CHECK);
      expect(await under(client, CONTENT.themeToFill)).toBeNull();
      expect(await remove(), 'the site shows it').toBe(CHECK);
      expect(await publish(client, null)).toBeNull();
      expect(await remove()).toBeNull();
      expect(await change(client, CONTENT.themeToFill, 'removed = true'), 'its draft').toBe(CHECK);

      // One that is gone takes no version, and doesn't come back with an older one; its name is free.
      expect(await under(client, CONTENT.theme)).toBe(CHECK);
      expect(await publish(client, CONTENT.doubtRevision)).toBe(CHECK);
      expect(await add(client, 'Tema de ejemplo')).toBeNull();
    });
  });

  it('are found by their name for a version that says nothing else, in the page its address hangs from', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(await save(client, CONTENT.doubt, { theme: 'tema de ejemplo' })).toBeNull();
      expect(await draft(client)).toEqual({ theme: 'tema de ejemplo', theme_id: null });
      await client.query(
        `UPDATE app.content_items SET path = '/pagina-de-ejemplo/una' WHERE id = $1`,
        [CONTENT.doubt],
      );
      expect(await save(client, CONTENT.doubt, { theme: 'tema de ejemplo' })).toBeNull();
      expect(await draft(client)).toMatchObject({ theme_id: CONTENT.theme });
    });
  });
});

describe('the themes there were (migration doubt_themes)', () => {
  /** The part that gives the doubts there are their themes, on tables as they are once the migration is done. */
  const migrate = async (client: pg.Client) => {
    const file = new URL('../../../db/migrations/20261228210000_doubt_themes.sql', import.meta.url);
    const text = readFileSync(file, 'utf8');
    const between = (from: string, to: string) => text.slice(text.indexOf(from), text.indexOf(to));
    await client.query('RESET ROLE');
    await client.query('ALTER TABLE app.doubt_themes DISABLE TRIGGER rules');
    await client.query(between('WITH doubts AS', '-- Whether a doubt is under it'));
    await client.query(between('UPDATE app.doubt_themes t SET removed', '-- A theme starts after'));
  };

  it('are the page’s the doubts hang from, in its block’s order, and those only older versions have are removed', async () => {
    await inRolledBackTransaction(async (client) => {
      const add = async (
        kind: string,
        path: string,
        versions: [body: string, theme: string | null][],
      ) => {
        const { rows } = await client.query<{ id: string }>(
          'INSERT INTO app.content_items (kind, path) VALUES ($1::app.content_kind, $2) RETURNING id',
          [kind, path],
        );
        for (const [body, theme] of versions) {
          await client.query(
            `INSERT INTO app.content_revisions (item_id, title, body, theme, answer, created_at)
             VALUES ($1, 'Una', $2, $3, $4, clock_timestamp())`,
            [rows[0]?.id, body, theme, theme === null ? null : 'Eso.'],
          );
        }
        return rows[0]?.id;
      };
      const page = await add('page', '/otras-dudas', [
        ['Antes.\n\n::dudas{temas="Zeta, Beta"}\n\nDespués.', null],
      ]);
      const first = await add('doubt', '/otras-dudas/una', [
        ['', 'Olvidado'],
        ['', 'Beta'],
      ]);
      await add('doubt', '/otras-dudas/dos', [['', 'Zeta']]);
      await add('doubt', '/otras-dudas/tres', [['', 'Alfa']]);
      const lost = await add('doubt', '/sin-pagina/una', [['', 'Alfa']]);
      await migrate(client);

      const themes = await client.query(
        'SELECT name, removed FROM app.doubt_themes WHERE page_id = $1 ORDER BY position',
        [page],
      );
      expect(themes.rows).toEqual([
        { name: 'Zeta', removed: false },
        { name: 'Beta', removed: false },
        { name: 'Alfa', removed: false },
        { name: 'Olvidado', removed: true },
      ]);
      const versions = await client.query(
        `SELECT v.theme, t.name FROM app.content_revisions v LEFT JOIN app.doubt_themes t ON t.id = v.theme_id
          WHERE v.item_id IN ($1, $2) ORDER BY v.theme`,
        [first, lost],
      );
      expect(versions.rows).toEqual([
        { theme: 'Alfa', name: null },
        { theme: 'Beta', name: 'Beta' },
        { theme: 'Olvidado', name: 'Olvidado' },
      ]);
      expect(
        await errorCode(client, `UPDATE app.content_revisions SET title = 'Otra'`),
      ).not.toBeNull();
    });
  });
});

describe('the page that becomes the doubts’ (migration doubts_address)', () => {
  const migrate = async (client: pg.Client) => {
    const file = new URL(
      '../../../db/migrations/20261228170200_doubts_address.sql',
      import.meta.url,
    );
    const [up] = readFileSync(file, 'utf8').split('-- migrate:down');
    await client.query('RESET ROLE');
    await client.query(up ?? '');
  };
  const add = async (client: pg.Client, path: string) =>
    (
      await client.query<{ id: string }>(
        `INSERT INTO app.content_items (kind, path) VALUES ('page', $1) RETURNING id`,
        [path],
      )
    ).rows[0]?.id;
  const pathOf = async (client: pg.Client, id: string | undefined) =>
    (await client.query<{ path: string }>('SELECT path FROM app.content_items WHERE id = $1', [id]))
      .rows[0]?.path;

  it('moves, and what led to it leads there', async () => {
    await inRolledBackTransaction(async (client) => {
      const id = await add(client, '/contraargumentos');
      await client.query(
        `INSERT INTO app.redirects (from_path, to_path) VALUES ('/counterarguments', '/contraargumentos')`,
      );
      await migrate(client);
      expect(await pathOf(client, id)).toBe('/dudas');
      const { rows } = await client.query(
        `SELECT from_path FROM app.redirects WHERE to_path = '/dudas' ORDER BY from_path`,
      );
      expect(rows).toEqual([
        { from_path: '/contraargumentos' },
        { from_path: '/counterarguments' },
      ]);
    });
  });

  it('stays where it is when something is there already', async () => {
    await inRolledBackTransaction(async (client) => {
      const id = await add(client, '/contraargumentos');
      await add(client, '/dudas');
      await migrate(client);
      expect(await pathOf(client, id)).toBe('/contraargumentos');
    });
  });
});
