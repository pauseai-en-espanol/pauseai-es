import type pg from 'pg';

import { feedsOf, homeProblems, type SiteHome } from '@backoffice/domain/home';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, USERS } from './fixtures.js';

/**
 * The site's home page and the feeds it shows (content spec §3c; migrations site_feeds, site_home and
 * home_first_version), each rule broken by a mutation in scripts/mutations/site-home.json. Who may do what is the
 * access matrix's. The fixtures: a home page shown, with a block of a feed's news, and a later draft; the feed, with a
 * post with a picture and another hidden.
 */

const CHECK = '23514';
const UNIQUE = '23505';
const FORBIDDEN = '42501';
const INVALID = '22023';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
const asSite = (client: pg.Client) => actAs(client, 'pauseai_backoffice_public');
/** As the job, and as the API once it has checked who asks: the app role, without an actor. */
const asReader = (client: pg.Client) => actAs(client, 'pauseai_backoffice_app');

interface Feed {
  id: string;
  kind: string;
  name: string;
  url: string;
  items: { id: string; title: string; image: string | null }[];
}
const home = async (client: pg.Client) => {
  await asSite(client);
  const { rows } = await client.query<{
    document: SiteHome;
    pages: Record<string, string>;
    feeds: Feed[];
  }>('SELECT * FROM private.published_home()');
  return rows[0];
};
const shownTitles = async (client: pg.Client) =>
  (await home(client))?.feeds.flatMap(({ items }) => items.map(({ title }) => title));

describe('the home page (content spec §3c)', () => {
  it('is stamped with who saved it, and is one document of a bounded size', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.writer);
      const { rows } = await client.query<{ created_by: string }>(
        `INSERT INTO app.site_home_revisions (document) VALUES ('{}') RETURNING created_by`,
      );
      expect(rows[0]?.created_by).toBe(USERS.writer);
      const save = (document: string) =>
        errorCode(client, 'INSERT INTO app.site_home_revisions (document) VALUES ($1)', [document]);
      expect(await save('[]')).toBe(CHECK);
      expect(await save(JSON.stringify({ blocks: 'x'.repeat(200_001) }))).toBe(CHECK);
    });
  });

  it('shows one version at a time, first published by Publicación alone, as every time after', async () => {
    await inRolledBackTransaction(async (client) => {
      const publish = () =>
        errorCode(client, 'INSERT INTO app.site_home_publication (revision_id) VALUES ($1)', [
          CONTENT.homeDraft,
        ]);
      await as(client, USERS.publisher);
      expect(await publish()).toBe(UNIQUE);
      // As the superuser the transaction starts as: the site before anything was published.
      await client.query('RESET ROLE');
      await client.query('DELETE FROM app.site_home_publication');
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
      `UPDATE app.site_home_publication SET revision_id = '${CONTENT.homeDraft}'`,
      'UPDATE app.site_feeds SET removed = true',
      'DELETE FROM app.site_feed_hidden_items',
    ]) {
      await inRolledBackTransaction(async (client) => {
        await as(client, USERS.adminA);
        expect((await client.query(statement)).rowCount, statement).toBe(0);
      });
    }
  });

  it('reaches the site as published, with the pages it shows and what its feeds have to show', async () => {
    await inRolledBackTransaction(async (client) => {
      const shown = await home(client);
      expect(Object.keys(shown ?? {})).toEqual(['document', 'pages', 'feeds']);
      expect(shown?.document.blocks[0]).toMatchObject({ title: 'Portada de ejemplo' });
      expect(shown?.pages).toEqual({
        [CONTENT.page]: '/pagina-de-ejemplo',
        [CONTENT.question]: '/pagina-de-ejemplo/una-pregunta',
      });
      expect(shown?.feeds).toEqual([
        {
          id: CONTENT.feed,
          kind: 'rss',
          name: 'Fuente de ejemplo',
          url: 'https://blog.ejemplo.test',
          items: [
            {
              id: CONTENT.feedItem,
              title: 'Entrada de ejemplo',
              url: 'https://blog.ejemplo.test/entrada',
              summary: null,
              at: expect.stringMatching(/^\d{4}-\d\d-\d\dT/u),
              endsAt: null,
              place: null,
              image: expect.stringMatching(/^[\da-f]{16}$/u),
            },
          ],
        },
      ]);
      for (const table of [
        'site_home_revisions',
        'site_home_publication',
        'site_feeds',
        'site_feed_items',
        'site_feed_hidden_items',
        'site_feed_reads',
      ]) {
        expect(await errorCode(client, `SELECT * FROM app.${table}`), table).toBe(FORBIDDEN);
      }
    });
  });

  it('gives the site no address of a page that was withdrawn', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      await client.query(
        'UPDATE app.content_publications SET published_revision_id = NULL WHERE item_id = $1',
        [CONTENT.page],
      );
      expect((await home(client))?.pages).toEqual({
        [CONTENT.question]: '/pagina-de-ejemplo/una-pregunta',
      });
    });
  });

  it('gives the site no feed its blocks don’t name, a hidden block’s neither', async () => {
    await inRolledBackTransaction(async (client) => {
      const publish = async (blocks: object[]) => {
        await as(client, USERS.publisher);
        await client.query(
          `WITH saved AS (INSERT INTO app.site_home_revisions (document) VALUES ($1) RETURNING id)
           SELECT id FROM saved`,
          [JSON.stringify({ blocks })],
        );
        await client.query(
          'UPDATE app.site_home_publication SET revision_id = (SELECT id FROM app.site_home_revisions ORDER BY id DESC LIMIT 1)',
        );
        return (await home(client))?.feeds.map(({ id }) => id);
      };
      const feeds = [CONTENT.feed];
      expect(await publish([{ type: 'news', feeds }])).toEqual(feeds);
      expect(await publish([{ type: 'news', feeds, hidden: false }])).toEqual(feeds);
      expect(await publish([{ type: 'news', feeds, hidden: true }])).toEqual([]);
      expect(await publish([{ type: 'hero' }])).toEqual([]);
    });
  });
});

