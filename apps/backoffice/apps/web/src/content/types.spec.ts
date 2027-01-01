import { emptyHome } from '@backoffice/domain/home';
import { describe, expect, it } from 'vitest';

import {
  parseContentItem,
  parseContentList,
  parseFeeds,
  parseHome,
  parseHomeRevision,
  parseRevision,
  parseSections,
} from './types';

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

describe('the languages', () => {
  const summary = {
    id: 'uno',
    path: '/pausa',
    title: 'La pausa',
    savedAt: saved.savedAt,
    savedBy: null,
    published: true,
    publishedIsDraft: true,
    publishedAt: saved.savedAt,
    publishAt: null,
  };
  const version = {
    id: 'dos',
    title: 'La pausa',
    description: null,
    body: 'Texto.',
    happenedOn: null,
    byline: null,
    ...saved,
  };
  const item = {
    id: 'uno',
    path: '/ca/pausa',
    createdAt: saved.savedAt,
    publishedRevisionId: null,
    publishedAt: null,
    scheduledRevisionId: null,
    publishAt: null,
    draft: version,
    revisions: [],
  };

  it('are what the API says, and Spanish alone from one before them', () => {
    const translated = { language: 'ca', translationOf: 'otra', isBehind: true };
    expect(parseContentList({ items: [{ ...summary, ...translated }] })).toMatchObject([
      translated,
    ]);
    expect(parseContentList({ items: [summary] })).toMatchObject([
      { language: 'es', translationOf: null, isBehind: false },
    ]);
    expect(parseContentItem(item)).toMatchObject({
      language: 'es',
      original: null,
      translations: [],
    });
  });

  it('are with the original’s two versions, a translation’s', () => {
    const original = {
      id: 'original',
      path: '/pausa',
      current: { ...version, id: 'nueva' },
      madeFrom: { ...version, id: 'vieja' },
    };
    expect(parseContentItem({ ...item, language: 'ca', original })).toMatchObject({
      language: 'ca',
      original: { path: '/pausa', current: { id: 'nueva' }, madeFrom: { id: 'vieja' } },
    });
  });
});

describe('the sections’ answer', () => {
  const section = {
    id: 'seccion',
    path: '/dudas',
    title: 'Dudas',
    view: 'questions',
    themes: [{ id: 'control', name: 'Control' }],
  };
  const page = {
    path: '/dudas/apagarla',
    title: '¿Bastaría con apagarla?',
    description: null,
    theme: 'Control',
    position: 0,
    claim: null,
    answer: 'No basta.',
    keywords: null,
    hasMore: false,
    published: true,
  };

  it('is taken whole, and refused with a section or a page of one that isn’t right', () => {
    const answer = { sections: [section], pages: [page] };
    expect(parseSections(answer)).toEqual(answer);
    expect(parseSections({ ...answer, sections: [{ ...section, view: 'otra' }] })).toBeUndefined();
    expect(parseSections({ ...answer, sections: [{ ...section, themes: [{}] }] })).toBeUndefined();
    expect(parseSections({ ...answer, pages: [{ ...page, position: 'uno' }] })).toBeUndefined();
    expect(parseSections({ sections: [] })).toBeUndefined();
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
