import { describe, expect, it } from 'vitest';

import type { FetchPublic } from './fetch.js';

import { findFeeds, isSourceOf } from './detect.js';
import { FeedProblem } from './problem.js';

const CHANNEL = `UC${'a'.repeat(22)}`;
const playlist = (prefix: string) =>
  `https://www.youtube.com/feeds/videos.xml?playlist_id=${prefix}${'a'.repeat(22)}`;
const rss = (title: string, link: string) =>
  `<?xml version="1.0"?><rss><channel><title>${title}</title><link>${link}</link><item><title>Entrada de ${title}</title>
   <link>${link}/p/1</link><pubDate>Thu, 03 Dec 2026 19:40:42 GMT</pubDate></item></channel></rss>`;
const calendar = JSON.stringify({
  entries: [
    { event: { api_id: 'evt-1', name: 'Reunión', start_at: '2027-01-10T18:00:00Z', url: 'abc' } },
  ],
});

/** An internet with these addresses and no other. */
const internet =
  (pages: Record<string, string>): FetchPublic =>
  async (url) => {
    const body = pages[url];
    if (body === undefined) {
      throw new FeedProblem('notThere');
    }
    return {
      body: Buffer.from(body),
      type: body.startsWith('<html') ? 'text/html' : 'application/xml',
      url,
    };
  };
const found = async (pages: Record<string, string>, address: string) =>
  (await findFeeds(internet(pages), address)).map(({ kind, url, sourceUrl }) => [
    kind,
    url,
    sourceUrl,
  ]);
const problem = (pages: Record<string, string>, address: string) =>
  findFeeds(internet(pages), address).then(
    () => 'found',
    (error: unknown) => (error as FeedProblem).kind,
  );

describe('findFeeds (content spec §3c)', () => {
  const page = 'https://www.youtube.com/@ejemplo';
  const videos = { [playlist('UULF')]: rss('Vídeos', page) };
  const shorts = { [playlist('UUSH')]: rss('Shorts', page) };

  it('finds a channel’s videos and Shorts, one feed each, from its name or any of its tabs', async () => {
    const pages = { [page]: `<html>"externalId":"${CHANNEL}"`, ...videos, ...shorts };
    const both = [
      ['youtube_videos', page, playlist('UULF')],
      ['youtube_shorts', page, playlist('UUSH')],
    ];
    expect(await found(pages, page)).toEqual(both);
    expect(await found(pages, 'youtube.com/@ejemplo/shorts')).toEqual(both);
    expect(await found(pages, 'https://m.youtube.com/@ejemplo?si=x#y')).toEqual(both);
  });

  it('says nothing of the Shorts of a channel that has none, nor asks for a page it doesn’t need', async () => {
    const address = `https://www.youtube.com/channel/${CHANNEL}`;
    expect(await found(videos, address)).toEqual([['youtube_videos', address, playlist('UULF')]]);
    expect(await problem({}, address)).toBe('empty');
    expect(await problem({ [page]: '<html>Antes de ir a YouTube' }, page)).toBe('notThere');
  });

  it('finds a calendar’s events, whichever of Luma’s names it’s pasted with', async () => {
    const source =
      'https://api.lu.ma/calendar/get-items?calendar_api_id=cal-Ejemplo1&period=future';
    const pages = {
      'https://luma.com/ejemplo': '<html><meta content="luma://calendar/cal-Ejemplo1">',
      'https://luma.com/otra': '<html>cal-padding',
      [source]: calendar,
    };
    expect(await found(pages, 'lu.ma/ejemplo/')).toEqual([
      ['luma', 'https://luma.com/ejemplo', source],
    ]);
    expect(await problem(pages, 'https://luma.com/otra')).toBe('notThere');
  });

  it('finds a newsletter by its feed alone, from any of its pages', async () => {
    const pages = {
      'https://ejemplo.substack.com/feed': rss('Boletín', 'https://ejemplo.substack.com'),
    };
    expect(await found(pages, 'https://ejemplo.substack.com/p/una-entrada')).toEqual([
      ['substack', 'https://ejemplo.substack.com', 'https://ejemplo.substack.com/feed'],
    ]);
  });

  it('finds the feed another site has, or says it has, by the name it gives itself', async () => {
    const feed = 'https://blog.ejemplo.test/rss.xml?a=1&b=2';
    const pages = {
      [feed]: rss('Blog de ejemplo', 'https://blog.ejemplo.test'),
      'https://blog.ejemplo.test/':
        '<html><link rel="alternate" type="application/rss+xml" title="x" href="/rss.xml?a=1&amp;b=2">',
      'https://nada.ejemplo.test/': '<html><p>Sin nada</p>',
    };
    const [linked] = await findFeeds(internet(pages), 'blog.ejemplo.test');
    expect(linked).toEqual({
      kind: 'rss',
      name: 'Blog de ejemplo',
      url: 'https://blog.ejemplo.test/',
      sourceUrl: feed,
      count: 1,
      latest: ['Entrada de Blog de ejemplo'],
    });
    expect(await found(pages, feed)).toEqual([['rss', 'https://blog.ejemplo.test/', feed]]);
    expect(await problem(pages, 'nada.ejemplo.test')).toBe('notAFeed');
  });

  it('wants an address', async () => {
    expect(await problem({}, 'ejemplo')).toBe('address');
    expect(await problem({}, 'https://')).toBe('address');
  });
});

describe('isSourceOf', () => {
  it('keeps each kind to where it’s read', () => {
    expect(isSourceOf('youtube_videos', playlist('UULF'))).toBe(true);
    expect(isSourceOf('youtube_videos', playlist('UUSH'))).toBe(false);
    expect(isSourceOf('youtube_shorts', playlist('UUSH'))).toBe(true);
    expect(isSourceOf('luma', 'https://otra.ejemplo.test/calendar')).toBe(false);
    expect(isSourceOf('rss', 'https://blog.ejemplo.test/rss.xml')).toBe(true);
    expect(isSourceOf('rss', 'http://blog.ejemplo.test/rss.xml')).toBe(false);
  });
});