describe('a feed (content spec §3c)', () => {
  const add = (client: pg.Client, over: Record<string, string> = {}) => {
    const { kind, name, url, source } = {
      kind: 'rss',
      name: 'Otra',
      url: 'https://otra.ejemplo.test',
      source: 'https://otra.ejemplo.test/feed',
      ...over,
    };
    return errorCode(
      client,
      'INSERT INTO app.site_feeds (kind, name, url, source_url) VALUES ($1, $2, $3, $4)',
      [kind, name, url, source],
    );
  };

  it('has a short name and addresses over https, and is there once', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      expect(await add(client)).toBeNull();
      expect(await add(client)).toBe(UNIQUE);
      expect(await add(client, { name: ' ' })).toBe(CHECK);
      expect(await add(client, { name: 'x'.repeat(41) })).toBe(CHECK);
      expect(await add(client, { url: 'http://otra.ejemplo.test' })).toBe(CHECK);
      expect(await add(client, { source: 'file:///etc/passwd' })).toBe(CHECK);
    });
  });

  it('keeps what is read of it: only its name changes, and whether it’s there', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const change = (set: string) => errorCode(client, `UPDATE app.site_feeds SET ${set}`);
      expect(await change(`source_url = 'https://otra.ejemplo.test/feed'`)).toBe(FORBIDDEN);
      expect(await change(`kind = 'luma'`)).toBe(FORBIDDEN);
      expect(await change(`name = 'Otro nombre'`)).toBeNull();
      const { rows } = await client.query<{ updated_by: string }>(
        'SELECT updated_by FROM app.site_feeds WHERE id = $1',
        [CONTENT.feed],
      );
      expect(rows[0]?.updated_by).toBe(USERS.publisher);
    });
  });

  it('leaves the site when it’s removed, and comes back with what it had', async () => {
    await inRolledBackTransaction(async (client) => {
      const remove = async (isRemoved: boolean) => {
        await as(client, USERS.publisher);
        await client.query('UPDATE app.site_feeds SET removed = $1 WHERE id = $2', [
          isRemoved,
          CONTENT.feed,
        ]);
      };
      await remove(true);
      expect((await home(client))?.feeds).toEqual([]);
      await remove(false);
      expect(await shownTitles(client)).toEqual(['Entrada de ejemplo']);
    });
  });

  it('shows a hidden thing again when it’s asked to, and says who hid it', async () => {
    await inRolledBackTransaction(async (client) => {
      await as(client, USERS.publisher);
      const { rows } = await client.query<{ hidden_by: string }>(
        `INSERT INTO app.site_feed_hidden_items (feed_id, key) VALUES ($1, 'entrada') RETURNING hidden_by`,
        [CONTENT.feed],
      );
      expect(rows[0]?.hidden_by).toBe(USERS.publisher);
      expect(await shownTitles(client)).toEqual([]);
      await as(client, USERS.publisher);
      await client.query('DELETE FROM app.site_feed_hidden_items');
      expect(await shownTitles(client)).toEqual(['Entrada de ejemplo', 'Entrada oculta']);
    });
  });
});

