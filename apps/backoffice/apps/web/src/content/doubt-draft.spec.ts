import { describe, expect, it } from 'vitest';

import { doubtMissing, doubtOf, draftOf, themeIn, wordCount } from './doubt-draft';

const page = (id: string, ...themes: string[]) => ({
  id,
  path: `/${id}`,
  title: id,
  themes: themes.map((name) => ({ id: `${id}-${name}`, name })),
});
const PAGES = [page('dudas', 'Control', 'Reglas'), page('preguntas', 'Control')];
const doubt = {
  theme: 'Control',
  themeId: 'preguntas-Control',
  claim: null,
  answer: 'No basta.',
  sources: null,
  keywords: 'x',
};

describe('a doubt as it’s written (content spec §3d)', () => {
  it('is what was saved, and saves the same', () => {
    expect(Object.values(draftOf(null, PAGES)).join('')).toBe('');
    expect(doubtOf(draftOf(doubt, PAGES))).toEqual(doubt);
    expect(doubtOf({ ...draftOf(doubt, PAGES), claim: ' Eso. ', keywords: '  ' })).toEqual({
      ...doubt,
      claim: 'Eso.',
      keywords: null,
    });
  });

  it('is under its theme as it’s called now, and under none once that one is gone', () => {
    expect(draftOf({ ...doubt, theme: 'El de antes' }, PAGES).theme).toBe('Control');
    const lost = draftOf({ ...doubt, themeId: 'otro' }, PAGES);
    expect([lost.theme, lost.themeId, doubtMissing(lost)]).toEqual(['', '', 'theme']);
    expect(themeIn(PAGES, 'preguntas-Control')?.page.id).toBe('preguntas');
    expect(themeIn(PAGES, null)).toBeUndefined();
  });

  it('says the first thing it lacks', () => {
    const draft = draftOf(doubt, PAGES);
    expect(doubtMissing(draft)).toBeUndefined();
    expect(doubtMissing({ ...draft, themeId: '', answer: '' })).toBe('theme');
    expect(doubtMissing({ ...draft, answer: ' ' })).toBe('answer');
  });

  it('counts the words of an answer', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount(' Tres palabras,\n solo. ')).toBe(3);
  });
});
