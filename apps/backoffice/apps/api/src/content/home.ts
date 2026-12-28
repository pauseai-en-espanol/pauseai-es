import type { DB } from '@backoffice/db/generated/db';
import type { FeedItem, FeedKind } from '@backoffice/domain/feeds';
import type { SiteHome } from '@backoffice/domain/home';
import type { Transaction } from 'kysely';

import { sql } from 'kysely';

import { versionedDocument } from './versions.js';

/**
 * The site's home page and the feeds its blocks show, as the staff app writes and reads them (content spec §3c). Who may
 * do what is the database's (migrations site_feeds and site_home): these queries run in the actor's transaction. What a
 * feed brings is written by its reading alone (feeds/reading.ts).
 */

/** The home page, in versions. */
export const home = versionedDocument<SiteHome>('home', (document) => document);

/** Every page a home page leads to, once each. */
export const pagesOfHome = ({ blocks }: SiteHome): string[] => {
  const links = blocks.flatMap((block) => {
    switch (block.type) {
      case 'hero':
        return block.buttons;
      case 'photos':
        return block.photos.map(({ credit }) => credit);
      case 'cards':
        return block.cards.map(({ link }) => link);
      case 'stats':
        return block.stats.map(({ source }) => source);
      case 'news':
      case 'events':
      case 'letter':
        return [block.link];
      case 'quotes':
      case 'press':
      case 'text':
        return [];
    }
  });
  return [...new Set(links.flatMap((link) => (link?.page === undefined ? [] : [link.page])))];
};

/** The ids among `feeds` that aren't a feed's. One removed is: the block goes on without it. */
export const unknownFeeds = async (
  trx: Transaction<DB>,
  feeds: readonly string[],
): Promise<string[]> => {
  const { rows } = await sql<{ id: string }>`
    SELECT asked.id FROM unnest(${[...feeds]}::uuid[]) AS asked(id)
     WHERE NOT EXISTS (SELECT 1 FROM app.site_feeds f WHERE f.id = asked.id)`.execute(trx);
  return rows.map(({ id }) => id);
};

/** A feed as Fuentes and the home page's editor have it. */
export interface StaffFeed {
  id: string;
  kind: FeedKind;
  name: string;
  url: string;
  /** Its last reading, and the last that went well; null before the first. */
  readAt: string | null;
  succeededAt: string | null;
  problem: string | null;
  items: (FeedItem & { hidden: boolean })[];
}

/** Every feed but those removed, in the order they were added, each with what it brought, the latest first. */
export const listFeeds = async (trx: Transaction<DB>): Promise<StaffFeed[]> => {
  const { rows } = await sql<StaffFeed>`
    SELECT f.id, f.kind, f.name, f.url, to_json(r.read_at)#>>'{}' AS "readAt",
           to_json(r.succeeded_at)#>>'{}' AS "succeededAt", r.problem,
           coalesce((SELECT json_agg(json_build_object(
                              'id', i.id, 'title', i.title, 'url', i.url, 'summary', i.summary, 'at', i.happens_at,
                              'endsAt', i.ends_at, 'place', i.place, 'image', i.image_version,
                              'hidden', h.key IS NOT NULL) ORDER BY i.happens_at DESC, i.id)
                       FROM app.site_feed_items i
                       LEFT JOIN app.site_feed_hidden_items h ON h.feed_id = i.feed_id AND h.key = i.key
                      WHERE i.feed_id = f.id), '[]') AS items
      FROM app.site_feeds f
      LEFT JOIN app.site_feed_reads r ON r.feed_id = f.id
     WHERE NOT f.removed
     ORDER BY f.created_at, f.id`.execute(trx);
  return rows;
};

export interface FeedInput {
  kind: FeedKind;
  name: string;
  url: string;
  sourceUrl: string;
}

/** Adds a feed: its id. One removed before comes back as it was, for the versions that name it, with this name. */
export const addFeed = async (trx: Transaction<DB>, feed: FeedInput): Promise<string> => {
  const { rows } = await sql<{ id: string }>`
    INSERT INTO app.site_feeds AS f (kind, name, url, source_url)
    VALUES (${feed.kind}, ${feed.name}, ${feed.url}, ${feed.sourceUrl})
    ON CONFLICT (source_url) DO UPDATE SET name = excluded.name, removed = false WHERE f.removed
    RETURNING id`.execute(trx);
  const [added] = rows;
  if (added === undefined) {
    throw new FeedThere();
  }
  return added.id;
};
/** The feed is there already. */
export class FeedThere extends Error {}

const changeFeed = async (
  trx: Transaction<DB>,
  id: string,
  change: { name: string } | { removed: true },
): Promise<boolean> =>
  (
    await trx
      .updateTable('app.site_feeds')
      .set(change)
      .where('id', '=', id)
      .where('removed', '=', false)
      .executeTakeFirst()
  ).numUpdatedRows > 0n;

/** What a visitor reads over each of the feed's things; false when there's no such feed. */
export const renameFeed = (trx: Transaction<DB>, id: string, name: string): Promise<boolean> =>
  changeFeed(trx, id, { name });
/** Takes a feed off, and with it what it brought off the site; false when there's no such feed. */
export const removeFeed = (trx: Transaction<DB>, id: string): Promise<boolean> =>
  changeFeed(trx, id, { removed: true });

/** Whether there's such a feed, to read it now. */
export const isFeed = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (await sql`SELECT 1 FROM app.site_feeds f WHERE f.id = ${id} AND NOT f.removed`.execute(trx)).rows
    .length > 0;

/** Keeps a thing of a feed's off the site for good, or lets it back; false when there's no such thing. */
export const hideItem = async (
  trx: Transaction<DB>,
  id: string,
  hidden: boolean,
): Promise<boolean> => {
  const { rows } = await sql<{ feed_id: string; key: string }>`
    SELECT i.feed_id, i.key FROM app.site_feed_items i WHERE i.id = ${id}`.execute(trx);
  const [item] = rows;
  if (item === undefined) {
    return false;
  }
  await (
    hidden
      ? sql`INSERT INTO app.site_feed_hidden_items (feed_id, key) VALUES (${item.feed_id}, ${item.key})
          ON CONFLICT DO NOTHING`
      : sql`DELETE FROM app.site_feed_hidden_items WHERE feed_id = ${item.feed_id} AND key = ${item.key}`
  ).execute(trx);
  return true;
};

/** A thing's picture, by the version the list gave. */
export const itemPicture = async (
  trx: Transaction<DB>,
  id: string,
  version: string,
): Promise<Buffer | undefined> => {
  const { rows } = await sql<{ image: Buffer }>`
    SELECT i.image FROM app.site_feed_items i WHERE i.id = ${id} AND i.image_version = ${version}`.execute(
    trx,
  );
  return rows[0]?.image;
};