describe('a feed’s picture (content spec §3c)', () => {
  it('reaches the site by its version, and not once it’s hidden or its feed removed', async () => {
    await inRolledBackTransaction(async (client) => {
      const version = (await home(client))?.feeds[0]?.items[0]?.image;
      const image = async (item: string, of: string | null | undefined) => {
        await asSite(client);
        const { rows } = await client.query<{ image: Buffer | null }>(
          'SELECT private.feed_image($1, $2) AS image',
          [item, of],
        );
        return rows[0]?.image?.toString('hex') ?? null;
      };
      expect(await image(CONTENT.feedItem, version)).toBe('0102');
      expect(await image(CONTENT.feedItem, '0000000000000000')).toBeNull();
      expect(await image(CONTENT.feedItemHidden, null)).toBeNull();
      await as(client, USERS.publisher);
      await client.query('SAVEPOINT before');
      await client.query(
        `INSERT INTO app.site_feed_hidden_items (feed_id, key) VALUES ($1, 'entrada')`,
        [CONTENT.feed],
      );
      expect(await image(CONTENT.feedItem, version)).toBeNull();
      await client.query('ROLLBACK TO SAVEPOINT before');
      await as(client, USERS.publisher);
      await client.query('UPDATE app.site_feeds SET removed = true');
      expect(await image(CONTENT.feedItem, version)).toBeNull();
    });
  });
});

