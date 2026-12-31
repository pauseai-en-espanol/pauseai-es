import { emptyHome } from '@backoffice/domain/home';
import { describe, expect, it } from 'vitest';

import { parseFeeds, parseHome, parseHomeRevision, parseRevision } from './types';

const saved = {
  savedAt: '2026-12-28T10:00:00Z',
  savedBy: 'Persona de ejemplo',
  byAssistant: true,
};
const draft = { id: 'uno', document: emptyHome('Portada de ejemplo'), ...saved };

describe('the home page’s answers', () => {
  it('are taken with a document that is one', () => {
    const revisions = [{ id: 'uno', ...saved, shown: true }];
    const body = { draft, publishedAt: saved.savedAt, revisions };
    expect(parseHome(body)).toEqual(body);
    // An API from before an assistant could save one doesn't say it.
    const { byAssistant: _, ...older } = draft;
    expect(parseHome({ ...body, draft: older })?.draft?.byAssistant).toBe(false);
    expect(parseHome({ draft: null, publishedAt: null, revisions: [] })).toEqual({
      draft: null,
      publishedAt: null,
      revisions: [],
    });
    expect(parseHomeRevision(draft)).toEqual(draft);
  });

  it('are refused with one that isn’t, or that lacks something', () => {
    expect(parseHomeRevision({ ...draft, document: { blocks: [] } })).toBeUndefined();
    expect(
      parseHome({ draft: { ...draft, document: {} }, publishedAt: null, revisions: [] }),
    ).toBeUndefined();
    expect(parseHome({ draft, publishedAt: null, revisions: [{ id: 'uno' }] })).toBeUndefined();
  });
});

describe('how a version was made', () => {
  const version = {
    id: 'uno',
    title: 'La pausa',
    description: null,
    body: 'Texto.',
    happenedOn: null,
    byline: null,
    ...saved,
  };
  const made = (authorship?: unknown) => parseRevision({ ...version, authorship })?.authorship;

  it('is what the API says, and not said by one from before it was asked', () => {
    const said = { written: 'people_with_ai', translated: 'ai' };
    expect(made(said)).toEqual(said);
    expect(made()).toEqual({ written: null, translated: null });
  });

  it('is not said in a way this app doesn’t know, which is no reason to be without the page', () => {
    expect(made({ written: 'nobody', translated: 'ai' })).toEqual({
      written: null,
      translated: 'ai',
    });
  });
});

describe('the feeds’ answer', () => {
  const item = {
    id: 'cosa',
    title: 'Entrega de ejemplo',
    url: 'https://boletin.example.org/p/uno',
    summary: null,
    at: '2026-12-01T10:00:00Z',
    endsAt: null,
    place: null,
    image: null,
    hidden: true,
  };
  const feed = {
    id: 'fuente',
    kind: 'substack',
    name: 'Boletín',
    url: 'https://boletin.example.org',
    items: [item],
    readAt: saved.savedAt,
    succeededAt: null,
    problem: 'empty',
  };

  it('is taken whole, and refused with a feed or a thing of one that isn’t right', () => {
    expect(parseFeeds({ feeds: [feed] })).toEqual([feed]);
    expect(parseFeeds({ feeds: [{ ...feed, kind: 'otra' }] })).toBeUndefined();
    expect(
      parseFeeds({ feeds: [{ ...feed, items: [{ ...item, hidden: undefined }] }] }),
    ).toBeUndefined();
    expect(parseFeeds({})).toBeUndefined();
  });
});
