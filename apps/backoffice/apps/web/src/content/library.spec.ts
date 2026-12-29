import { describe, expect, it } from 'vitest';

import {
  altOf,
  creditAs,
  imageSource,
  isUndescribed,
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

  it('takes whose it is as it’s written, with somewhere to find them or not', () => {
    const credit = { text: 'Foto: Persona de ejemplo', url: 'https://ejemplo.test/persona' };
    expect(wrongIn(creditAs(credit))).toBeUndefined();
    expect(wrongIn(creditAs(null))).toBeUndefined();
    expect(wrongIn({ text: '', url: credit.url })).toBe('credit');
    expect(wrongIn({ text: credit.text, url: 'ejemplo.test' })).toBe('creditUrl');
  });

  it('wants what is seen in it said, or that there’s nothing to say', () => {
    expect(isUndescribed({ alt: '  ', isDecorative: false })).toBe(true);
    expect(isUndescribed({ alt: '', isDecorative: true })).toBe(false);
    expect(altOf({ alt: ' Un cartel ', isDecorative: false })).toBe('Un cartel');
    // What was typed before saying it only decorates.
    expect(altOf({ alt: 'Un cartel', isDecorative: true })).toBe('');
  });
});