describe('reading a feed (content spec §3c, ADR-0002 §7)', () => {
  const post = (key: string, over: object = {}) => ({
    key,
    title: `Entrada ${key}`,
    url: `https://blog.ejemplo.test/${key}`,
    summary: null,
    at: '2026-12-01T10:00:00Z',
    endsAt: null,
    place: null,
    imageUrl: null,
    ...over,
  });
  const record = async (client: pg.Client, problem: string | null, found: object[] | null) => {
    await asReader(client);
    const { rows } = await client.query<{ changed: boolean }>(
      'SELECT private.record_feed_read($1, $2, $3) AS changed',
      [CONTENT.feed, problem, found === null ? null : JSON.stringify(found)],
    );
    return rows[0]?.changed;
  };
  const stored = async (client: pg.Client) => {
    await as(client, USERS.writer);
    const { rows } = await client.query<{
      id: string;
      key: string;
      title: string;
      image: string | null;
    }>(
      `SELECT id, key, title, encode(image, 'hex') AS image FROM app.site_feed_items WHERE feed_id = $1 ORDER BY key`,
      [CONTENT.feed],
    );
    return rows;
  };
  const lastRead = async (client: pg.Client) => {
    await as(client, USERS.writer);
    const { rows } = await client.query<{ problem: string | null; succeeded: boolean }>(
      `SELECT problem, succeeded_at = now() AS succeeded FROM app.site_feed_reads WHERE feed_id = $1`,
      [CONTENT.feed],
    );
    return rows[0];
  };
  const PHOTO = 'https://blog.ejemplo.test/foto.jpg';

  it('is told what there is to read and the pictures it has, and nothing of a feed removed', async () => {
    await inRolledBackTransaction(async (client) => {
      const toRead = async (only: string | null = null) => {
        await asReader(client);
        return (
          await client.query<{ id: string; source_url: string; images: object }>(
            'SELECT * FROM private.feeds_to_read($1)',
            [only],
          )
        ).rows;
      };
      // The first version's four, and the fixtures' one.
      expect(await toRead()).toHaveLength(5);
      const one = {
        id: CONTENT.feed,
        kind: 'rss',
        source_url: 'https://blog.ejemplo.test/feed',
        images: { entrada: PHOTO },
      };
      expect(await toRead(CONTENT.feed)).toEqual([one]);
      await as(client, USERS.publisher);
      await client.query('UPDATE app.site_feeds SET removed = true WHERE id = $1', [CONTENT.feed]);
      expect(await toRead(CONTENT.feed)).toEqual([]);
      expect(await toRead()).toHaveLength(4);
      expect(await record(client, null, [post('nueva')])).toBe(false);
      expect((await stored(client)).map(({ key }) => key)).toEqual(['entrada', 'entrada-oculta']);
    });
  });

  it('leaves what the feed has now, each thing the same one as before', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(
        await record(client, null, [
          post('entrada', { title: 'Corregida', imageUrl: PHOTO }),
          post('nueva', { imageUrl: 'https://blog.ejemplo.test/otra.jpg', image: 'AwQ=' }),
        ]),
      ).toBe(true);
      expect(await stored(client)).toEqual([
        // Its picture is drawn from the same address: it stays without being sent again.
        { id: CONTENT.feedItem, key: 'entrada', title: 'Corregida', image: '0102' },
        { id: expect.any(String), key: 'nueva', title: 'Entrada nueva', image: '0304' },
      ]);
      expect(await lastRead(client)).toEqual({ problem: null, succeeded: true });
    });
  });

  it('drops a picture that isn’t the thing’s any more', async () => {
    await inRolledBackTransaction(async (client) => {
      await record(client, null, [
        post('entrada', { imageUrl: 'https://blog.ejemplo.test/otra.jpg' }),
      ]);
      expect((await stored(client))[0]?.image).toBeNull();
    });
  });

  it('says whether anything changed, for the site not to be told of nothing', async () => {
    await inRolledBackTransaction(async (client) => {
      const found = [post('entrada', { imageUrl: PHOTO })];
      expect(await record(client, null, found)).toBe(true);
      expect(await record(client, null, found)).toBe(false);
      expect(await record(client, null, [])).toBe(true);
      expect(await stored(client)).toEqual([]);
    });
  });

  it('goes on showing what it had when it can’t be read, and says what happened', async () => {
    await inRolledBackTransaction(async (client) => {
      expect(await record(client, 'unreachable', null)).toBe(false);
      expect(await shownTitles(client)).toEqual(['Entrada de ejemplo']);
      expect(await lastRead(client)).toEqual({
        problem: 'unreachable',
        // The fixtures' reading, that went well, and in this same moment's transaction only if it were this one's.
        succeeded: false,
      });
      await record(client, null, [post('entrada')]);
      expect(await lastRead(client)).toEqual({ problem: null, succeeded: true });
    });
  });

  it('keeps a hidden thing hidden however many times it’s read', async () => {
    await inRolledBackTransaction(async (client) => {
      await record(client, null, []);
      await record(client, null, [post('entrada-oculta'), post('otra')]);
      expect(await shownTitles(client)).toEqual(['Entrada otra']);
    });
  });

  it('takes a problem or up to 50 things, never both or neither, and nothing that isn’t a link over https', async () => {
    await inRolledBackTransaction(async (client) => {
      await asReader(client);
      const answer = (problem: string | null, found: unknown) =>
        errorCode(client, 'SELECT private.record_feed_read($1, $2, $3)', [
          CONTENT.feed,
          problem,
          found === null ? null : JSON.stringify(found),
        ]);
      expect(await answer(null, null)).toBe(INVALID);
      expect(await answer('unreachable', [])).toBe(INVALID);
      expect(await answer(null, { key: 'x' })).toBe(INVALID);
      expect(
        await answer(
          null,
          Array.from({ length: 51 }, (_, index) => post(String(index))),
        ),
      ).toBe(INVALID);
      expect(await answer(null, [post('x', { url: 'javascript:alert(1)' })])).toBe(CHECK);
      expect(await answer('no words of its own', null)).toBe(CHECK);
    });
  });

  it('is nobody’s to do as themselves, nor the site’s', async () => {
    await inRolledBackTransaction(async (client) => {
      const calls = [
        'SELECT * FROM private.feeds_to_read()',
        `SELECT private.record_feed_read('${CONTENT.feed}', 'unreachable', NULL)`,
      ];
      for (const call of calls) {
        await as(client, USERS.publisher);
        expect(await errorCode(client, call), call).toBe(FORBIDDEN);
        await asSite(client);
        expect(await errorCode(client, call), call).toBe(FORBIDDEN);
      }
    });
  });
});

