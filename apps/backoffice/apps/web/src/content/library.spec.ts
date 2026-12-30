import { describe, expect, it } from 'vitest';

import {
  altOf,
  coverSource,
  creditAs,
  creditSaid,
  imageSource,
  isUndescribed,
  maxName,
  searchImages,
  thumbnailUrl,
  wrongIn,
} from './library';

const image = (id: string, alt: string, width = 1200) => ({
  id,
  alt,
  width,
  height: 800,
  credit: id === 'b' ? { text: 'Dibujo: Persona de ejemplo', url: null } : null,
});
const WORDS = { photo: 'Foto', illustration: 'Ilustración', source: 'Fuente', none: 'Ninguna' };
const IMAGES = [image('a', 'Una protesta en Málaga'), image('b', 'El logotipo'), image('c', '')];
const ids = (query: string) => searchImages(IMAGES, query).map(({ id }) => id);

describe('the library of pictures', () => {
  it('is looked through by what is seen in each, whatever the accents and the capitals', () => {
    expect(ids('')).toEqual(['a', 'b', 'c']);
    expect(ids('  malaga PROTESTA ')).toEqual(['a']);
    expect(ids('malaga logotipo')).toEqual([]);
  });

  it('is looked through by whose each is too', () => {
    expect(ids('persona ejemplo')).toEqual(['b']);
    expect(ids('logotipo dibujo')).toEqual(['b']);
  });

  it('gives a picture where the API has it, the smallest for a list', () => {
    expect(thumbnailUrl(image('a', ''))).toBe('/api/images/a/480');
    expect(thumbnailUrl(image('a', '', 200))).toBe('/api/images/a/200');
    expect(imageSource(IMAGES, 'a')).toMatchObject({ alt: 'Una protesta en Málaga', width: 1200 });
    expect(imageSource(IMAGES, 'a')?.src(960)).toBe('/api/images/a/960');
    expect(imageSource(IMAGES, 'z')).toBeUndefined();
  });

  it('gives a page’s cover with its picture, and none without it', () => {
    expect(coverSource(IMAGES, { id: 'a', x: 10, y: 90 })).toMatchObject({
      alt: 'Una protesta en Málaga',
      x: 10,
      y: 90,
    });
    expect(coverSource(IMAGES, { id: 'z', x: 10, y: 90 })).toBeNull();
    expect(coverSource(IMAGES, null)).toBeNull();
  });

  it('takes whose it is with a word before their name, chosen, and gives it as it’s read', () => {
    const credit = { text: 'Foto: Persona de ejemplo', url: 'https://ejemplo.test/persona' };
    const draft = creditAs(credit, WORDS);
    expect(draft).toEqual({ word: 'photo', name: 'Persona de ejemplo', url: credit.url });
    expect(creditSaid(draft, WORDS)).toEqual(credit);
    expect(creditSaid({ ...draft, word: 'source' }, WORDS).text).toBe('Fuente: Persona de ejemplo');
    expect(creditSaid({ ...draft, name: '  ' }, WORDS).text).toBe('');
    // A new one is a photo until someone says otherwise.
    expect(creditAs(null, WORDS)).toEqual({ word: 'photo', name: '', url: '' });
  });

  it('gives back what starts with another word as it was', () => {
    for (const text of ['Dibujo: Persona de ejemplo', '© Agencia de ejemplo', 'Fotógrafa: una']) {
      const draft = creditAs({ text, url: null }, WORDS);
      expect(draft).toEqual({ word: 'none', name: text, url: '' });
      expect(creditSaid(draft, WORDS)).toEqual({ text, url: '' });
    }
  });

  it('doesn’t say the word twice to whoever types it too, and theirs is the one that counts', () => {
    const draft = { word: 'source', name: ' foto: Persona de ejemplo ', url: '' } as const;
    expect(creditSaid(draft, WORDS).text).toBe('Foto: Persona de ejemplo');
    expect(creditSaid({ ...draft, name: 'Foto:' }, WORDS).text).toBe('');
  });

  it('says which of whose it is can’t be kept', () => {
    const draft = { word: 'photo', name: 'Persona de ejemplo', url: '' } as const;
    expect(wrongIn(draft, WORDS)).toBeUndefined();
    expect(wrongIn(creditAs(null, WORDS), WORDS)).toBeUndefined();
    expect(wrongIn({ ...draft, name: '', url: 'https://ejemplo.test' }, WORDS)).toBe('credit');
    expect(wrongIn({ ...draft, url: 'ejemplo.test' }, WORDS)).toBe('creditUrl');
    // The longest name that fits the field is kept whatever goes before it.
    const name = 'a'.repeat(maxName(WORDS));
    for (const word of ['photo', 'illustration', 'source', 'none'] as const) {
      expect(wrongIn({ word, name, url: '' }, WORDS)).toBeUndefined();
    }
    expect(wrongIn({ word: 'illustration', name: `${name}a`, url: '' }, WORDS)).toBe('credit');
  });

  it('wants what is seen in it said, or that there’s nothing to say', () => {
    expect(isUndescribed({ alt: '  ', isDecorative: false })).toBe(true);
    expect(isUndescribed({ alt: '', isDecorative: true })).toBe(false);
    expect(altOf({ alt: ' Un cartel ', isDecorative: false })).toBe('Un cartel');
    // What was typed before saying it only decorates.
    expect(altOf({ alt: 'Un cartel', isDecorative: true })).toBe('');
  });
});
