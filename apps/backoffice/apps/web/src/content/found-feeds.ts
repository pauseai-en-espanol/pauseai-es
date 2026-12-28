import { FEED_KINDS, type FeedKind } from '@backoffice/domain/feeds';

import { isRecord, isString } from '@/shape';

/** A feed found at an address, not added yet. */
export interface FoundFeed {
  kind: FeedKind;
  name: string;
  url: string;
  sourceUrl: string;
  /** What its latest things are called, to know it by. */
  latest: string[];
}

const parseFound = (value: unknown): FoundFeed | undefined => {
  if (
    !isRecord(value) ||
    !isString(value.name) ||
    !isString(value.url) ||
    !isString(value.sourceUrl) ||
    !Array.isArray(value.latest)
  ) {
    return undefined;
  }
  const kind = FEED_KINDS.find((one) => one === value.kind);
  const { name, url, sourceUrl } = value;
  return kind && { kind, name, url, sourceUrl, latest: value.latest.filter(isString) };
};

/** `POST /api/feeds/find`'s body: what there is at the address, or nothing where it isn't what's expected. */
export const parseFoundFeeds = (body: unknown): FoundFeed[] | undefined => {
  const feeds = isRecord(body) && Array.isArray(body.feeds) ? body.feeds.map(parseFound) : [];
  const found = feeds.filter((feed) => feed !== undefined);
  return found.length > 0 && found.length === feeds.length ? found : undefined;
};
