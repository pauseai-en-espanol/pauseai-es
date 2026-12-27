import { describe, expect, it } from 'vitest';

import { drawingOf, iconNames } from './icons.js';

describe('the icons’ catalogue', () => {
  it('has the whole free set, brands, solid and regular, each once', () => {
    expect(iconNames.length).toBeGreaterThan(2000);
    expect(new Set(iconNames).size).toBe(iconNames.length);
    for (const style of ['brands/', 'solid/', 'regular/']) {
      expect(iconNames.some((name) => name.startsWith(style))).toBe(true);
    }
  });

  it('draws every one of them, and none it doesn’t have', () => {
    for (const name of iconNames) {
      const drawing = drawingOf(name);
      expect(drawing?.paths.every((path) => path.length > 0)).toBe(true);
      expect(drawing?.width).toBeGreaterThan(0);
    }
    expect(drawingOf('solid/no-hay-tal')).toBeUndefined();
  });

  // The names a footer saved until 2026-12-28 is read with (@backoffice/domain/navigation).
  it.each([
    'solid/envelope',
    'brands/whatsapp',
    'brands/x-twitter',
    'brands/linkedin-in',
    'brands/facebook-f',
  ])('still has %s under that name', (name) => {
    expect(iconNames).toContain(name);
  });
});
