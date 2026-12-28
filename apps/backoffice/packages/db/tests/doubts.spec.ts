import type pg from 'pg';

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The doubts the site answers (content spec §3d; migrations doubts and doubts_address), each rule broken by a mutation
 * in scripts/mutations/doubts.json. Who may do what is the access matrix's. The fixtures: a doubt the site shows, with
 * a later draft of it that says more.
 */

const CHECK = '23514';
const FORBIDDEN = '42501';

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

  it('are under a theme that can be listed with others, and are of a bounded size', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      for (const theme of ['E', 'Europa', 'Reglas y empresas', 'á'.repeat(60)]) {
        expect(await save(client, CONTENT.doubt, { theme }), theme).toBeNull();
      }
      for (const theme of ['', ' Europa', 'Europa ', 'Uno, dos', 'Un "tema"', 'a'.repeat(61)]) {
        expect(await save(client, CONTENT.doubt, { theme }), theme).toBe(CHECK);
      }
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
          body: '',
          happened_on: null,
          byline: null,
          published_at: expect.any(Date),
          theme: 'Tema de ejemplo',
          claim: 'Es una duda.',
          answer: 'Respuesta de ejemplo.',
          sources: 'Fuente de ejemplo.',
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
