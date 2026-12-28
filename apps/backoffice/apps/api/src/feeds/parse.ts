import { FEED_LIMITS, type FeedKind, isCalendar } from '@backoffice/domain/feeds';
import { getTranslator } from '@backoffice/i18n/messages';
import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';

import { FeedProblem } from './problem.js';
import { plainText } from './text.js';

export interface ReadFeed {
  /** What the feed calls itself, and its own page: how to name one just added. */
  title: string | null;
  url: string | null;
  items: ReadItem[];
}
/** A thing of a feed's as it's read, before its picture is. `key`, the feed's own name for it. */
export interface ReadItem {
  key: string;
  title: string;
  url: string;
  summary: string | null;
  at: string;
  endsAt: string | null;
  place: string | null;
  imageUrl: string | null;
}

/** An address in a feed, whole and over https; `http` ones answer there too almost always. */
const addressIn = (value: unknown, most: number): string | null => {
  const url = typeof value === 'string' ? URL.parse(value.trim()) : null;
  if (url === null || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
    return null;
  }
  url.protocol = 'https:';
  return url.href.length <= most ? url.href : null;
};
const instantIn = (value: unknown): string | null => {
  const at = typeof value === 'string' ? new Date(value) : undefined;
  return at === undefined || Number.isNaN(at.getTime()) ? null : at.toISOString();
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#',
  parseTagValue: false,
  parseAttributeValue: false,
  htmlEntities: true,
  // A name there may be many of is always a list.
  isArray: (name) => ['item', 'entry', 'link', 'enclosure', 'media:content'].includes(name),
});

type Node = Record<string, unknown>;
const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const nodes = (value: unknown): Node[] => (Array.isArray(value) ? value.filter(isNode) : []);
/** What an element says: its text, with attributes beside it or without. */
const textOf = (value: unknown): string | undefined => {
  const text = isNode(value) ? value['#'] : Array.isArray(value) ? textOf(value[0]) : value;
  return typeof text === 'string' && text.trim() !== '' ? text.trim() : undefined;
};
const attribute = (value: unknown, name: string): string | undefined => {
  const node = Array.isArray(value) ? value.find(isNode) : value;
  const found = isNode(node) ? node[`@${name}`] : undefined;
  return typeof found === 'string' ? found : undefined;
};

