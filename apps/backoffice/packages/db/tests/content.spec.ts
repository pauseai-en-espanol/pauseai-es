import type pg from 'pg';

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction, OTHER_ZONES, SPAINS_TODAY } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The site's content's rules in the database (content spec §3, step C1; migration content), each broken by a mutation
 * in scripts/mutations/content.json. Who may do what is the access matrix's (rls/matrix.ts); these are the rules that
 * hold whoever writes. The fixtures: a page shown at its first revision with a later draft, an article never shown.
 */

const CHECK = '23514';
const UNIQUE = '23505';
const FOREIGN_KEY = '23503';
const RESTRICT = '23001';

/** Acts as `user` through the staff app, at aal 2, for the rest of the transaction. */
const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });

const publication = async (client: pg.Client, item: string) =>
  (
    await client.query<{
      published_revision_id: string | null;
      published_at: Date | null;
      updated_by: string;
    }>(
      'SELECT published_revision_id, published_at, updated_by FROM app.content_publications WHERE item_id = $1',
      [item],
    )
  ).rows[0];

describe('an item is at an address of the site (content spec §3)', () => {
  it('takes lower case segments of letters, digits and single hyphens, without a trailing slash', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const add = (path: string) =>
        errorCode(client, `INSERT INTO app.content_items (kind, path) VALUES ('page', $1)`, [path]);
      expect(await add('/riesgos/fake-news-2')).toBeNull();
      for (const path of [
        '/',
        'pausa',
        '/Pausa',
        '/pausa/',
        '/pausa--ya',
        '/-pausa',
        '/pausa-',
        '/con espacio',
      ]) {
        expect(await add(path), path).toBe(CHECK);
      }
    });
  });

  it('is one item per address', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      expect(
        await errorCode(
          client,
          `INSERT INTO app.content_items (kind, path) VALUES ('article', '/pagina-de-ejemplo')`,
        ),
      ).toBe(UNIQUE);
    });
  });
});

describe('a revision is history (content spec §3, §5)', () => {
  it('is stamped with who saved it, whoever the caller says', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const { rows } = await client.query<{ created_by: string }>(
        `INSERT INTO app.content_revisions (item_id, title, body)
         VALUES ($1, 'Otra versión', 'Otro texto.') RETURNING created_by`,
        [CONTENT.article],
      );
      expect(rows[0]?.created_by).toBe(USERS.publisher);
    });
  });

  it('never changes and is never deleted, by the owner either', async () => {
    await inRolledBackTransaction(async (client) => {
      await client.query('SET LOCAL ROLE pauseai_backoffice_owner');
      expect(
        await errorCode(
          client,
          `UPDATE app.content_revisions SET title = 'Cambiado' WHERE id = $1`,
          [CONTENT.pageRevision],
        ),
      ).toBe(RESTRICT);
      expect(
        await errorCode(client, 'DELETE FROM app.content_revisions WHERE id = $1', [
          CONTENT.articleRevision,
        ]),
      ).toBe(RESTRICT);
      expect(await errorCode(client, 'TRUNCATE app.content_revisions CASCADE')).toBe(RESTRICT);
    });
  });

  it.each(OTHER_ZONES)(
    "refuses an article's day after Spain's today, asked from %s",
    async (zone) => {
      await inRolledBackTransaction(async (client) => {
        await client.query("SELECT set_config('TimeZone', $1, true)", [zone]);
        await as(client, USERS.writer);
        const save = (day: string) =>
          errorCode(
            client,
            `INSERT INTO app.content_revisions (item_id, title, body, happened_on)
           VALUES ($1, 'Artículo', 'Texto.', ${day})`,
            [CONTENT.article],
          );
        expect(await save(`${SPAINS_TODAY} + 1`)).toBe(CHECK);
        expect(await save(SPAINS_TODAY)).toBeNull();
      });
    },
  );
});

describe('a publication shows a revision of its own item (content spec §3)', () => {
  it("refuses showing or scheduling another item's revision", async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(
        await errorCode(
          client,
          'UPDATE app.content_publications SET published_revision_id = $1 WHERE item_id = $2',
          [CONTENT.articleRevision, CONTENT.page],
        ),
      ).toBe(FOREIGN_KEY);
      expect(
        await errorCode(
          client,
          `UPDATE app.content_publications SET scheduled_revision_id = $1, publish_at = now() + interval '1 day'
           WHERE item_id = $2`,
          [CONTENT.articleRevision, CONTENT.page],
        ),
      ).toBe(FOREIGN_KEY);
    });
  });
});

