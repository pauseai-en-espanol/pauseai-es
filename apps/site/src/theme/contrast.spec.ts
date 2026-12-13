import { describe, expect, it } from 'vitest';

import { legacyColors as c } from './preset';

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

describe('the legacy colours, as the site pairs them (WCAG 2.2 AA)', () => {
  it.each([
    ['text on the page', c.text, c.background],
    ['links on the page', c.link, c.background],
    ['secondary text on the page', c.muted, c.background],
    ['text and links in an info box', c.text, c.subtle],
    ['a call to action’s words on the orange', c.text, c.brand],
  ])('%s reads at 4.5:1 or more', (_, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the current site’s link orange off the info box, where it doesn’t', () => {
    expect(contrast(c.link, c.subtle)).toBeLessThan(4.5);
  });
});
