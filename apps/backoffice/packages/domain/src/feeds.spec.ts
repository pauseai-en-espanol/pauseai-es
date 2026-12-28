import { describe, expect, it } from 'vitest';

import {
  chooseEvents,
  chooseNews,
  type FeedItem,
  type FeedKind,
  feedLinks,
  type SiteFeed,
} from './feeds.js';

const item = (id: string, at: string, over: Partial<FeedItem> = {}): FeedItem => ({
  id,
  title: `Ejemplo ${id}`,
  url: `https://example.org/${id}`,
  summary: null,
  at,
  endsAt: null,
  place: null,
  image: null,
  ...over,
});
const feed = (
  id: string,
  kind: FeedKind,
  items: FeedItem[],
  url = `https://${id}.example.org`,
): SiteFeed => ({ id, kind, name: id, url, items });

const letter = feed('boletin', 'substack', [
  item('b1', '2026-12-01T10:00:00Z'),
  item('b2', '2026-12-10T10:00:00Z'),
]);
const shorts = feed('shorts', 'youtube_shorts', [
  item('s1', '2026-12-20T10:00:00Z'),
  item('s2', '2026-12-21T10:00:00Z'),
  item('s3', '2026-12-22T10:00:00Z'),
]);
const ids = (chosen: { id: string }[]) => chosen.map(({ id }) => id);

describe('chooseNews', () => {
  const both = { feeds: ['boletin', 'shorts'], count: 4 };

  it('takes one of each feed in turns, so one that publishes a lot doesn’t cover the rest', () => {
    expect(ids(chooseNews({ ...both, order: 'turns' }, [letter, shorts]))).toEqual([
      's3',
      'b2',
      's2',
      'b1',
    ]);
    expect(ids(chooseNews({ ...both, count: 12, order: 'turns' }, [letter, shorts]))).toEqual([
      's3',
      'b2',
      's2',
      'b1',
      's1',
    ]);
  });

  it('or the latest, wherever they come from', () => {
    expect(ids(chooseNews({ ...both, order: 'latest' }, [letter, shorts]))).toEqual([
      's3',
      's2',
      's1',
      'b2',
    ]);
  });

  it('says which feed each is from, and passes over a feed that isn’t there any more', () => {
    const chosen = chooseNews({ feeds: ['quitada', 'boletin'], count: 1, order: 'turns' }, [
      letter,
    ]);
    expect(chosen).toEqual([
      {
        ...item('b2', '2026-12-10T10:00:00Z'),
        feed: {
          id: 'boletin',
          kind: 'substack',
          name: 'boletin',
          url: 'https://boletin.example.org',
        },
      },
    ]);
    expect(chooseNews({ feeds: [], count: 3, order: 'turns' }, [letter])).toEqual([]);
  });
});

describe('chooseEvents', () => {
  const calendar = feed('eventos', 'luma', [
    item('lejano', '2027-02-01T18:00:00Z', { endsAt: '2027-02-01T20:00:00Z' }),
    item('en curso', '2026-12-28T11:00:00Z', { endsAt: '2026-12-28T13:00:00Z' }),
    item('acabado', '2026-12-28T09:00:00Z', { endsAt: '2026-12-28T11:59:00Z' }),
    item('sin final', '2026-12-28T10:00:00Z'),
    item('sin final, pasado', '2026-12-28T08:59:00Z'),
  ]);
  const at = new Date('2026-12-28T12:00:00Z');

  it('shows what isn’t over yet, the next first', () => {
    expect(ids(chooseEvents({ feeds: ['eventos'], count: 12 }, [calendar], at))).toEqual([
      'sin final',
      'en curso',
      'lejano',
    ]);
    expect(ids(chooseEvents({ feeds: ['eventos'], count: 1 }, [calendar], at))).toEqual([
      'sin final',
    ]);
  });
});

describe('feedLinks', () => {
  it('leads to each feed’s own page once, a channel’s videos and Shorts being one', () => {
    const channel = 'https://www.youtube.example.org/@ejemplo';
    const feeds = [
      letter,
      feed('videos', 'youtube_videos', [], channel),
      feed('cortos', 'youtube_shorts', [], channel),
      feed('otra', 'rss', []),
    ];
    expect(feedLinks(['boletin', 'videos', 'cortos', 'quitada'], feeds)).toEqual([
      { id: 'boletin', label: 'Substack', url: 'https://boletin.example.org' },
      { id: 'videos', label: 'YouTube', url: channel },
    ]);
  });

  it('tells a second channel on the same site by its name', () => {
    const feeds = [feed('uno', 'youtube_videos', []), feed('dos', 'youtube_shorts', [])];
    expect(feedLinks(['uno', 'dos'], feeds).map(({ label }) => label)).toEqual(['YouTube', 'dos']);
  });
});