describe('the first version, as it was agreed (PLAN R113)', () => {
  const [, migration = ''] = /-- migrate:up(.*)-- migrate:down/su.exec(
    readFileSync(
      new URL('../../../db/migrations/20261228150200_home_first_version.sql', import.meta.url),
      'utf8',
    ),
  ) ?? [''];

  it('is a page the backoffice would save, of its four feeds, leading to the pages there are', async () => {
    await inRolledBackTransaction(async (client) => {
      await client.query('DELETE FROM app.site_home_publication');
      await client.query(`DELETE FROM app.site_feeds WHERE source_url NOT LIKE '%ejemplo.test%'`);
      const { rows: pages } = await client.query<{ id: string }>(
        `INSERT INTO app.content_items (path) VALUES ('/riesgos') RETURNING id`,
      );
      await client.query(migration);
      const { rows } = await client.query<{ document: SiteHome; created_by: string | null }>(
        `SELECT r.document, r.created_by
           FROM app.site_home_revisions r JOIN app.site_home_publication p ON p.revision_id = r.id`,
      );
      const [first] = rows;
      const document = first?.document ?? { blocks: [] };
      expect(homeProblems(document)).toEqual([]);
      expect(first?.created_by).toBeNull();
      expect(document.blocks.map(({ type }) => type)).toEqual([
        'hero',
        'cards',
        'events',
        'news',
        'quotes',
        'stats',
        'press',
        'letter',
      ]);
      const { rows: feeds } = await client.query<{ id: string }>(
        `SELECT id FROM app.site_feeds WHERE source_url NOT LIKE '%ejemplo.test%'`,
      );
      expect(feedsOf(document).sort()).toEqual(feeds.map(({ id }) => id).sort());
      expect(document.blocks[1]).toMatchObject({
        cards: [
          { link: { label: 'Conoce los riesgos', page: pages[0]?.id } },
          // No such page here: its public address.
          { link: { label: 'Lee la propuesta', url: 'https://pauseai.es/pausa' } },
          { link: { url: 'https://pauseai.es/inscripcion' } },
        ],
      });
    });
  });
});
