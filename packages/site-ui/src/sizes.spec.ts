import { describe, expect, it } from 'vitest';

import { filledUpTo, outletLogo, percentageIn } from './sizes.js';

describe('percentageIn', () => {
  it('is what a figure says, however it’s written', () => {
    expect(['86 %', '86%', '86\u00A0%', ' 7,5 % ', '0 %', '100 %'].map(percentageIn)).toEqual([
      86, 86, 86, 7.5, 0, 100,
    ]);
  });

  it('is nothing in any other figure, nor over a hundred', () => {
    expect(
      ['86', '3 de 4', '+20 %', '120 %', '1.200', 'el 86 %', '%', ''].map(percentageIn),
    ).toEqual(Array.from({ length: 8 }, () => undefined));
  });
});

describe('filledUpTo', () => {
  it('fills as many people as it says, and the next one by its share', () => {
    expect(filledUpTo(0, 10, 2)).toBe(0);
    expect(filledUpTo(50, 10, 2)).toBe(60);
    expect(filledUpTo(86, 10, 2)).toBeCloseTo(8 * 12 + 6);
    expect(filledUpTo(100, 10, 2)).toBe(120);
  });
});

describe('outletLogo', () => {
  const sized = (width: number, height: number) => {
    const size = outletLogo({ width, height });
    return { width: Number.parseFloat(size.width), height: Number.parseFloat(size.height) };
  };

  it('gives them all the same room, and their own shape', () => {
    for (const [width, height] of [
      [1193, 365],
      [1200, 222],
      [1200, 160],
    ] as const) {
      const size = sized(width, height);
      expect(size.width * size.height).toBeCloseTo(13, 0);
      expect(size.width / size.height).toBeCloseTo(width / height, 0);
    }
  });

  it('keeps a square one, and a very long one, within the line', () => {
    expect(sized(500, 500)).toEqual({ width: 2.75, height: 2.75 });
    expect(sized(2400, 100)).toEqual({ width: 12, height: 0.5 });
  });
});
