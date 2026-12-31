import { describe, expect, it } from 'vitest';

import {
  completeUrl,
  isPersonalised,
  isValidUrl,
  startingSettings,
  withChanges,
  withDesign,
  withFamily,
  withoutChanges,
} from '../src/settings';

const tee = startingSettings('hinton-tiger-cub', 'es');

describe('startingSettings', () => {
  it("is the orange tee with its language's logo and website", () => {
    expect(tee).toMatchObject({
      familyId: 'es',
      lang: 'es',
      teeChoice: 'orange',
      url: 'https://pauseai.es',
      wordmark: 'PAUSEAI.ES',
    });
    expect(startingSettings('hinton-tiger-cub', 'en')).toMatchObject({
      familyId: 'global',
      url: 'https://pauseai.info',
    });
    expect(isPersonalised(tee)).toBe(false);
  });
});

describe('withDesign', () => {
  it('keeps the tee and starts the text over with another quote', () => {
    const changed = {
      ...tee,
      edits: { 0: 'X' },
      portraitStyle: 'tone' as const,
      short: true,
      teeChoice: 'black' as const,
    };
    expect(withDesign(changed, 'hinton-less-intelligent-things', 'es')).toMatchObject({
      edits: {},
      portraitStyle: 'tone',
      short: false,
      teeChoice: 'black',
    });
  });

  it('changes the logo and the website with the language, unless they were chosen', () => {
    expect(withDesign(tee, tee.slug, 'en')).toMatchObject({
      familyId: 'global',
      url: 'https://pauseai.info',
      wordmark: 'PAUSEAI.INFO',
    });
    const own = withChanges(tee, { url: 'https://example.org' });
    expect(withDesign(own, tee.slug, 'en')).toMatchObject({
      familyId: 'global',
      url: 'https://example.org',
      wordmark: 'EXAMPLE.ORG',
    });
    const global = withFamily(tee, 'global');
    expect(withDesign(global, tee.slug, 'en').familyId).toBe('global');
  });
});

describe('withoutChanges', () => {
  it('undoes "Personalizar" and nothing else', () => {
    const changed = {
      ...withChanges(withFamily(tee, 'global'), { url: 'https://example.org' }),
      edits: { 1: 'X' },
      plain: true,
      portraitStyle: 'halftone' as const,
      short: true,
      teeChoice: 'white' as const,
      tracking: false,
    };
    expect(isPersonalised(changed)).toBe(true);
    const undone = withoutChanges(changed);
    expect(isPersonalised(undone)).toBe(false);
    expect(undone).toEqual({
      ...tee,
      portraitStyle: 'halftone',
      short: true,
      teeChoice: 'white',
    });
  });
});

describe('web addresses', () => {
  it('completes what people type', () => {
    expect(completeUrl(' example.org/grupo ')).toBe('https://example.org/grupo');
    expect(completeUrl('http://example.org')).toBe('http://example.org');
    expect(completeUrl('exam')).toBe('exam');
    expect(completeUrl('')).toBe('');
  });

  it('takes only full web addresses', () => {
    expect(isValidUrl('https://example.org')).toBe(true);
    for (const bad of ['', 'example.org', 'https://example', 'https://', 'mailto:a@example.org']) {
      expect(isValidUrl(bad), bad).toBe(false);
    }
  });
});