describe('when a page went live is the database’s (content spec §3)', () => {
  it('sets it when what the site shows changes, clears it when withdrawn, and keeps it otherwise', async () => {
    await inRolledBackTransaction(async (client) => {
      const before = await publication(client, CONTENT.page);
      expect(before?.published_at).toBeInstanceOf(Date);

      await as(client, USERS.publisher);
      await client.query(
        `UPDATE app.content_publications SET scheduled_revision_id = $1, publish_at = now() + interval '1 day'
         WHERE item_id = $2`,
        [CONTENT.pageDraft, CONTENT.page],
      );
      expect((await publication(client, CONTENT.page))?.published_at).toEqual(before?.published_at);

      await client.query(
        'UPDATE app.content_publications SET published_revision_id = $1 WHERE item_id = $2',
        [CONTENT.pageDraft, CONTENT.page],
      );
      const shown = await publication(client, CONTENT.page);
      expect(shown?.published_revision_id).toBe(CONTENT.pageDraft);
      expect(shown?.published_at).toBeInstanceOf(Date);
      expect(shown?.updated_by).toBe(USERS.publisher);

      await client.query(
        'UPDATE app.content_publications SET published_revision_id = NULL WHERE item_id = $1',
        [CONTENT.page],
      );
      expect((await publication(client, CONTENT.page))?.published_at).toBeNull();
    });
  });

  it('takes it from nobody: a publication inserted as already live gets now', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query(
        `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)`,
        [CONTENT.article, CONTENT.articleRevision],
      );
      const { rows } = await client.query<{ fresh: boolean }>(
        `SELECT published_at = now() AS fresh FROM app.content_publications WHERE item_id = $1`,
        [CONTENT.article],
      );
      expect(rows[0]?.fresh).toBe(true);
    });
  });
});

describe('a schedule is for later, with what it will show (content spec §5)', () => {
  it('refuses a time already past, and a time without a revision or a revision without a time', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const schedule = (set: string) =>
        errorCode(client, `UPDATE app.content_publications SET ${set} WHERE item_id = $1`, [
          CONTENT.page,
        ]);
      expect(
        await schedule(
          `scheduled_revision_id = '${CONTENT.pageDraft}', publish_at = now() - interval '1 minute'`,
        ),
      ).toBe(CHECK);
      expect(await schedule(`publish_at = now() + interval '1 day'`)).toBe(CHECK);
      expect(await schedule(`scheduled_revision_id = '${CONTENT.pageDraft}'`)).toBe(CHECK);
      expect(
        await schedule(
          `scheduled_revision_id = '${CONTENT.pageDraft}', publish_at = now() + interval '1 day'`,
        ),
      ).toBeNull();
    });
  });

  it('lets a schedule already due stand while something else changes', async () => {
    await inRolledBackTransaction(async (client) => {
      // A schedule whose time has come and the job (step C5) hasn't run yet: only made in the past, past the rules,
      // as superuser with triggers off.
      await client.query("SET LOCAL session_replication_role = 'replica'");
      await client.query(
        `UPDATE app.content_publications SET scheduled_revision_id = $1, publish_at = now() - interval '1 minute'
         WHERE item_id = $2`,
        [CONTENT.pageDraft, CONTENT.page],
      );
      await client.query("SET LOCAL session_replication_role = 'origin'");
      await as(client, USERS.publisher);
      expect(
        await errorCode(
          client,
          'UPDATE app.content_publications SET published_revision_id = NULL WHERE item_id = $1',
          [CONTENT.page],
        ),
      ).toBeNull();
      expect(
        await errorCode(
          client,
          `UPDATE app.content_publications SET publish_at = now() - interval '1 second'
                                 WHERE item_id = $1`,
          [CONTENT.page],
        ),
      ).toBe(CHECK);
    });
  });
});

const redirectsNow = async (client: pg.Client) =>
  (
    await client.query<{ from_path: string; to_path: string }>(
      'SELECT from_path, to_path FROM app.redirects ORDER BY from_path',
    )
  ).rows.map((row) => `${row.from_path} → ${row.to_path}`);

describe('moving a page leaves its redirect (content spec §3, step C3)', () => {
  it('redirects the old address to the new, and what led to the old leads to the new', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query("UPDATE app.content_items SET path = '/pagina-nueva' WHERE id = $1", [
        CONTENT.page,
      ]);
      expect(await redirectsNow(client)).toEqual([
        '/pagina-antigua → /pagina-nueva',
        '/pagina-de-ejemplo → /pagina-nueva',
      ]);
    });
  });

  it('drops the redirect from an address the page moves back to', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query("UPDATE app.content_items SET path = '/pagina-nueva' WHERE id = $1", [
        CONTENT.page,
      ]);
      await client.query("UPDATE app.content_items SET path = '/pagina-de-ejemplo' WHERE id = $1", [
        CONTENT.page,
      ]);
      expect(await redirectsNow(client)).toEqual([
        '/pagina-antigua → /pagina-de-ejemplo',
        '/pagina-nueva → /pagina-de-ejemplo',
      ]);
    });
  });

  it("refuses moving a page to another page's address", async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(
        await errorCode(
          client,
          "UPDATE app.content_items SET path = '/articulos/articulo-de-ejemplo' WHERE id = $1",
          [CONTENT.page],
        ),
      ).toBe(UNIQUE);
    });
  });
});

