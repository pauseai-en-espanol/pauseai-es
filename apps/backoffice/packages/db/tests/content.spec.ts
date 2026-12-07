import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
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

  it("refuses an article's day in the future, and takes today's", async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const save = (day: string) =>
        errorCode(
          client,
          `INSERT INTO app.content_revisions (item_id, title, body, happened_on)
           VALUES ($1, 'Artículo', 'Texto.', ${day})`,
          [CONTENT.article],
        );
      expect(await save('current_date + 1')).toBe(CHECK);
      expect(await save('current_date')).toBeNull();
    });
  });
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
