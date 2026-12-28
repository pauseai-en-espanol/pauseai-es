import type { FeedKind } from '@backoffice/domain/feeds';

import type { FetchPublic } from './fetch.js';

import { parseFeed, type ReadFeed } from './parse.js';
import { FeedProblem } from './problem.js';

/** A feed an address has, ready to add: what it is and what it has now. */
export interface FoundFeed {
  kind: FeedKind;
  /** What it calls itself, another site's; the rest go by what they bring. */
  name: string | null;
  url: string;
  sourceUrl: string;
  /** How many things it has, and what the first are called, to know it by. */
  count: number;
  latest: string[];
}

/** A page: a channel's is a megabyte. */
const PAGE = { accept: 'text/html,application/xhtml+xml', maxBytes: 4_000_000 } as const;
const FEED = {
  accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9',
  maxBytes: 5_000_000,
} as const;
const CALENDAR = { accept: 'application/json', maxBytes: 5_000_000 } as const;

/** Where each kind is read, for an address to be one of its own and no other. */
const SOURCES: Record<FeedKind, RegExp> = {
  youtube_videos: /^https:\/\/www\.youtube\.com\/feeds\/videos\.xml\?playlist_id=UULF[\w-]{22}$/u,
  youtube_shorts: /^https:\/\/www\.youtube\.com\/feeds\/videos\.xml\?playlist_id=UUSH[\w-]{22}$/u,
  luma: /^https:\/\/api\.lu\.ma\/calendar\/get-items\?calendar_api_id=cal-[\dA-Za-z]+&period=future$/u,
  substack: /^https:\/\/\S+\/feed$/u,
  rss: /^https:\/\/\S+$/u,
};
export const isSourceOf = (kind: FeedKind, sourceUrl: string): boolean =>
  SOURCES[kind].test(sourceUrl);

export const fetchFeed = async (
  fetcher: FetchPublic,
  kind: FeedKind,
  sourceUrl: string,
): Promise<ReadFeed> =>
  parseFeed(kind, (await fetcher(sourceUrl, kind === 'luma' ? CALENDAR : FEED)).body);

/** What someone pastes: with its scheme or without. */
const pasted = (address: string): URL => {
  const url = URL.parse(/^[a-z]+:\/\//iu.test(address) ? address : `https://${address}`);
  if (url === null || !url.hostname.includes('.')) {
    throw new FeedProblem('address');
  }
  url.protocol = 'https:';
  url.hash = '';
  return url;
};
const isAt = (url: URL, ...hosts: string[]): boolean =>
  hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));

const found = (
  feed: Pick<FoundFeed, 'kind' | 'name' | 'url' | 'sourceUrl'>,
  { items }: ReadFeed,
): FoundFeed => ({
  ...feed,
  count: items.length,
  latest: items.slice(0, 3).map(({ title }) => title),
});

const CHANNEL_ID = /(?:"externalId":"|\/channel\/)(UC[\w-]{22})/u;

/** A channel's videos and its Shorts, each a feed of its own; the one it has nothing of isn't there. */
const channelFeeds = async (fetcher: FetchPublic, address: URL): Promise<FoundFeed[]> => {
  const [, first = '', second] = address.pathname.split('/');
  // The channel's own page, from any of its tabs.
  const path = first.startsWith('@') ? first : `${first}/${second ?? ''}`;
  const url = `https://www.youtube.com/${path}`;
  const id =
    /^channel\/(UC[\w-]{22})$/u.exec(path)?.[1] ??
    CHANNEL_ID.exec((await fetcher(url, PAGE)).body.toString('utf8'))?.[1];
  if (id === undefined) {
    throw new FeedProblem('notThere', 'no channel');
  }
  const playlist = (prefix: string) =>
    `https://www.youtube.com/feeds/videos.xml?playlist_id=${prefix}${id.slice(2)}`;
  const candidates = [
    { kind: 'youtube_videos', name: null, url, sourceUrl: playlist('UULF') },
    { kind: 'youtube_shorts', name: null, url, sourceUrl: playlist('UUSH') },
  ] as const;
  const feeds = await Promise.all(
    candidates.map(async (feed) => {
      try {
        return [found(feed, await fetchFeed(fetcher, feed.kind, feed.sourceUrl))];
      } catch (error) {
        if (error instanceof FeedProblem && ['notThere', 'empty'].includes(error.kind)) {
          return [];
        }
        throw error;
      }
    }),
  );
  return feeds.flat();
};

const calendarFeeds = async (fetcher: FetchPublic, address: URL): Promise<FoundFeed[]> => {
  const url = `https://luma.com${address.pathname.replace(/\/$/u, '')}`;
  const page = (await fetcher(url, PAGE)).body.toString('utf8');
  const id = /luma:\/\/calendar\/(cal-[\dA-Za-z]+)/u.exec(page)?.[1];
  if (id === undefined) {
    throw new FeedProblem('notThere', 'no calendar');
  }
  const sourceUrl = `https://api.lu.ma/calendar/get-items?calendar_api_id=${id}&period=future`;
  return [
    found(
      { kind: 'luma', name: null, url, sourceUrl },
      await fetchFeed(fetcher, 'luma', sourceUrl),
    ),
  ];
};

/** The feeds a page says it has, by its links. */
const FEED_LINK = /<link\s[^>]*type=["']application\/(?:rss|atom)\+xml["'][^>]*>/iu;
const linkedFeed = (html: string, base: string): string | undefined => {
  const href = /\shref=["']([^"']+)["']/iu.exec(FEED_LINK.exec(html)?.[0] ?? '')?.[1];
  return href === undefined
    ? undefined
    : URL.parse(href.replaceAll('&amp;', '&'), base)?.href.replace(/^http:/u, 'https:');
};

const siteFeed = async (fetcher: FetchPublic, address: URL): Promise<FoundFeed[]> => {
  const answer = await fetcher(address.href, {
    accept: `${FEED.accept}, text/html;q=0.8`,
    maxBytes: FEED.maxBytes,
  });
  const isPage = answer.type.includes('html');
  const sourceUrl = isPage ? linkedFeed(answer.body.toString('utf8'), answer.url) : answer.url;
  if (sourceUrl === undefined) {
    throw new FeedProblem('notAFeed');
  }
  const read = isPage ? await fetchFeed(fetcher, 'rss', sourceUrl) : parseFeed('rss', answer.body);
  const url = isPage ? address.href : (read.url ?? address.origin);
  return [found({ kind: 'rss', name: read.title, url, sourceUrl }, read)];
};

/**
 * The feeds at an address someone pastes (content spec §3c): a YouTube channel's, a Luma calendar's, a Substack
 * newsletter's, or the one another site has or says it has.
 */
export const findFeeds = async (fetcher: FetchPublic, address: string): Promise<FoundFeed[]> => {
  const url = pasted(address.trim());
  const feeds = isAt(url, 'youtube.com', 'youtu.be')
    ? await channelFeeds(fetcher, url)
    : isAt(url, 'luma.com', 'lu.ma')
      ? await calendarFeeds(fetcher, url)
      : isAt(url, 'substack.com')
        ? [
            // Its front page doesn't answer a machine; its feed does.
            found(
              {
                kind: 'substack',
                name: null,
                url: url.origin,
                sourceUrl: `${url.origin}/feed`,
              },
              await fetchFeed(fetcher, 'substack', `${url.origin}/feed`),
            ),
          ]
        : await siteFeed(fetcher, url);
  if (feeds.length === 0) {
    throw new FeedProblem('empty');
  }
  return feeds;
};