describe('the addresses in Spanish (pauseai-es PLAN D12)', () => {
  const [, migration = ''] = /-- migrate:up(.*)-- migrate:down/su.exec(
    readFileSync(
      new URL('../../../db/migrations/20261228081000_spanish_addresses.sql', import.meta.url),
      'utf8',
    ),
  ) ?? [''];
  /** The site as it was with these pages and redirects alone, and the migration run on it, as the superuser. */
  const moved = async (client: pg.Client, paths: string[], redirects: [string, string][] = []) => {
    await client.query("SET LOCAL session_replication_role = 'replica'");
    await client.query('DELETE FROM app.redirects');
    await client.query("SET LOCAL session_replication_role = 'origin'");
    for (const path of paths) {
      await client.query("INSERT INTO app.content_items (kind, path) VALUES ('page', $1)", [path]);
    }
    for (const redirect of redirects) {
      await client.query(
        'INSERT INTO app.redirects (from_path, to_path) VALUES ($1, $2)',
        redirect,
      );
    }
    await client.query(migration);
    const { rows } = await client.query<{ path: string }>(
      'SELECT path FROM app.content_items WHERE id <> ALL($1) ORDER BY path',
      [Object.values(CONTENT)],
    );
    return { paths: rows.map(({ path }) => path), redirects: await redirectsNow(client) };
  };

  it('move each page, leaving its English address, and those that led to it, redirecting to it', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(
        await moved(client, ['/polls-and-surveys', '/riesgos', '/riesgos/fake-news', '/legal']),
      ).toEqual({
        paths: ['/encuestas', '/legal', '/riesgos', '/riesgos/noticias-falsas'],
        redirects: [
          '/dangers → /riesgos',
          '/polls → /encuestas',
          '/polls-and-surveys → /encuestas',
          '/riesgos/fake-news → /riesgos/noticias-falsas',
          '/risks → /riesgos',
          '/surveys → /encuestas',
        ],
      });
    });
  });

  it('leave a page where it is when another took its new address, and do nothing without pages', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await moved(client, [])).toEqual({ paths: [], redirects: [] });
      expect(await moved(client, ['/privacy', '/privacidad'])).toEqual({
        paths: ['/privacidad', '/privacy'],
        redirects: [],
      });
    });
  });

  it('leave a page at an address that would redirect, and a redirect someone made, as they are', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(
        await moved(client, ['/polls', '/polls-and-surveys', '/legal'], [['/surveys', '/legal']]),
      ).toEqual({
        paths: ['/encuestas', '/legal', '/polls'],
        redirects: ['/polls-and-surveys → /encuestas', '/surveys → /legal'],
      });
    });
  });
});

describe('a redirect leads straight to its page (content spec §3)', () => {
  it("refuses one from a page's address, and one to an address without a page, another redirect's among them", async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const add = (from: string, to: string) =>
        errorCode(client, 'INSERT INTO app.redirects (from_path, to_path) VALUES ($1, $2)', [
          from,
          to,
        ]);
      expect(await add('/articulos/articulo-de-ejemplo', '/pagina-de-ejemplo')).toBe(CHECK);
      expect(await add('/sin-pagina', '/no-existe')).toBe(CHECK);
      expect(await add('/otra-antigua', '/pagina-antigua')).toBe(CHECK);
      expect(await add('/otra-antigua', '/articulos/articulo-de-ejemplo')).toBeNull();
      expect(
        await errorCode(
          client,
          "UPDATE app.redirects SET to_path = '/otra-antigua' WHERE id = $1",
          [CONTENT.redirect],
        ),
      ).toBe(CHECK);
    });
  });

  it('takes an address of the site, once', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const add = (from: string) =>
        errorCode(
          client,
          "INSERT INTO app.redirects (from_path, to_path) VALUES ($1, '/pagina-de-ejemplo')",
          [from],
        );
      expect(await add('/Pagina-Antigua')).toBe(CHECK);
      expect(await add('pagina-antigua')).toBe(CHECK);
      expect(await add('/pagina antigua')).toBe(CHECK);
      expect(await add('/pagina-antigua')).toBe(UNIQUE);
    });
  });

  it('refuses a new page at an address that redirects', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      expect(
        await errorCode(
          client,
          "INSERT INTO app.content_items (kind, path) VALUES ('page', '/pagina-antigua')",
        ),
      ).toBe(CHECK);
    });
  });
});

