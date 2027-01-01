import { describe, expect, it } from 'vitest';

import type { Revision } from './types';

import { startOf, stillInSpanish, type Translation, wordChanges } from './translation';

const revision = (overrides: Partial<Revision> = {}): Revision => ({
  id: 'uno',
  title: 'La propuesta',
  description: 'Qué pedimos.',
  descriptionShown: true,
  findable: true,
  body: 'Pedimos una pausa mundial de la IA más avanzada.',
  happenedOn: null,
  byline: null,
  cover: { id: 'imagen', x: 50, y: 50 },
  authorship: { written: 'people', translated: null },
  theme: null,
  themeId: null,
  claim: null,
  answer: null,
  sources: null,
  keywords: null,
  savedAt: '2026-12-31T10:00:00Z',
  savedBy: 'Persona de ejemplo',
  byAssistant: true,
  ...overrides,
});
const said = {
  theme: 'Control',
  themeId: 'tema',
  claim: 'Bastaría con desenchufarla.',
  answer: 'No basta con eso, por desgracia para todos.',
  sources: null,
  keywords: 'apagar',
};
const translation = (current: Revision, section?: string): Translation => ({
  language: 'ca',
  original: { id: 'original', path: '/riesgos/propuesta', current },
  madeFrom: null,
  translates: false,
  section,
});

describe('what a translation is behind of (ADR-0005 of the repository)', () => {
  it('is words, in every field', () => {
    const now = revision({
      title: 'Nuestra propuesta',
      description: null,
      body: 'Pedimos una pausa mundial.',
      answer: 'No.',
      sources: 'Una.',
    });
    expect(wordChanges(revision(said), now).map(({ what }) => what)).toEqual([
      'title',
      'description',
      'claim',
      'answer',
      'text',
      'sources',
      'keywords',
    ]);
  });

  it('isn’t its picture, its theme, its label, or where its description shows', () => {
    const now = revision({
      descriptionShown: false,
      cover: null,
      authorship: { written: 'ai', translated: 'ai' },
      ...said,
      theme: 'Otro',
      themeId: 'otro',
    });
    expect(wordChanges(revision(said), now)).toEqual([]);
  });
});

describe('a new translation', () => {
  it('starts with the original’s words, without what is the original’s alone', () => {
    const { path, draft } = startOf(translation(revision(), '/ca/riscos'));
    expect(path).toBe('/ca/riscos/la-propuesta');
    expect(draft).toMatchObject({
      title: 'La propuesta',
      cover: null,
      authorship: { written: 'people', translated: null },
      byAssistant: false,
    });
  });

  it('says what is still in Spanish, in every field', () => {
    const page = revision({ ...said, body: '' });
    const started = translation(page);
    expect(stillInSpanish(started, page)).toEqual([said.answer]);
    expect(stillInSpanish(started, { ...page, answer: 'No n’hi ha prou.' })).toEqual([]);
  });
});
