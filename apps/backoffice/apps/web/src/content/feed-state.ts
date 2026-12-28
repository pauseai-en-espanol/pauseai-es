import type { SiteHome } from '@backoffice/domain/home';

import { chooseEvents, isCalendar } from '@backoffice/domain/feeds';

import { fill } from '@/fill';
import { formatInstant, formatInstantDay } from '@/onboarding/format';

import type { FeedsText } from './feeds-text';
import type { HomeText } from './home-text';
import type { Feed } from './types';

import { siteFeeds } from './home-draft';

/** The blocks that show a feed, in the home page's latest version or in the one the site shows: what each is called. */
export const usesOf = (
  id: string,
  homes: readonly SiteHome[],
  types: HomeText['type'],
): string[] => [
  ...new Set(
    homes.flatMap(({ blocks }) =>
      blocks.flatMap((block) =>
        'feeds' in block && block.feeds.includes(id) ? [block.title || types[block.type]] : [],
      ),
    ),
  ),
];

/** How reading a feed goes, in words; `isFine`, whether there's nothing to do about it. */
export const readingOf = (
  { readAt, succeededAt, problem }: Pick<Feed, 'problem' | 'readAt' | 'succeededAt'>,
  text: Pick<FeedsText, 'state'>,
): { isFine: boolean; words: string } => {
  if (problem === null) {
    return {
      isFine: true,
      words:
        readAt === null ? text.state.unread : fill(text.state.ok, { date: formatInstant(readAt) }),
    };
  }
  return {
    isFine: false,
    words:
      succeededAt === null
        ? text.state.neverRead
        : fill(text.state.failing, { date: formatInstant(succeededAt) }),
  };
};

/** How much a feed has for the site: its events to come, or its news and the day of the latest. */
export const amountOf = (feed: Feed, now: string, { count }: Pick<FeedsText, 'count'>): string => {
  if (isCalendar(feed.kind)) {
    const { length } = chooseEvents(
      { feeds: [feed.id], count: feed.items.length },
      siteFeeds([feed]),
      new Date(now),
    );
    return length === 0
      ? count.noEvents
      : length === 1
        ? count.eventsOne
        : fill(count.events, { count: String(length) });
  }
  // The latest comes first, as the API gives them.
  const [latest] = feed.items;
  return latest === undefined
    ? count.none
    : fill(feed.items.length === 1 ? count.newsOne : count.news, {
        count: String(feed.items.length),
        date: formatInstantDay(latest.at),
      });
};