/** The link of an entry's to its page: Atom's `alternate`, or RSS's, which is its text. */
const linkOf = (node: Node): string | undefined => {
  const links = Array.isArray(node.link) ? (node.link as unknown[]) : [];
  const page = links.filter(isNode).find((link) => (link['@rel'] ?? 'alternate') === 'alternate');
  return links.map(textOf).find((text) => text !== undefined) ?? attribute(page, 'href');
};
const pictureOf = (node: Node): string | null => {
  const media = isNode(node['media:group']) ? node['media:group'] : node;
  const pictures = [...nodes(node.enclosure), ...nodes(media['media:content'])].filter(
    (one) =>
      (typeof one['@type'] === 'string' && one['@type'].startsWith('image/')) ||
      one['@medium'] === 'image',
  );
  const address = addressIn(
    attribute(media['media:thumbnail'], 'url') ??
      attribute(pictures, 'url') ??
      attribute(node['itunes:image'], 'href'),
    2000,
  );
  // YouTube names one of its many machines, another each time: the picture is the same one.
  return address?.replace(/^https:\/\/i\d\.ytimg\.com\//u, 'https://i.ytimg.com/') ?? null;
};

const itemOf = (node: Node): ReadItem[] => {
  const url = addressIn(linkOf(node), 1000);
  const at =
    instantIn(textOf(node.pubDate) ?? textOf(node.published)) ??
    instantIn(textOf(node['dc:date']) ?? textOf(node.updated));
  const title = plainText(textOf(node.title) ?? '', FEED_LIMITS.title);
  if (url === null || at === null || title === '') {
    return [];
  }
  const summary = plainText(
    textOf(node.description) ?? textOf(node.summary) ?? '',
    FEED_LIMITS.summary,
  );
  return [
    {
      key: (textOf(node.guid) ?? textOf(node.id) ?? url).slice(0, 500),
      title,
      url,
      summary: summary === '' ? null : summary,
      at,
      endsAt: null,
      place: null,
      imageUrl: pictureOf(node),
    },
  ];
};

/** Whether what came may be a feed: enough to tell it from a page. */
const looksLikeXml = (text: string): boolean => /^\s*(?:<\?xml\b|<(?:rss|feed)\b)/u.test(text);

/** An RSS or Atom feed. Its things are as it gives them, which isn't always by date. */
export const parseSyndication = (body: Buffer): ReadFeed => {
  const text = body.toString('utf8').replace(/^\uFEFF/u, '');
  // A document type is how XML declares what it expands to: no feed needs one.
  if (!looksLikeXml(text) || /<!DOCTYPE/iu.test(text.slice(0, 2000))) {
    throw new FeedProblem('notAFeed');
  }
  let document: Node;
  try {
    document = parser.parse(text) as Node;
  } catch {
    throw new FeedProblem('notAFeed', 'broken');
  }
  const channel = isNode(document.rss) ? document.rss.channel : undefined;
  const source = isNode(channel) ? channel : isNode(document.feed) ? document.feed : undefined;
  if (source === undefined) {
    throw new FeedProblem('notAFeed');
  }
  return {
    title: plainText(textOf(source.title) ?? '', FEED_LIMITS.name) || null,
    url: addressIn(linkOf(source), FEED_LIMITS.url),
    items: nodes(source.item ?? source.entry).flatMap(itemOf),
  };
};

/**
 * What Luma says of a calendar's events to come (its own site's answer, not a documented one). Of all it says, only
 * the event is taken: never who organises it or who goes, whom it also names.
 */
const CALENDAR = z.object({
  entries: z.array(
    z.object({
      event: z.object({
        api_id: z.string(),
        name: z.string(),
        start_at: z.string(),
        end_at: z.string().nullish(),
        url: z.string().regex(/^[\w-]+$/u),
        cover_url: z.string().nullish(),
        location_type: z.string().nullish(),
        visibility: z.string().nullish(),
        geo_address_info: z
          .object({
            full_address: z.string().nullish(),
            address: z.string().nullish(),
            city: z.string().nullish(),
            city_state: z.string().nullish(),
          })
          .nullish(),
      }),
    }),
  ),
});
type LumaEvent = z.infer<typeof CALENDAR>['entries'][number]['event'];

const placeOf = ({ geo_address_info: place, location_type: type }: LumaEvent): string | null => {
  if (place) {
    const names = [place.address, place.city ?? place.city_state].filter(
      (name): name is string => typeof name === 'string' && name.trim() !== '',
    );
    const words = names.length > 0 ? names.join(', ') : (place.full_address ?? '');
    return plainText(words, FEED_LIMITS.place) || null;
  }
  return type !== null && type !== undefined && type !== 'offline' && type !== 'unknown'
    ? getTranslator()('content.feeds.online')
    : null;
};

export const parseCalendar = (body: Buffer): ReadFeed => {
  let answer: unknown;
  try {
    answer = JSON.parse(body.toString('utf8'));
  } catch {
    throw new FeedProblem('notAFeed', 'broken');
  }
  const parsed = CALENDAR.safeParse(answer);
  if (!parsed.success) {
    throw new FeedProblem('notAFeed', 'not a calendar as it was');
  }
  return {
    title: null,
    url: null,
    items: parsed.data.entries.flatMap(({ event }) => {
      const at = instantIn(event.start_at);
      const title = plainText(event.name, FEED_LIMITS.title);
      return at === null || title === '' || (event.visibility ?? 'public') !== 'public'
        ? []
        : [
            {
              key: event.api_id,
              title,
              url: `https://luma.com/${event.url}`,
              summary: null,
              at,
              endsAt: instantIn(event.end_at),
              place: placeOf(event),
              imageUrl: addressIn(event.cover_url, 2000),
            },
          ];
    }),
  };
};

/**
 * What a feed has now, the things nearest to today first and no more than are kept: the latest news, or the next
 * events. News with nothing in it is a feed that broke; a calendar with nothing to come is only that.
 */
export const parseFeed = (kind: FeedKind, body: Buffer): ReadFeed => {
  const read = isCalendar(kind) ? parseCalendar(body) : parseSyndication(body);
  if (read.items.length === 0 && !isCalendar(kind)) {
    throw new FeedProblem('empty');
  }
  const once = new Map(read.items.map((item) => [item.key, item]));
  const items = [...once.values()].sort((a, b) =>
    isCalendar(kind) ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at),
  );
  return { ...read, items: items.slice(0, FEED_LIMITS.items) };
};
