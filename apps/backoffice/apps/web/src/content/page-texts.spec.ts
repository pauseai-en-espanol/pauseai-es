import { describe, expect, it } from 'vitest';

import { draftOf, isSameSaid, saidOf, saysMore, wordCount } from './page-texts';

const THEMES = [
  { id: 'c', name: 'Control' },
  { id: 'r', name: 'Reglas' },
];
const said = {
  theme: 'Control',
  themeId: 'c',
  claim: null,
  answer: 'No basta.',
  sources: null,
  keywords: 'x',
};
const NOTHING = {
  theme: null,
  themeId: null,
  claim: null,
  answer: null,
  sources: null,
  keywords: null,
};

describe('what a page says besides its body, as it’s written (content spec §3d)', () => {
  it('is what was saved, and saves the same', () => {
    expect(Object.values(draftOf(null)).join('')).toBe('');
    expect(saidOf(draftOf(null), THEMES)).toEqual(NOTHING);
    expect(saidOf(draftOf(said), THEMES)).toEqual(said);
    const changed = saidOf({ ...draftOf(said), claim: ' Eso. ', keywords: '  ' }, THEMES);
    expect(changed).toEqual({ ...said, claim: 'Eso.', keywords: null });
    expect(isSameSaid(said, changed)).toBe(false);
  });

  it('is under its theme as it’s called now, and under none where its section hasn’t it', () => {
    const before = { ...said, theme: 'El de antes' };
    expect(saidOf(draftOf(before), THEMES).theme).toBe('Control');
    // A name nobody here wrote is no change of this page's.
    expect(isSameSaid(before, said)).toBe(true);
    expect(saidOf(draftOf({ ...said, themeId: 'otro' }), THEMES)).toEqual({
      ...said,
      theme: null,
      themeId: null,
    });
    expect(saidOf(draftOf(said), []).themeId).toBeNull();
  });

  it('is more than its theme, or nothing', () => {
    expect(saysMore(said)).toBe(true);
    expect(saysMore({ ...NOTHING, theme: 'Control', themeId: 'c' })).toBe(false);
  });

  it('counts the words of an answer', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount(' Tres palabras,\n solo. ')).toBe(3);
  });
});