describe('an admin holds nothing here by being one (content spec §2, PLAN R105)', () => {
  // The matrix names a row, which an admin can't read; a statement that names none reads nothing, so only the write
  // policies stand between it and every row.
  it('changes and deletes nothing, not even with a statement that names no row', async () => {
    for (const statement of [
      `UPDATE app.content_items SET path = '/otra-direccion'`,
      'UPDATE app.content_publications SET published_revision_id = NULL',
      `UPDATE app.redirects SET to_path = '/pagina-de-ejemplo'`,
      'DELETE FROM app.redirects',
    ]) {
      await inRolledBackTransaction(async (client) => {
        await as(client, USERS.adminA);
        expect((await client.query(statement)).rowCount, statement).toBe(0);
      });
    }
  });

  it('while the same statement reaches the rows for Publicación', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect((await client.query('DELETE FROM app.redirects')).rowCount).toBeGreaterThan(0);
    });
  });
});

describe('what the site reads (content spec §6)', () => {
  const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');

  it('reads the published revision at an address, never the draft, and nothing unpublished', async () => {
    await inRolledBackTransaction(async (client) => {
      await asSite(client);
      const read = async (path: string) =>
        (await client.query('SELECT * FROM private.published_content($1)', [path])).rows;
      const [page] = await read('/pagina-de-ejemplo');
      expect(page).toMatchObject({
        kind: 'page',
        title: 'Página de ejemplo',
        body: 'Texto de ejemplo.',
      });
      expect(Object.keys(page ?? {}).sort()).toEqual([
        'answer',
        'body',
        'byline',
        'claim',
        'cover_image',
        'cover_x',
        'cover_y',
        'description',
        'description_shown',
        'happened_on',
        'is_behind',
        'kind',
        'language',
        'original_path',
        'path',
        'published_at',
        'sources',
        'theme',
        'title',
        'translated_by',
        'written_by',
      ]);
      expect(await read('/articulos/articulo-de-ejemplo')).toEqual([]);
      expect(await read('/no-existe')).toEqual([]);
    });
  });

  it('is told whether a page’s description is under its title, which whoever writes it says', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO app.content_revisions (item_id, title, description, description_shown, body)
         VALUES ($1, 'T', 'De qué va.', false, 'B') RETURNING id`,
        [CONTENT.page],
      );
      await client.query(
        'UPDATE app.content_publications SET published_revision_id = $1 WHERE item_id = $2',
        [rows[0]?.id, CONTENT.page],
      );
      await asSite(client);
      const shown = await client.query(
        'SELECT description, description_shown FROM private.published_content($1)',
        ['/pagina-de-ejemplo'],
      );
      expect(shown.rows).toEqual([{ description: 'De qué va.', description_shown: false }]);
    });
  });

  it('lists what is published of a kind, without bodies, and the redirects', async () => {
    await inRolledBackTransaction(async (client) => {
      await asSite(client);
      const pages = (await client.query("SELECT * FROM private.published_index('page')")).rows;
      expect(pages.map((row: { path: string }) => row.path)).toEqual(['/pagina-de-ejemplo']);
      expect(pages[0]).not.toHaveProperty('body');
      expect((await client.query("SELECT * FROM private.published_index('article')")).rows).toEqual(
        [],
      );
      expect((await client.query('SELECT * FROM private.content_redirects()')).rows).toEqual([
        { from_path: '/pagina-antigua', to_path: '/pagina-de-ejemplo' },
      ]);
    });
  });

  it('lists articles by their day, the latest first, and pages without one by when they were published', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const older = (
        await client.query<{ id: string }>(
          "INSERT INTO app.content_items (kind, path) VALUES ('article', '/articulos/anterior') RETURNING id",
        )
      ).rows[0]?.id;
      const olderRevision = (
        await client.query<{ id: string }>(
          `INSERT INTO app.content_revisions (item_id, title, body, happened_on)
           VALUES ($1, 'Anterior', 'Texto.', current_date - 30) RETURNING id`,
          [older],
        )
      ).rows[0]?.id;
      await as(client, USERS.publisher);
      await client.query(
        `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2), ($3, $4)`,
        [older, olderRevision, CONTENT.article, CONTENT.articleRevision],
      );
      await asSite(client);
      const articles = (
        await client.query<{ path: string }>("SELECT * FROM private.published_index('article')")
      ).rows;
      expect(articles.map((row) => row.path)).toEqual([
        '/articulos/articulo-de-ejemplo',
        '/articulos/anterior',
      ]);
    });
  });

  it('reads nothing else', async () => {
    await inRolledBackTransaction(async (client) => {
      await asSite(client);
      expect(await errorCode(client, 'SELECT * FROM app.content_revisions')).toBe('42501');
      expect(await errorCode(client, 'SELECT * FROM app.redirects')).toBe('42501');
    });
  });
});
