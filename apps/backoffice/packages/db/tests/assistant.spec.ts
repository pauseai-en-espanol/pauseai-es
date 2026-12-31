import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The writing assistant's rules in the database (ADR-0008; migration assistant), each broken by a mutation in
 * scripts/mutations/assistant.json. What it may read and write is the access matrix's (rls/matrix.ts); these are the
 * keys' rules, and what its writes leave behind.
 */

const CHECK = '23514';
const NOT_ALLOWED = '42501';
const HASH = 'a'.repeat(64);

const withSecondFactor = (client: pg.Client, users: readonly string[]) =>
  client.query('UPDATE auth.users SET two_factor_enabled = true WHERE id = ANY($1)', [users]);

const addKey = (
  client: pg.Client,
  user: string,
  {
    hash = HASH,
    days = 90,
    name = 'Portátil',
  }: { hash?: string; days?: number; name?: string } = {},
) =>
  errorCode(
    client,
    `INSERT INTO auth.assistant_keys (user_id, key_hash, name, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(days => $4))`,
    [user, hash, name, days],
  );

const keysOf = async (client: pg.Client, user: string): Promise<number> =>
  Number(
    (
      await client.query<{ n: string }>(
        'SELECT count(*) AS n FROM auth.assistant_keys WHERE user_id = $1',
        [user],
      )
    ).rows[0]?.n,
  );

describe("an assistant's keys (ADR-0008)", () => {
  it('last ninety days at most, named, kept only as a hash, for Better Auth’s role alone', async () => {
    await inRolledBackTransaction(async (client) => {
      await withSecondFactor(client, [USERS.writer]);
      await client.query('SET LOCAL ROLE pauseai_backoffice_auth');
      expect(await addKey(client, USERS.writer, { days: 91 })).toBe(CHECK);
      expect(await addKey(client, USERS.writer, { days: 0 })).toBe(CHECK);
      expect(await addKey(client, USERS.writer, { hash: 'asistente_en-claro' })).toBe(CHECK);
      expect(await addKey(client, USERS.writer, { name: '  ' })).toBe(CHECK);
      expect(await addKey(client, USERS.writer)).toBeNull();
      expect(
        await errorCode(client, 'UPDATE auth.assistant_keys SET last_used_at = now()'),
      ).toBeNull();
      expect(
        await errorCode(
          client,
          `UPDATE auth.assistant_keys SET expires_at = expires_at + interval '1 day'`,
        ),
      ).toBe(NOT_ALLOWED);
      expect(
        await errorCode(client, 'UPDATE auth.assistant_keys SET user_id = $1', [USERS.publisher]),
      ).toBe(NOT_ALLOWED);
      await client.query('RESET ROLE');
      await client.query('SET LOCAL ROLE pauseai_backoffice_app');
      expect(await errorCode(client, 'SELECT 1 FROM auth.assistant_keys')).toBe(NOT_ALLOWED);
    });
  });

  it('are for active staff who write or publish the pages, with their second factor', async () => {
    await inRolledBackTransaction(async (client) => {
      const users = [
        USERS.writer,
        USERS.publisher,
        USERS.adminA,
        USERS.onboarder,
        USERS.noRole,
        USERS.inactive,
      ];
      await withSecondFactor(client, users);
      await client.query('SET LOCAL ROLE pauseai_backoffice_auth');
      const outcomes: (string | null)[] = [];
      for (const [index, user] of users.entries()) {
        outcomes.push(await addKey(client, user, { hash: String(index).repeat(64) }));
      }
      expect(outcomes).toEqual([null, null, NOT_ALLOWED, NOT_ALLOWED, NOT_ALLOWED, NOT_ALLOWED]);
    });
    await inRolledBackTransaction(async (client) => {
      await client.query('UPDATE auth.users SET two_factor_enabled = false WHERE id = $1', [
        USERS.writer,
      ]);
      await client.query('SET LOCAL ROLE pauseai_backoffice_auth');
      expect(await addKey(client, USERS.writer)).toBe(NOT_ALLOWED);
    });
  });

  it('are for nobody deactivated, whatever roles they keep', async () => {
    await inRolledBackTransaction(async (client) => {
      await withSecondFactor(client, [USERS.writer]);
      await client.query('UPDATE app.staff SET active = false WHERE user_id = $1', [USERS.writer]);
      await client.query('SET LOCAL ROLE pauseai_backoffice_auth');
      expect(await addKey(client, USERS.writer)).toBe(NOT_ALLOWED);
    });
  });

  it('go when their person loses both roles, and stay while they hold one', async () => {
    await inRolledBackTransaction(async (client) => {
      await withSecondFactor(client, [USERS.writer]);
      await client.query(`INSERT INTO app.staff_roles (user_id, role) VALUES ($1, 'publicacion')`, [
        USERS.writer,
      ]);
      expect(await addKey(client, USERS.writer)).toBeNull();
      await client.query(`DELETE FROM app.staff_roles WHERE user_id = $1 AND role = 'redaccion'`, [
        USERS.writer,
      ]);
      expect(await keysOf(client, USERS.writer)).toBe(1);
      await client.query(
        `DELETE FROM app.staff_roles WHERE user_id = $1 AND role = 'publicacion'`,
        [USERS.writer],
      );
      expect(await keysOf(client, USERS.writer)).toBe(0);
    });
  });

  it('go when their person is deactivated', async () => {
    await inRolledBackTransaction(async (client) => {
      await withSecondFactor(client, [USERS.writer]);
      expect(await addKey(client, USERS.writer)).toBeNull();
      await actAs(client, 'pauseai_backoffice_app', {
        userId: USERS.adminA,
        aal: 2,
        channel: 'web',
      });
      await client.query('UPDATE app.staff SET active = false WHERE user_id = $1', [USERS.writer]);
      await client.query('RESET ROLE');
      expect(await keysOf(client, USERS.writer)).toBe(0);
    });
  });
});

