/**
 * What the site shows of what is published elsewhere (content spec §3c): the newsletter, the videos and the events, read
 * by the API on its own from their feeds, and chosen here, in the backoffice's preview and on the site alike.
 */

export const FEED_KINDS = ['youtube_videos', 'youtube_shorts', 'substack', 'luma', 'rss'] as const;
export type FeedKind = (typeof FEED_KINDS)[number];

/** What a feed's things are: events, which have a day to come, or news, which have one gone by. */
export const isCalendar = (kind: FeedKind): boolean => kind === 'luma';
export const isVideo = (kind: FeedKind): boolean =>
  kind === 'youtube_videos' || kind === 'youtube_shorts';

export const FEED_LIMITS = {
  name: 40,
  url: 500,
  /** The things kept of each: many more than a block shows. */
  items: 30,
  title: 300,
  summary: 500,
  place: 200,
} as const;

/** A thing of a feed's: a post, a video or an event. */
export interface FeedItem {
  id: string;
  title: string;
  url: string;
  summary: string | null;
  /** When it was published or, an event, when it starts. */
  at: string;
  endsAt: string | null;
  place: string | null;
  /** The name of its picture as it is now, or none: another picture has another name. */
  image: string | null;
}

/** A feed as the site gets it: the things of it that show, in no order. */
export interface SiteFeed {
  id: string;
  kind: FeedKind;
  /** What a visitor reads over each of its things: «Boletín», «Vídeo». */
  name: string;
  /** Its own page: the channel, the newsletter, the calendar. */
  url: string;
  items: FeedItem[];
}

/** A thing chosen, with the feed it comes from. */
export interface ChosenItem extends FeedItem {
  feed: Pick<SiteFeed, 'id' | 'kind' | 'name' | 'url'>;
}

/** Which come first: one of each feed in turns, so one that publishes a lot doesn't cover the rest; or by date alone. */
export const NEWS_ORDERS = ['turns', 'latest'] as const;
export type NewsOrder = (typeof NEWS_ORDERS)[number];

const time = (at: string): number => new Date(at).getTime();

const chosenFrom = (feeds: readonly SiteFeed[], ids: readonly string[]): ChosenItem[][] =>
  ids.flatMap((id) => {
    const found = feeds.find((feed) => feed.id === id);
    if (found === undefined) {
      return [];
    }
    const { items, ...feed } = found;
    return [items.map((item) => ({ ...item, feed }))];
  });

/** The news a block shows, of the feeds it names. */
export const chooseNews = (
  { feeds: ids, count, order }: { feeds: readonly string[]; count: number; order: NewsOrder },
  feeds: readonly SiteFeed[],
): ChosenItem[] => {
  const latestFirst = (a: ChosenItem, b: ChosenItem) => time(b.at) - time(a.at);
  const lists = chosenFrom(feeds, ids).map((items) => [...items].sort(latestFirst));
  if (order === 'latest') {
    return lists.flat().sort(latestFirst).slice(0, count);
  }
  const longest = Math.max(0, ...lists.map((items) => items.length));
  // Each turn takes the latest left of every feed, and shows them by date.
  return Array.from({ length: longest }, (_, turn) =>
    lists.flatMap((items) => items.slice(turn, turn + 1)).sort(latestFirst),
  )
    .flat()
    .slice(0, count);
};

/** How long an event with no end is still shown after it starts. */
const NO_END_HOURS = 3;

/** The events a block shows: those that aren't over at `now`, the next first. */
export const chooseEvents = (
  { feeds: ids, count }: { feeds: readonly string[]; count: number },
  feeds: readonly SiteFeed[],
  now: Date,
): ChosenItem[] =>
  chosenFrom(feeds, ids)
    .flat()
    .filter(
      ({ at, endsAt }) =>
        (endsAt === null ? time(at) + NO_END_HOURS * 3_600_000 : time(endsAt)) > now.getTime(),
    )
    .sort((a, b) => time(a.at) - time(b.at))
    .slice(0, count);

/** The site a feed is on, which its page is known by; another's goes by the name it was given. */
const SITES: Partial<Record<FeedKind, string>> = {
  youtube_videos: 'YouTube',
  youtube_shorts: 'YouTube',
  substack: 'Substack',
  luma: 'Luma',
};

/** Where to see the rest of what a block shows: each of its feeds' own page, once each. */
export const feedLinks = (
  ids: readonly string[],
  feeds: readonly SiteFeed[],
): { id: string; label: string; url: string }[] => {
  const links = new Map<string, { id: string; label: string; url: string }>();
  for (const id of ids) {
    const feed = feeds.find((one) => one.id === id);
    if (feed !== undefined && !links.has(feed.url)) {
      const site = SITES[feed.kind] ?? feed.name;
      // A second channel on the same site is told apart by its name.
      const isTaken = [...links.values()].some(({ label }) => label === site);
      links.set(feed.url, { id, label: isTaken ? feed.name : site, url: feed.url });
    }
  }
  return [...links.values()];
};
