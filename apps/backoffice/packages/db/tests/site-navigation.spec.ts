import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * What surrounds the site's pages (content spec §3b; migration site_navigation_and_notices), each rule broken by a
 * mutation in scripts/mutations/site-navigation.json. Who may do what is the access matrix's. The fixtures: a menu
 * shown, leading to a published page and to an article never shown, with a later draft; a notice for now and another
 * for tomorrow.
 */

const CHECK = '23514';
const UNIQUE = '23505';
const FORBIDDEN = '42501';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');

const notice = async (client: pg.Client) => {
  await asSite(client);
  return (
    await client.query<{ id: string; text: string; path: string | null; url: string | null }>(
      'SELECT * FROM private.current_notice()',
    )
  ).rows;
};

describe('the menu, the footer and the channels (content spec §3b)', () => {
  it('are stamped with who saved them, and are one document of a bounded size', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const { rows } = await client.query<{ created_by: string }>(
        `INSERT INTO app.site_navigation_revisions (document) VALUES ('{}') RETURNING created_by`,
      );
      expect(rows[0]?.created_by).toBe(USERS.writer);
      const save = (document: string) =>
        errorCode(client, 'INSERT INTO app.site_navigation_revisions (document) VALUES ($1)', [
          document,
        ]);
      expect(await save('[]')).toBe(CHECK);
      expect(await save(JSON.stringify({ menu: 'x'.repeat(50_001) }))).toBe(CHECK);
    });
  });

  it('show one version at a time', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(
        await errorCode(
          client,
          'INSERT INTO app.site_navigation_publication (revision_id) VALUES ($1)',
          [CONTENT.navigationDraft],
        ),
      ).toBe(UNIQUE);
    });
  });

  it('are first published by Publicación alone, as every time after', async () => {
    await inRolledBackTransaction(async (client) => {
      // As the superuser the transaction starts as: the site before anything was published.
      await client.query('DELETE FROM app.site_navigation_publication');
      const publish = () =>
        errorCode(client, 'INSERT INTO app.site_navigation_publication (revision_id) VALUES ($1)', [
          CONTENT.navigation,
        ]);
      for (const user of [USERS.writer, USERS.adminA]) {
        await as(client, user);
        expect(await publish(), user).toBe(FORBIDDEN);
      }
      await as(client, USERS.publisher);
      expect(await publish()).toBeNull();
    });
  });

  it('can’t be changed by an admin with a statement that names no row (PLAN R105)', async () => {
    for (const statement of [
      `UPDATE app.site_navigation_publication SET revision_id = '${CONTENT.navigationDraft}'`,
      'UPDATE app.site_notices SET ends_at = now()',
    ]) {
      await inRolledBackTransaction(async (client) => {
        await as(client, USERS.adminA);
        expect((await client.query(statement)).rowCount, statement).toBe(0);
      });
    }
  });

  it('reach the site as published, with the addresses of the pages it shows and no other', async () => {
    await inRolledBackTransaction(async (client) => {
      await asSite(client);
      const read = async () =>
        (
          await client.query<{ document: { menu: unknown[] }; pages: Record<string, string> }>(
            'SELECT * FROM private.published_navigation()',
          )
        ).rows;
      const [shown] = await read();
      expect(Object.keys(shown ?? {})).toEqual(['document', 'pages']);
      expect(shown?.document.menu).toHaveLength(2);
      expect(shown?.pages).toEqual({ [CONTENT.page]: '/pagina-de-ejemplo' });

      await as(client, USERS.publisher);
      await client.query("UPDATE app.content_items SET path = '/movida' WHERE id = $1", [
        CONTENT.page,
      ]);
      await asSite(client);
      expect((await read())[0]?.pages).toEqual({ [CONTENT.page]: '/movida' });

      await as(client, USERS.publisher);
      await client.query('UPDATE app.content_publications SET published_revision_id = NULL');
      await asSite(client);
      expect((await read())[0]?.pages).toEqual({});
      expect(await errorCode(client, 'SELECT * FROM app.site_navigation_revisions')).toBe(
        FORBIDDEN,
      );
      expect(await errorCode(client, 'SELECT * FROM app.site_notices')).toBe(FORBIDDEN);
    });
  });
});

describe('a notice (content spec §3b)', () => {
  const add = (client: pg.Client, columns: string, values: string) =>
    errorCode(client, `INSERT INTO app.site_notices (${columns}) VALUES (${values})`);

  it('is a short line that leads to a page, to another site over https, or nowhere', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const page = `'${CONTENT.page}'`;
      expect(await add(client, 'text, starts_at', `'Aviso', now()`)).toBeNull();
      expect(
        await add(client, 'text, starts_at, url', `'Aviso', now(), 'https://example.org/a'`),
      ).toBeNull();
      expect(await add(client, 'text, starts_at', `' ', now()`)).toBe(CHECK);
      expect(await add(client, 'text, starts_at', `'${'x'.repeat(161)}', now()`)).toBe(CHECK);
      for (const url of ['http://example.org', 'javascript:alert(1)', 'https://a b']) {
        expect(await add(client, 'text, starts_at, url', `'Aviso', now(), '${url}'`), url).toBe(
          CHECK,
        );
      }
      expect(
        await add(
          client,
          'text, starts_at, page_id, url',
          `'Aviso', now(), ${page}, 'https://example.org'`,
        ),
      ).toBe(CHECK);
      expect(
        await add(client, 'text, starts_at, ends_at', `'Aviso', now(), now() - interval '1 hour'`),
      ).toBe(CHECK);
    });
  });

  it('is on the site from its start to its end, and never before', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await notice(client)).toEqual([
        { id: CONTENT.notice, text: 'Aviso de ejemplo', path: '/pagina-de-ejemplo', url: null },
      ]);
      await as(client, USERS.publisher);
      await client.query('UPDATE app.site_notices SET ends_at = now() WHERE id = $1', [
        CONTENT.notice,
      ]);
      expect(await notice(client)).toEqual([]);
    });
  });

  it('is the last to start when there are several', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query(
        `INSERT INTO app.site_notices (text, starts_at) VALUES ('Más reciente', now() - interval '1 hour')`,
      );
      expect((await notice(client)).map(({ text }) => text)).toEqual(['Más reciente']);
    });
  });

  it('keeps its line and loses its link while the site doesn’t show its page', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query('UPDATE app.content_publications SET published_revision_id = NULL');
      expect(await notice(client)).toMatchObject([{ text: 'Aviso de ejemplo', path: null }]);
    });
  });
});