describe('what an assistant writes (ADR-0008)', () => {
  const asAssistant = (client: pg.Client) =>
    actAs(client, 'pauseai_backoffice_app', {
      userId: USERS.writer,
      aal: 2,
      channel: 'assistant',
    });

  it('says it came from one, on the version and in the log, in its person’s name', async () => {
    await inRolledBackTransaction(async (client) => {
      await asAssistant(client);
      const { rows } = await client.query<{ id: string; created_by: string; channel: string }>(
        `INSERT INTO app.content_revisions (item_id, title, body)
         VALUES ($1, 'Otra versión', 'Otro texto.') RETURNING id, created_by, channel`,
        [CONTENT.page],
      );
      expect(rows).toEqual([{ id: rows[0]?.id, created_by: USERS.writer, channel: 'assistant' }]);
      await client.query('RESET ROLE');
      const logged = await client.query(
        `SELECT actor_id, channel FROM app.audit_log
          WHERE table_name = 'content_revisions' AND row_id = $1`,
        [rows[0]?.id],
      );
      expect(logged.rows).toEqual([{ actor_id: USERS.writer, channel: 'assistant' }]);
    });
  });

  it('says so on a picture it adds, and the caller doesn’t write which way it came', async () => {
    await inRolledBackTransaction(async (client) => {
      const add = (id: string) =>
        client.query<{ created_by: string; channel: string }>(
          `INSERT INTO app.content_images (id, alt, width, height)
           VALUES ($1, 'Una imagen', 800, 600) RETURNING created_by, channel`,
          [id],
        );
      await asAssistant(client);
      expect((await add('0190f8c4-0000-7000-8000-000000000823')).rows).toEqual([
        { created_by: USERS.writer, channel: 'assistant' },
      ]);
      expect(
        await errorCode(
          client,
          `INSERT INTO app.content_images (id, alt, width, height, channel)
           VALUES (uuidv7(), 'Una imagen', 800, 600, 'web')`,
        ),
      ).toBe(NOT_ALLOWED);
      await actAs(client, 'pauseai_backoffice_app', {
        userId: USERS.writer,
        aal: 2,
        channel: 'web',
      });
      expect((await add('0190f8c4-0000-7000-8000-000000000824')).rows).toEqual([
        { created_by: USERS.writer, channel: 'web' },
      ]);
    });
  });

  it.each([
    ['home page', 'site_home'],
    ['menu', 'site_navigation'],
  ])('says so on a version of the %s, which it never publishes', async (_, name) => {
    await inRolledBackTransaction(async (client) => {
      const add = async () =>
        (
          await client.query<{ id: string; created_by: string; channel: string }>(
            `INSERT INTO app.${name}_revisions (document) VALUES ('{}') RETURNING id, created_by, channel`,
          )
        ).rows[0];
      await client.query(`DELETE FROM app.${name}_publication`);
      await asAssistant(client);
      const version = await add();
      expect(version).toMatchObject({ created_by: USERS.writer, channel: 'assistant' });
      expect(
        await errorCode(
          client,
          `INSERT INTO app.${name}_revisions (document, channel) VALUES ('{}', 'web')`,
        ),
      ).toBe(NOT_ALLOWED);
      // Not even through the key of someone who may.
      await actAs(client, 'pauseai_backoffice_app', {
        userId: USERS.publisher,
        aal: 2,
        channel: 'assistant',
      });
      expect(
        await errorCode(client, `INSERT INTO app.${name}_publication (revision_id) VALUES ($1)`, [
          version?.id,
        ]),
      ).toBe(NOT_ALLOWED);
      await actAs(client, 'pauseai_backoffice_app', {
        userId: USERS.writer,
        aal: 2,
        channel: 'web',
      });
      expect(await add()).toMatchObject({ created_by: USERS.writer, channel: 'web' });
    });
  });

  it('knows neither the home page’s feeds nor the notices', async () => {
    await inRolledBackTransaction(async (client) => {
      await asAssistant(client);
      for (const table of ['site_feeds', 'site_feed_items', 'site_notices']) {
        expect((await client.query(`SELECT 1 FROM app.${table}`)).rowCount, table).toBe(0);
      }
    });
  });

  it('may be a new page or a new doubt, and no article', async () => {
    await inRolledBackTransaction(async (client) => {
      await asAssistant(client);
      const add = (kind: string) =>
        errorCode(client, 'INSERT INTO app.content_items (kind, path) VALUES ($1, $2)', [
          kind,
          `/de-su-asistente/${kind}`,
        ]);
      expect(await add('page')).toBeNull();
      expect(await add('doubt')).toBeNull();
      expect(await add('article')).toBe(NOT_ALLOWED);
      const { rows } = await client.query(
        `SELECT DISTINCT kind::text FROM app.content_items ORDER BY kind`,
      );
      expect(rows).toEqual([{ kind: 'doubt' }, { kind: 'page' }]);
    });
  });

  it('never says otherwise: the caller doesn’t write the channel', async () => {
    await inRolledBackTransaction(async (client) => {
      await asAssistant(client);
      expect(
        await errorCode(
          client,
          `INSERT INTO app.content_revisions (item_id, title, body, channel)
           VALUES ($1, 'Otra versión', 'Otro texto.', 'web')`,
          [CONTENT.page],
        ),
      ).toBe(NOT_ALLOWED);
    });
  });

  it('is told an address redirects, as whoever writes through the staff app', async () => {
    await inRolledBackTransaction(async (client) => {
      const { rows } = await client.query<{ from_path: string }>(
        'SELECT from_path FROM app.redirects WHERE id = $1',
        [CONTENT.redirect],
      );
      await asAssistant(client);
      expect(
        await errorCode(client, `INSERT INTO app.content_items (kind, path) VALUES ('page', $1)`, [
          rows[0]?.from_path,
        ]),
      ).toBe(CHECK);
    });
  });

  it('reads and writes nothing once its person is deactivated, whatever key they had', async () => {
    await inRolledBackTransaction(async (client) => {
      const pages = 'SELECT 1 FROM app.content_items';
      await asAssistant(client);
      expect((await client.query(pages)).rowCount).toBeGreaterThan(0);
      await client.query('RESET ROLE');
      await client.query('UPDATE app.staff SET active = false WHERE user_id = $1', [USERS.writer]);
      await asAssistant(client);
      expect((await client.query(pages)).rowCount).toBe(0);
      expect(
        await errorCode(client, `INSERT INTO app.content_items (kind, path) VALUES ('page', $1)`, [
          '/de-quien-ya-no-esta',
        ]),
      ).toBe(NOT_ALLOWED);
    });
  });

  it('sees nobody: not the team, whose names the staff app shows beside each version', async () => {
    await inRolledBackTransaction(async (client) => {
      await asAssistant(client);
      const seen = await client.query('SELECT 1 FROM app.staff');
      expect(seen.rows).toEqual([]);
    });
  });
});
