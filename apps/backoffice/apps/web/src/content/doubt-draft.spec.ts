import { describe, expect, it } from 'vitest';

import { doubtMissing, doubtOf, draftOf, wordCount } from './doubt-draft';

const doubt = { theme: 'Control', claim: null, answer: 'No basta.', sources: null, keywords: 'x' };

describe('a doubt as it’s written (content spec §3d)', () => {
  it('is what was saved, and saves the same', () => {
    expect(draftOf(null)).toEqual({ theme: '', claim: '', answer: '', sources: '', keywords: '' });
    expect(doubtOf(draftOf(doubt))).toEqual(doubt);
    expect(doubtOf({ ...draftOf(doubt), claim: ' Eso. ', keywords: '  ' })).toEqual({
      ...doubt,
      claim: 'Eso.',
      keywords: null,
    });
  });

  it('says the first thing it lacks', () => {
    const draft = draftOf(doubt);
    expect(doubtMissing(draft)).toBeUndefined();
    expect(doubtMissing({ ...draft, theme: ' ', answer: '' })).toBe('theme');
    expect(doubtMissing({ ...draft, theme: 'Uno, dos' })).toBe('themeForm');
    expect(doubtMissing({ ...draft, answer: ' ' })).toBe('answer');
  });

  it('counts the words of an answer', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount(' Tres palabras,\n solo. ')).toBe(3);
  });
});
