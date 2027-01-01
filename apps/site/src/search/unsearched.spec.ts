import { describe, expect, it } from 'vitest';

import { unsearched } from './unsearched';

describe('an address the analytics are told of', () => {
  it('has nothing of what was looked for', () => {
    expect(unsearched('https://example.org/buscar?q=despido&en=riesgos')).toBe(
      'https://example.org/buscar?en=riesgos',
    );
    expect(unsearched('https://example.org/ca/cerca?q=feina')).toBe('https://example.org/ca/cerca');
  });

  it('is as it was otherwise, and if it isn’t one', () => {
    for (const address of ['https://example.org/riesgos?utm_source=boletin#a', '', 'otra cosa']) {
      expect(unsearched(address)).toBe(address);
    }
  });
});
