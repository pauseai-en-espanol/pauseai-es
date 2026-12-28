import { describe, expect, it } from 'vitest';

import { altOf, imageSource, isUndescribed, searchImages, thumbnailUrl } from './library';

const image = (id: string, alt: string, width = 1200) => ({ id, alt, width, height: 800 });
const IMAGES = [image('a', 'Una protesta en Málaga'), image('b', 'El logotipo'), image('c', '')];
const ids = (query: string) => searchImages(IMAGES, query).map(({ id }) => id);

describe('the library of pictures', () => {
  it('is looked through by what is seen in each, whatever the accents and the capitals', () => {
    expect(ids('')).toEqual(['a', 'b', 'c']);
    expect(ids('  malaga PROTESTA ')).toEqual(['a']);
    expect(ids('malaga logotipo')).toEqual([]);
  });

  it('gives a picture where the API has it, the smallest for a list', () => {
    expect(thumbnailUrl(image('a', ''))).toBe('/api/images/a/480');
    expect(thumbnailUrl(image('a', '', 200))).toBe('/api/images/a/200');
    expect(imageSource(IMAGES, 'a')).toMatchObject({ alt: 'Una protesta en Málaga', width: 1200 });
    expect(imageSource(IMAGES, 'a')?.src(960)).toBe('/api/images/a/960');
    expect(imageSource(IMAGES, 'z')).toBeUndefined();
  });

  it('wants what is seen in it said, or that there’s nothing to say', () => {
    expect(isUndescribed({ alt: '  ', isDecorative: false })).toBe(true);
    expect(isUndescribed({ alt: '', isDecorative: true })).toBe(false);
    expect(altOf({ alt: ' Un cartel ', isDecorative: false })).toBe('Un cartel');
    // What was typed before saying it only decorates.
    expect(altOf({ alt: 'Un cartel', isDecorative: true })).toBe('');
  });
});
