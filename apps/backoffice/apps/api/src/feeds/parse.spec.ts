import { FEED_LIMITS } from '@backoffice/domain/feeds';
import { describe, expect, it } from 'vitest';

import { parseFeed, parseSyndication } from './parse.js';
import { type FeedProblem } from './problem.js';

const bytes = (text: string) => Buffer.from(text);
const kindOf = (parse: () => unknown): string => {
  try {
    parse();
    return 'parsed';
  } catch (error) {
    return (error as FeedProblem).kind;
  }
};

const letter = (items: string) =>
  bytes(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel><title><![CDATA[Boletín de ejemplo]]></title><link>https://boletin.ejemplo.test</link>
  <image><url>https://boletin.ejemplo.test/logo.png</url><title>Otro</title></image>${items}</channel></rss>`);
const post = (n: number, over = '') =>
  `<item><title><![CDATA[Entrada ${n}]]></title><link>http://boletin.ejemplo.test/p/${n}</link>
   <guid isPermaLink="false">entrada-${n}</guid><pubDate>${new Date(Date.UTC(2026, 0, n, 9)).toUTCString()}</pubDate>${over}</item>`;

const channel = bytes(`<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
 <link rel="self" href="http://www.youtube.com/feeds/videos.xml?playlist_id=UULFejemplo"/>
 <title>Videos</title>
 <entry>
  <id>yt:video:ejemplo0001</id>
  <title>Un vídeo de ejemplo &amp; más</title>
  <link rel="alternate" href="https://www.youtube.com/watch?v=ejemplo0001"/>
  <published>2026-12-05T17:35:27+00:00</published>
  <updated>2026-12-08T22:24:00+00:00</updated>
  <media:group>
   <media:content url="https://www.youtube.com/v/ejemplo0001?version=3" type="application/x-shockwave-flash"/>
   <media:thumbnail url="https://i2.ytimg.com/vi/ejemplo0001/hqdefault.jpg" width="480" height="360"/>
   <media:description>Una descripción larga.</media:description>
  </media:group>
 </entry>
</feed>`);

describe('parseSyndication (content spec §3c)', () => {
  it('reads a newsletter’s posts as plain words, over https, with their picture', () => {
    const read = parseSyndication(
      letter(
        post(
          2,
          `<description><![CDATA[Los pol&#237;ticos <b>hablan</b>]]></description>
           <enclosure url="https://fotos.ejemplo.test/2.png" length="0" type="image/jpeg"/>`,
        ),
      ),
    );
    expect(read).toEqual({
      title: 'Boletín de ejemplo',
      url: 'https://boletin.ejemplo.test/',
      items: [
        {
          key: 'entrada-2',
          title: 'Entrada 2',
          url: 'https://boletin.ejemplo.test/p/2',
          summary: 'Los políticos hablan',
          at: '2026-01-02T09:00:00.000Z',
          endsAt: null,
          place: null,
          imageUrl: 'https://fotos.ejemplo.test/2.png',
        },
      ],
    });
  });

  it('reads a channel’s videos, each picture by one address, whichever machine it names', () => {
    expect(parseSyndication(channel).items).toEqual([
      {
        key: 'yt:video:ejemplo0001',
        title: 'Un vídeo de ejemplo & más',
        url: 'https://www.youtube.com/watch?v=ejemplo0001',
        summary: null,
        at: '2026-12-05T17:35:27.000Z',
        endsAt: null,
        place: null,
        imageUrl: 'https://i.ytimg.com/vi/ejemplo0001/hqdefault.jpg',
      },
    ]);
  });

  it('passes over what has no title, no date or no address to lead to', () => {
    const items = [
      '<item><title>Sin fecha</title><link>https://boletin.ejemplo.test/a</link></item>',
      '<item><title>Sin dirección</title><pubDate>Thu, 03 Dec 2026 19:40:42 GMT</pubDate></item>',
      '<item><title>Otra cosa</title><link>javascript:alert(1)</link><pubDate>Thu, 03 Dec 2026 19:40:42 GMT</pubDate></item>',
      '<item><link>https://boletin.ejemplo.test/b</link><pubDate>Thu, 03 Dec 2026 19:40:42 GMT</pubDate></item>',
      '<item><title>Fecha rara</title><link>https://boletin.ejemplo.test/c</link><pubDate>ayer</pubDate></item>',
      post(1),
    ].join('');
    expect(parseSyndication(letter(items)).items.map(({ title }) => title)).toEqual(['Entrada 1']);
  });

  it('refuses what isn’t a feed, and one that declares what it expands to', () => {
    for (const text of [
      '',
      '<!doctype html><html><body>Hola</body></html>',
      '{"entries": []}',
      '<?xml version="1.0"?><nota>Hola</nota>',
      '<?xml version="1.0"?><!DOCTYPE rss [<!ENTITY a "aaaa"><!ENTITY b "&a;&a;">]><rss><channel><title>&b;</title></channel></rss>',
    ]) {
      expect(
        kindOf(() => parseSyndication(bytes(text))),
        text,
      ).toBe('notAFeed');
    }
  });
});

describe('parseFeed', () => {
  it('keeps the latest news, once each, and no more than are kept', () => {
    const many = Array.from({ length: FEED_LIMITS.items + 5 }, (_, index) => post(index + 1)).join(
      '',
    );
    const { items } = parseFeed('substack', letter(`${many}${post(1)}`));
    expect(items).toHaveLength(FEED_LIMITS.items);
    expect(items[0]?.title).toBe(`Entrada ${FEED_LIMITS.items + 5}`);
    expect(new Set(items.map(({ key }) => key)).size).toBe(FEED_LIMITS.items);
  });

  it('takes news with nothing in it as a feed that broke, and a calendar as one with nothing to come', () => {
    expect(kindOf(() => parseFeed('rss', letter('')))).toBe('empty');
    expect(parseFeed('luma', bytes('{"entries": []}')).items).toEqual([]);
  });

  const event = (over: object) => ({
    api_id: 'evt-1',
    name: 'Reunión de ejemplo',
    start_at: '2027-01-10T18:00:00.000Z',
    end_at: '2027-01-10T20:00:00.000Z',
    url: 'ejemplo1',
    cover_url: 'https://fotos.ejemplo.test/evento.jpg',
    location_type: 'offline',
    visibility: 'public',
    geo_address_info: { address: 'Ateneo de ejemplo', city: 'Madrid', full_address: 'x' },
    ...over,
  });
  const calendar = (...events: object[]) =>
    bytes(
      JSON.stringify({
        entries: events.map((one) => ({
          event: one,
          // Whom a calendar names is never taken.
          hosts: [{ name: 'Persona de ejemplo' }],
          featured_guests: [{ name: 'Otra persona de ejemplo' }],
        })),
        has_more: false,
      }),
    );

  it('reads a calendar’s events to come, the next first, and none of the people it names', () => {
    const { items } = parseFeed(
      'luma',
      calendar(
        event({
          api_id: 'evt-2',
          name: 'En línea',
          start_at: '2027-02-01T18:00:00.000Z',
          end_at: null,
          location_type: 'meet',
          geo_address_info: null,
          cover_url: null,
        }),
        event({}),
        event({ api_id: 'evt-3', visibility: 'private' }),
        event({
          api_id: 'evt-4',
          start_at: '2027-03-01T18:00:00.000Z',
          geo_address_info: null,
        }),
      ),
    );
    expect(items).toEqual([
      {
        key: 'evt-1',
        title: 'Reunión de ejemplo',
        url: 'https://luma.com/ejemplo1',
        summary: null,
        at: '2027-01-10T18:00:00.000Z',
        endsAt: '2027-01-10T20:00:00.000Z',
        place: 'Ateneo de ejemplo, Madrid',
        imageUrl: 'https://fotos.ejemplo.test/evento.jpg',
      },
      expect.objectContaining({ key: 'evt-2', endsAt: null, place: 'En línea', imageUrl: null }),
      expect.objectContaining({ key: 'evt-4', place: null }),
    ]);
    expect(JSON.stringify(items)).not.toContain('Persona');
  });

  it('says so when the calendar’s answer isn’t what it was', () => {
    for (const text of ['no', '{}', JSON.stringify({ entries: [{ event: { name: 'x' } }] })]) {
      expect(kindOf(() => parseFeed('luma', bytes(text)))).toBe('notAFeed');
    }
    expect(kindOf(() => parseFeed('luma', calendar(event({ url: '//otra.test' }))))).toBe(
      'notAFeed',
    );
  });
});
