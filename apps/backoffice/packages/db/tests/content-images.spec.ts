import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The pictures the site's pages show (content spec §3; migration content_images), each rule broken by a mutation in
 * scripts/mutations/content-images.json. Who may do what is the access matrix's. The fixture: a picture nothing has.
 */

const CHECK = '23514';
const NAMED = `imagen:${CONTENT.image}`;
const GONE = 'imagen:0190f8c4-0000-7000-8000-0000000008ff';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });

/** A page's next version, saved as whoever is acting. */
const save = async (client: pg.Client, body: string, item: string = CONTENT.page) =>
  (
    await client.query<{ id: string }>(
      `INSERT INTO app.content_revisions (item_id, title, body) VALUES ($1, 'Página', $2) RETURNING id`,
      [item, body],
    )
  ).rows[0]?.id;
const show = (
  client: pg.Client,
  revision: string | null | undefined,
  item: string = CONTENT.page,
) =>
  client.query(
    `INSERT INTO app.content_publications (item_id, published_revision_id) VALUES ($1, $2)
     ON CONFLICT (item_id) DO UPDATE SET published_revision_id = excluded.published_revision_id`,
    [item, revision],
  );
const saveHome = async (client: pg.Client, picture: string) =>
  (
    await client.query<{ id: string }>(
      'INSERT INTO app.site_home_revisions (document) VALUES ($1) RETURNING id',
      [{ blocks: [{ type: 'quotes', quotes: [{ image: picture }] }] }],
    )
  ).rows[0]?.id;

const remove = (client: pg.Client) =>
  errorCode(client, 'DELETE FROM app.content_images WHERE id = $1', [CONTENT.image]);
const published = async (client: pg.Client) => {
  await actAs(client, 'pauseai_backoffice_public');
  const { rows } = await client.query('SELECT * FROM private.published_images($1)', [
    [CONTENT.image],
  ]);
  return rows;
};

