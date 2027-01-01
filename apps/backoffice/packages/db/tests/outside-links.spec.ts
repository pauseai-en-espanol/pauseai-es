import type pg from 'pg';

import { describe, expect, it } from 'vitest';

import { actAs, errorCode, inRolledBackTransaction } from './db.js';
import { CONTENT, GONE_LINK, USERS } from './fixtures.js';

/**
 * The site's links to other sites, looked at each night (content spec §4; migration outside_links), each rule broken by
 * a mutation in scripts/mutations/outside-links.json. Who may read them is the access matrix's. The fixtures: a page,
 * a question, a home page and a menu shown, each with a later draft or beside one, and a link found gone twice.
 */

const CHECK = '23514';
const FORBIDDEN = '42501';

const as = (client: pg.Client, user: string) =>
  actAs(client, 'pauseai_backoffice_app', { userId: user, aal: 2, channel: 'web' });
/** As the job: the app role, without an actor. */
const asJob = (client: pg.Client) => actAs(client, 'pauseai_backoffice_app');
const asOwner = (client: pg.Client) => client.query('RESET ROLE');

const NEW = 'https://ejemplo.test/nueva';
const KNOWN = 'https://ejemplo.test/conocida';

const record = async (client: pg.Client, answers: Record<string, string>, links?: string[]) => {
  await asJob(client);
  await client.query('SELECT private.record_link_checks($1, $2)', [
    links ?? Object.keys(answers),
    JSON.stringify(answers),
  ]);
};
/** What is known of each, and whether its first time gone was `ago`. */
const known = async (client: pg.Client) => {
  await as(client, USERS.writer);
  const { rows } = await client.query<{ url: string; answer: string; times: number; now: boolean }>(
    `SELECT url, answer, gone_times AS times, gone_since IS NOT DISTINCT FROM now() AS now
       FROM app.outside_links ORDER BY url`,
  );
  return rows;
};
const toCheck = async (client: pg.Client, links: string[]) => {
  await asJob(client);
  const { rows } = await client.query<{ url: string }>(
    'SELECT * FROM private.links_to_check($1) AS url',
    [links],
  );
  return rows.map(({ url }) => url);
};
/** As if it had been a while since the last look. */
const daysPass = async (client: pg.Client, days: number) => {
  await asOwner(client);
  await client.query(
    `UPDATE app.outside_links SET checked_at = checked_at - make_interval(hours => $1),
                                  gone_since = gone_since - make_interval(hours => $1)`,
    [days * 24],
  );
};

describe('the texts whose links are looked at', () => {
  it('are those the site shows: never a draft, nor what was withdrawn', async () => {
    await inRolledBackTransaction(async (client) => {
      const shown = async () => {
        await asJob(client);
        const { rows } = await client.query<{ texts: string[] | null; document: unknown }>(
          'SELECT * FROM private.texts_with_links()',
        );
        return rows;
      };
      const texts = await shown();
      await asOwner(client);
      const { rows: published } = await client.query<{ body: string; answer: string | null }>(
        `SELECT r.body, r.answer FROM app.content_publications p
           JOIN app.content_revisions r ON r.id = p.published_revision_id`,
      );
      expect(texts.flatMap((row) => row.texts ?? [])).toEqual(
        expect.arrayContaining(
          published.flatMap(({ body, answer }) => (answer === null ? [body] : [body, answer])),
        ),
      );
      const { rows: drafts } = await client.query<{ body: string }>(
        'SELECT body FROM app.content_revisions WHERE id = $1',
        [CONTENT.pageDraft],
      );
      expect(texts.flatMap((row) => row.texts ?? [])).not.toContain(drafts[0]?.body);
      const documents = texts.flatMap(({ document }) => (document === null ? [] : [document]));
      expect(documents).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ blocks: expect.any(Array) }),
          expect.objectContaining({ menu: expect.any(Array) }),
        ]),
      );
      expect(documents).toHaveLength(2);

      await as(client, USERS.publisher);
      await client.query(
        'UPDATE app.content_publications SET published_revision_id = NULL WHERE item_id = $1',
        [CONTENT.page],
      );
      expect(await shown()).toHaveLength(texts.length - 1);
    });
  });
});

