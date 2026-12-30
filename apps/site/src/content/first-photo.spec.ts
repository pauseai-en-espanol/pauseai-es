import type { ShownHomeBlock } from '@backoffice/domain/home';

import { describe, expect, it } from 'vitest';

import { fromAnyPhoto } from './first-photo';

const photo = (name: string) => ({ image: `imagen:${name}`, x: 50, y: 50 });
const photos = (...names: string[]): ShownHomeBlock => ({
  type: 'photos',
  photos: names.map(photo),
  seconds: 6,
});
const hero: ShownHomeBlock = { type: 'hero', kicker: '', title: 'Hola', lead: '', buttons: [] };

describe('fromAnyPhoto', () => {
  it('begins with any of the photos, each as likely, and keeps them in their order', () => {
    const blocks = [photos('a', 'b', 'c', 'd'), hero];
    const starts = [0, 0.26, 0.5, 0.999].map((at) => fromAnyPhoto(blocks, () => at));
    expect(starts).toEqual([
      [photos('a', 'b', 'c', 'd'), hero],
      [photos('b', 'c', 'd', 'a'), hero],
      [photos('c', 'd', 'a', 'b'), hero],
      [photos('d', 'a', 'b', 'c'), hero],
    ]);
    // What the backoffice gave is kept for the next visit as it was.
    expect(blocks).toEqual([photos('a', 'b', 'c', 'd'), hero]);
  });

  it('leaves alone one photo, none, and every other block', () => {
    for (const block of [photos('a'), photos(), hero]) {
      expect(fromAnyPhoto([block], () => 0.999)).toEqual([block]);
    }
  });
});
