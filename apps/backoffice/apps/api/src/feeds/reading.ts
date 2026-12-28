import type { Database } from '@backoffice/db/client';
import type { FeedKind } from '@backoffice/domain/feeds';

import { sql } from 'kysely';

import type { FetchPublic } from './fetch.js';

import { fetchFeed } from './detect.js';
import { type ReadItem } from './parse.js';
import { drawPicture } from './picture.js';
import { FeedProblem, type FeedProblemKind } from './problem.js';

/**
 * Reading the site's feeds (content spec §3c), outside any actor through the two functions made for it (ADR-0002 §7):
 * by the job, all of them, or one as it's added or when Publicación asks.
 */

const PICTURE = { accept: 'image/webp,image/png,image/jpeg', maxBytes: 10_000_000 } as const;
/** Pictures asked for at once. */
const AT_ONCE = 4;

interface ToRead {
  id: string;
  kind: FeedKind;
  sourceUrl: string;
  /** The pictures it has, by the thing's key: the address each was drawn from. */
  images: Record<string, string>;
}

export interface ReadResult {
  id: string;
  kind: FeedKind;
  /** Whether what the site shows may have changed. */
  changed: boolean;
  problem: FeedProblemKind | undefined;
}

type WithPicture = ReadItem & { image?: string };

/** The thing with its picture, when it's one it hasn't; without the picture's address when there's no having it. */
const withPicture = async (
  fetcher: FetchPublic,
  item: ReadItem,
  known: Record<string, string>,
): Promise<WithPicture> => {
  const { imageUrl } = item;
  if (imageUrl === null || (Object.hasOwn(known, item.key) && known[item.key] === imageUrl)) {
    return item;
  }
  try {
    const picture = await drawPicture((await fetcher(imageUrl, PICTURE)).body);
    if (picture !== undefined) {
      return { ...item, image: picture.toString('base64') };
    }
  } catch (error) {
    if (!(error instanceof FeedProblem)) {
      throw error;
    }
  }
  // Asked for again the next time.
  return { ...item, imageUrl: null };
};

const readOne = async (
  db: Database,
  fetcher: FetchPublic,
  { id, kind, sourceUrl, images }: ToRead,
): Promise<ReadResult> => {
  const record = async (problem: FeedProblemKind | null, items: WithPicture[] | null) => {
    const { rows } = await sql<{ changed: boolean }>`
      SELECT private.record_feed_read(${id}, ${problem}, ${items && JSON.stringify(items)}::jsonb) AS changed`.execute(
      db,
    );
    return rows[0]?.changed === true;
  };
  try {
    const { items } = await fetchFeed(fetcher, kind, sourceUrl);
    const drawn: WithPicture[] = [];
    for (let from = 0; from < items.length; from += AT_ONCE) {
      drawn.push(
        ...(await Promise.all(
          items.slice(from, from + AT_ONCE).map((item) => withPicture(fetcher, item, images)),
        )),
      );
    }
    return { id, kind, changed: await record(null, drawn), problem: undefined };
  } catch (error) {
    if (!(error instanceof FeedProblem)) {
      throw error;
    }
    await record(error.kind, null);
    return { id, kind, changed: false, problem: error.kind };
  }
};

/** Reads every feed, or one, one after another: what came of each. */
export const readFeeds = async (
  db: Database,
  fetcher: FetchPublic,
  only: string | null = null,
): Promise<ReadResult[]> => {
  const { rows } = await sql<ToRead>`
    SELECT f.id, f.kind, f.source_url AS "sourceUrl", f.images FROM private.feeds_to_read(${only}) AS f`.execute(
    db,
  );
  const results: ReadResult[] = [];
  for (const feed of rows) {
    results.push(await readOne(db, fetcher, feed));
  }
  return results;
};