describe('a picture (content spec §3)', () => {
  it('is stamped with who uploaded it and who last changed what is said of it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const { rows: made } = await client.query<{ created_by: string }>(
        `INSERT INTO app.content_images (id, alt, width, height)
         VALUES ('0190f8c4-0000-7000-8000-000000000822', '', 800, 600) RETURNING created_by`,
      );
      expect(made[0]?.created_by).toBe(USERS.writer);
      const { rows: changed } = await client.query<{ created_by: string; updated_by: string }>(
        `UPDATE app.content_images SET alt = 'Otra' WHERE id = $1 RETURNING created_by, updated_by`,
        [CONTENT.image],
      );
      expect(changed[0]?.updated_by).toBe(USERS.writer);
      expect(changed[0]?.created_by).not.toBe(USERS.writer);
    });
  });

  it('is of a size the API draws, and what is said of it is a line', async () => {
    await inRolledBackTransaction(async (client) => {
      const add = (alt: string, width: number, height: number) =>
        errorCode(
          client,
          `INSERT INTO app.content_images (id, alt, width, height) VALUES (uuidv7(), $1, $2, $3)`,
          [alt, width, height],
        );
      expect(await add(' con espacios ', 800, 600)).toBe(CHECK);
      expect(await add('x'.repeat(301), 800, 600)).toBe(CHECK);
      expect(await add('Una', 2401, 600)).toBe(CHECK);
      expect(await add('Una', 800, 3601)).toBe(CHECK);
      expect(await add('Una', 0, 600)).toBe(CHECK);
    });
  });

  it('says whose it is on a line, and where to find them only if it does', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const say = (credit: string | null, url: string | null) =>
        errorCode(
          client,
          'UPDATE app.content_images SET credit = $2, credit_url = $3 WHERE id = $1',
          [CONTENT.image, credit, url],
        );
      const url = 'https://ejemplo.test/persona';
      expect(await say('Foto: Persona de ejemplo', url)).toBeNull();
      expect(await say('Foto: Persona de ejemplo', null)).toBeNull();
      expect(await say(null, null)).toBeNull();
      for (const [credit, address] of [
        [null, url],
        ['', null],
        [' Foto', null],
        ['x'.repeat(201), null],
        ['Foto', 'http://ejemplo.test'],
        ['Foto', 'javascript:alert(1)'],
        ['Foto', `${url}/${'a'.repeat(500)}`],
      ] as const) {
        expect(await say(credit, address), `${credit} ${address}`).toBe(CHECK);
      }
    });
  });

  it('is deleted when nothing has it, and not while a page’s latest version does', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const used = await save(client, `![Una](${NAMED})`);
      expect(used).toBeDefined();
      expect(await remove(client)).toBe(CHECK);
      // Taken out of the page since: the version before stays as it was.
      await save(client, 'Sin imagen.');
      expect(await remove(client)).toBeNull();
    });
  });

  it('is not deleted while the site shows it, or will', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const shown = await save(client, `![Una](${NAMED})`);
      await save(client, 'Sin imagen.');
      await show(client, shown);
      expect(await remove(client)).toBe(CHECK);
      await show(client, null);
      await client.query(
        `UPDATE app.content_publications SET scheduled_revision_id = $2, publish_at = now() + interval '1 day'
          WHERE item_id = $1`,
        [CONTENT.page, shown],
      );
      expect(await remove(client)).toBe(CHECK);
    });
  });

  it('is not deleted while the home page has it, written or shown', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const home = await saveHome(client, NAMED);
      expect(await remove(client)).toBe(CHECK);
      await client.query('UPDATE app.site_home_publication SET revision_id = $1', [home]);
      await client.query(`INSERT INTO app.site_home_revisions (document) VALUES ('{}')`);
      expect(await remove(client)).toBe(CHECK);
    });
  });

  it('is one there is, in what is saved and in what is shown', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const refused = async (sql: string, values: unknown[]) => {
        await client.query('SAVEPOINT before');
        const problem = await client.query(sql, values).then(
          () => undefined,
          (error: unknown) => (error as { hint?: string }).hint,
        );
        await client.query('ROLLBACK TO SAVEPOINT before');
        return problem;
      };
      expect(
        await refused(
          `INSERT INTO app.content_revisions (item_id, title, body) VALUES ($1, 'Página', $2)`,
          [CONTENT.page, `![Una](${NAMED}) y ![otra](${GONE})`],
        ),
      ).toBe('imageGone');
      expect(
        await refused('INSERT INTO app.site_home_revisions (document) VALUES ($1)', [
          { blocks: [{ image: GONE }] },
        ]),
      ).toBe('imageGone');

      // Written when it was there, and deleted since.
      const page = await save(client, `![Una](${NAMED})`);
      const home = await saveHome(client, NAMED);
      await save(client, 'Sin imagen.');
      await client.query(`INSERT INTO app.site_home_revisions (document) VALUES ('{}')`);
      await client.query('DELETE FROM app.content_images WHERE id = $1', [CONTENT.image]);
      expect(
        await refused(
          'UPDATE app.content_publications SET published_revision_id = $2 WHERE item_id = $1',
          [CONTENT.page, page],
        ),
      ).toBe('imageGone');
      expect(
        await refused(
          `UPDATE app.content_publications SET scheduled_revision_id = $2, publish_at = now() + interval '1 day'
            WHERE item_id = $1`,
          [CONTENT.page, page],
        ),
      ).toBe('imageGone');
      expect(await refused('UPDATE app.site_home_publication SET revision_id = $1', [home])).toBe(
        'imageGone',
      );
    });
  });

  it('is the site’s only once something it shows has it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const said = { credit: 'Foto: Persona de ejemplo', credit_url: 'https://ejemplo.test/a' };
      await client.query(
        'UPDATE app.content_images SET credit = $2, credit_url = $3 WHERE id = $1',
        [CONTENT.image, said.credit, said.credit_url],
      );
      const page = await save(client, `![Una](${NAMED})`);
      const home = await saveHome(client, NAMED);
      expect(await published(client)).toEqual([]);

      const picture = [
        { id: CONTENT.image, alt: 'Imagen de ejemplo', width: 1600, height: 900, ...said },
      ];
      await as(client, USERS.publisher);
      await show(client, page);
      expect(await published(client)).toEqual(picture);
      await as(client, USERS.publisher);
      await show(client, null);
      expect(await published(client)).toEqual([]);
      await as(client, USERS.publisher);
      await client.query('UPDATE app.site_home_publication SET revision_id = $1', [home]);
      expect(await published(client)).toEqual(picture);
    });
  });
});
