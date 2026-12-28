import type { SiteHome } from '@backoffice/domain/home';

import { getTranslator } from '@backoffice/i18n/messages';
import { describe, expect, it } from 'vitest';

import type { Feed } from './types';

import { amountOf, readingOf, usesOf } from './feed-state';
import { feedsText } from './feeds-text';
import { homeText } from './home-text';

const t = getTranslator();
const text = feedsText(t);
const NOW = '2026-12-28T12:00:00Z';
const ID = '0190f8c4-0000-7000-8000-000000000001';

const item = (at: string, more: Partial<Feed['items'][number]> = {}): Feed['items'][number] => ({
  id: `0190f8c4-0000-7000-8000-${at.replaceAll(/\D/gu, '').slice(0, 12)}`,
  title: `Del ${at}`,
  url: 'https://example.org/uno',
  summary: null,
  at,
  endsAt: null,
  place: null,
  image: null,
  hidden: false,
  ...more,
});
const feed = (kind: Feed['kind'], items: Feed['items'], more: Partial<Feed> = {}): Feed => ({
  id: ID,
  kind,
  name: 'De ejemplo',
  url: 'https://example.org',
  items,
  readAt: NOW,
  succeededAt: NOW,
  problem: null,
  ...more,
});

describe('where a feed is used', () => {
  const news = (title: string, feeds: string[]): SiteHome => ({
    blocks: [
      { type: 'hero', kicker: '', title: 'Portada', lead: '', buttons: [] },
      {
        type: 'news',
        title,
        feeds,
        count: 6,
        look: 'carousel',
        columns: 3,
        photo: true,
        feedLinks: true,
        link: null,
        order: 'turns',
        date: true,
        summary: false,
      },
    ],
  });

  it('names each block once, by its title or its kind, in the draft and in what the site shows', () => {
    const { type } = homeText(t);
    expect(
      usesOf(ID, [news('Últimas', [ID]), news('Últimas', [ID]), news('', [ID])], type),
    ).toEqual(['Últimas', type.news]);
    expect(usesOf(ID, [news('Últimas', [])], type)).toEqual([]);
  });
});

describe('how reading a feed goes', () => {
  it('is fine, not read yet, failing since a day it did, or never read', () => {
    expect(readingOf(feed('rss', []), text)).toEqual({
      isFine: true,
      words: expect.stringContaining('28 dic 2026'),
    });
    expect(readingOf(feed('rss', [], { readAt: null, succeededAt: null }), text)).toEqual({
      isFine: true,
      words: text.state.unread,
    });
    expect(
      readingOf(feed('rss', [], { problem: 'empty', succeededAt: '2026-12-20T12:00:00Z' }), text),
    ).toEqual({ isFine: false, words: expect.stringContaining('20 dic 2026') });
    expect(readingOf(feed('rss', [], { problem: 'empty', succeededAt: null }), text)).toEqual({
      isFine: false,
      words: text.state.neverRead,
    });
  });
});

describe('how much a feed has', () => {
  it('counts a calendar’s events to come alone, and none that is hidden', () => {
    const past = item('2026-12-01T18:00:00Z');
    const next = item('2026-12-30T18:00:00Z');
    const later = item('2027-01-30T18:00:00Z');
    expect(amountOf(feed('luma', [past]), NOW, text)).toBe(text.count.noEvents);
    expect(amountOf(feed('luma', [past, next]), NOW, text)).toBe(text.count.eventsOne);
    expect(amountOf(feed('luma', [past, next, later]), NOW, text)).toContain('2');
    expect(amountOf(feed('luma', [next, { ...later, hidden: true }]), NOW, text)).toBe(
      text.count.eventsOne,
    );
  });

  it('counts the news, with the day of the latest', () => {
    expect(amountOf(feed('substack', []), NOW, text)).toBe(text.count.none);
    const words = amountOf(
      feed('substack', [item('2026-12-03T10:00:00Z'), item('2026-11-28T10:00:00Z')]),
      NOW,
      text,
    );
    expect(words).toContain('2');
    expect(words).toContain('3 de diciembre de 2026');
  });
});
