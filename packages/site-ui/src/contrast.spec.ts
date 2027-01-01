import { describe, expect, it } from 'vitest';

import { siteColors as c, photoVeil } from './colors.js';

/** WCAG 2.2's contrast ratio between two #rrggbb colours. */
const contrast = (a: string, b: string): number => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
      return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};

/** A veil of the ink's over the whitest photo there could be. */
const veiled = (amount: number): string =>
  `#${[1, 3, 5]
    .map((at) => {
      const ink = Number.parseInt(c.text.slice(at, at + 2), 16);
      return Math.round(ink * amount + 255 * (1 - amount))
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;

describe('the colours, as the site pairs them (WCAG 2.2 AA)', () => {
  it.each([
    ['text on the page', c.text, c.background],
    ['text on a sheet', c.text, c.surface],
    ['links on the page', c.link, c.background],
    ['links on a sheet', c.link, c.surface],
    ['links in an info box', c.link, c.subtle],
    ['text in an info box', c.text, c.subtle],
    ['secondary text on the page', c.muted, c.background],
    ['secondary text on a sheet', c.muted, c.surface],
    ['a button’s words on the orange', c.text, c.brand],
    ['words on ink', c.surface, c.text],
    ['orange words on ink', c.brand, c.text],
  ])('%s reads at 4.5:1 or more', (_, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['the page', c.background],
    ['a sheet', c.surface],
    ['a piece of code', c.subtle],
  ])('a scroll bar is told from %s', (_, background) => {
    expect(contrast(c.scroll, background)).toBeGreaterThanOrEqual(3);
  });

  it('reads at 4.5:1 or more over any photo, and so does whose it is', () => {
    for (const amount of [photoVeil.start, photoVeil.words, photoVeil.credit]) {
      expect(contrast(c.surface, veiled(amount))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('shows the focus ring at 3:1 or more on every light surface', () => {
    for (const surface of [c.background, c.surface, c.subtle]) {
      expect(contrast(c.link, surface)).toBeGreaterThanOrEqual(3);
    }
  });
});
