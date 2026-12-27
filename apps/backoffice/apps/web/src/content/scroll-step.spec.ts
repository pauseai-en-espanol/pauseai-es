import { describe, expect, it } from 'vitest';

import { scrollStep } from './scroll-step';

describe('scrollStep', () => {
  it('leaves the page still away from the edges', () => {
    expect(Math.abs(scrollStep(500, 1000))).toBe(0);
    expect(Math.abs(scrollStep(64, 1000))).toBe(0);
    expect(Math.abs(scrollStep(936, 1000))).toBe(0);
  });

  it('goes a pixel at a time where the edge starts, so a thing there can be dropped on', () => {
    expect(scrollStep(939, 1000)).toBe(1);
    expect(scrollStep(61, 1000)).toBe(-1);
  });

  it('goes faster the nearer the edge, and no faster past it', () => {
    expect(scrollStep(990, 1000)).toBeGreaterThan(scrollStep(960, 1000));
    expect(scrollStep(1000, 1000)).toBe(16);
    expect(scrollStep(1200, 1000)).toBe(16);
    expect(scrollStep(-30, 1000)).toBe(-16);
  });
});
