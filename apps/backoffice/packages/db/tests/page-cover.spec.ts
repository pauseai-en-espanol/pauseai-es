import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * A page's cover (content spec §3; migration page_cover), each rule broken by a mutation in
 * scripts/mutations/page-cover.json. A picture's own rules are content-images.spec.ts's.
 */

const CHECK = '23514';
const GONE = '0190f8c4-0000-7000-8000-0000000008ff';

type Cover = readonly [image: string | null, x: number | null, y: number | null];
const NONE: Cover = [null, null, null];
const COVER: Cover = [CONTENT.image, 50, 20];

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const SAVE = `INSERT INTO app.content_revisions (item_id, title, body, cover_image, cover_x, cover_y)
              VALUES ($1, 'Página', 'Texto.', $2, $3, $4) RETURNING id`;
const save = async (client: pg.Client, cover: Cover) =>
  (await client.query<{ id: string }>(SAVE, [CONTENT.page, ...cover])).rows[0]?.id;
const show = (client: pg.Client, revision: string | null | undefined) =>
  client.query(
    'UPDATE app.content_publications SET published_revision_id = $2 WHERE item_id = $1',
    [CONTENT.page, revision],
  );
const remove = (client: pg.Client) =>
  errorCode(client, 'DELETE FROM app.content_images WHERE id = $1', [CONTENT.image]);

describe('a page’s cover (content spec §3)', () => {
  it('is a picture and the point of it that stays in sight, or nothing', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const put = (...cover: Cover) => errorCode(client, SAVE, [CONTENT.page, ...cover]);
      expect(await put(...NONE)).toBeNull();
      expect(await put(...COVER)).toBeNull();
      expect(await put(CONTENT.image, 0, 100)).toBeNull();
      const refused: readonly Cover[] = [
        [CONTENT.image, null, null],
        [CONTENT.image, 50, null],
        [null, 50, 50],
        [CONTENT.image, -1, 50],
        [CONTENT.image, 101, 50],
        [CONTENT.image, 50, -1],
        [CONTENT.image, 50, 101],
      ];
      for (const cover of refused) {
        expect(await put(...cover), cover.join(' ')).toBe(CHECK);
      }
    });
  });

  it('is no doubt’s, which nothing leads to with a card', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const put = (...cover: Cover) =>
        errorCode(
          client,
          `INSERT INTO app.content_revisions (item_id, title, body, theme, answer, cover_image, cover_x, cover_y)
           SELECT id, '¿Una duda?', '', 'Tema', 'Respuesta.', $1, $2, $3 FROM made`.replace(
            'INSERT',
            `WITH made AS (INSERT INTO app.content_items (kind, path) VALUES ('doubt', '/una-duda') RETURNING id) INSERT`,
          ),
          [...cover],
        );
      expect(await put(...COVER)).toBe(CHECK);
      expect(await put(...NONE)).toBeNull();
    });
  });

  it('is one there is, in what is saved and in what is shown', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(await errorCode(client, SAVE, [CONTENT.page, GONE, 50, 50])).toBe(CHECK);
      // Saved when it was there, and deleted since.
      const old = await save(client, COVER);
      await save(client, NONE);
      expect(await remove(client)).toBeNull();
      await client.query('DELETE FROM app.content_images WHERE id = $1', [CONTENT.image]);
      expect(
        await errorCode(
          client,
          'UPDATE app.content_publications SET published_revision_id = $2 WHERE item_id = $1',
          [CONTENT.page, old],
        ),
      ).toBe(CHECK);
    });
  });

  it('is not deleted while the page’s latest version has it, or what the site shows of it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const covered = await save(client, COVER);
      expect(await remove(client)).toBe(CHECK);
      const without = await save(client, NONE);
      await show(client, covered);
      expect(await remove(client)).toBe(CHECK);
      await show(client, without);
      expect(await remove(client)).toBeNull();
    });
  });

  it('is the site’s once the page is shown with it: on its own, in the index, and its picture', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const covered = await save(client, COVER);
      const read = async () => {
        await actAs(client, 'pauseai_backoffice_public');
        const cover = 'cover_image, cover_x, cover_y';
        const [page, index, picture] = [
          await client.query(`SELECT ${cover} FROM private.published_content($1)`, [
            '/pagina-de-ejemplo',
          ]),
          await client.query(`SELECT ${cover} FROM private.published_index('page')`),
          await client.query('SELECT id FROM private.published_images($1)', [[CONTENT.image]]),
        ];
        await as(client, USERS.publisher);
        return { page: page.rows, index: index.rows, pictures: picture.rows };
      };
      const none = [{ cover_image: null, cover_x: null, cover_y: null }];
      expect(await read()).toEqual({ page: none, index: none, pictures: [] });
      await show(client, covered);
      const shown = [{ cover_image: CONTENT.image, cover_x: 50, cover_y: 20 }];
      expect(await read()).toEqual({
        page: shown,
        index: shown,
        pictures: [{ id: CONTENT.image }],
      });
    });
  });
});