describe('the links to look at tonight', () => {
  it('are the new ones, those found gone, and any not looked at for a week', async () => {
    await inRolledBackTransaction(async (client) => {
      const links = [KNOWN, NEW, GONE_LINK];
      await record(client, { [KNOWN]: 'there' }, links);
      expect(await toCheck(client, links)).toEqual([NEW, GONE_LINK]);
      await daysPass(client, 6);
      expect(await toCheck(client, [KNOWN])).toEqual([]);
      await daysPass(client, 1);
      expect(await toCheck(client, [KNOWN, KNOWN])).toEqual([KNOWN]);
    });
  });

  it('are asked again each night after one alone gone, or one that then won’t say', async () => {
    await inRolledBackTransaction(async (client) => {
      await record(client, { [NEW]: 'gone', [KNOWN]: 'unclear' });
      expect(await toCheck(client, [NEW, KNOWN])).toEqual([NEW]);
      await record(client, { [NEW]: 'unclear' }, [NEW, KNOWN]);
      expect(await toCheck(client, [NEW, KNOWN])).toEqual([NEW]);
    });
  });
});

describe('what the look finds', () => {
  it('counts the times it’s gone, since the first; and forgets them once it’s there', async () => {
    await inRolledBackTransaction(async (client) => {
      await record(client, { [NEW]: 'gone' });
      expect(await known(client)).toEqual([{ url: NEW, answer: 'gone', times: 1, now: true }]);
      await daysPass(client, 1);
      await record(client, { [NEW]: 'gone' });
      expect(await known(client)).toEqual([{ url: NEW, answer: 'gone', times: 2, now: false }]);
      // It won't say tonight: it's as gone as it was.
      await record(client, { [NEW]: 'unclear' });
      expect(await known(client)).toEqual([{ url: NEW, answer: 'unclear', times: 2, now: false }]);
      await record(client, { [NEW]: 'there' });
      expect(await known(client)).toEqual([{ url: NEW, answer: 'there', times: 0, now: false }]);
    });
  });

  it('forgets a link the site no longer has, and keeps nothing of one it hasn’t', async () => {
    await inRolledBackTransaction(async (client) => {
      await record(client, { [KNOWN]: 'there', [NEW]: 'gone' }, [KNOWN]);
      expect((await known(client)).map(({ url }) => url)).toEqual([KNOWN]);
      await record(client, {}, []);
      expect(await known(client)).toEqual([]);
    });
  });

  it('is an answer there is, about an address there may be', async () => {
    await inRolledBackTransaction(async (client) => {
      await asJob(client);
      const answer = (url: string, found: string) =>
        errorCode(client, 'SELECT private.record_link_checks($1, $2)', [
          [url],
          JSON.stringify({ [url]: found }),
        ]);
      expect(await answer(NEW, 'maybe')).toBe(CHECK);
      expect(await answer('javascript:alert(1)', 'there')).toBe(CHECK);
      expect(await answer(`${NEW}#parte`, 'there')).toBe(CHECK);
      expect(await answer(`https://ejemplo.test/${'a'.repeat(2000)}`, 'there')).toBe(CHECK);
    });
  });
});

describe('the look itself', () => {
  it('is nobody’s to do as themselves, nor the site’s', async () => {
    await inRolledBackTransaction(async (client) => {
      for (const call of [
        'SELECT * FROM private.texts_with_links()',
        `SELECT * FROM private.links_to_check('{}')`,
        `SELECT private.record_link_checks('{}', '{}')`,
      ]) {
        await as(client, USERS.publisher);
        expect(await errorCode(client, call), call).toBe(FORBIDDEN);
        await actAs(client, 'pauseai_backoffice_public');
        expect(await errorCode(client, call), call).toBe(FORBIDDEN);
      }
    });
  });
});
