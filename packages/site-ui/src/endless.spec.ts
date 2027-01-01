import { describe, expect, it } from 'vitest';

import { endless, fits, placesAt, toSight } from './endless.js';

const GAP = 40;
const EDGE = 16;
/** Things this wide, one after another. */
const line = (...widths: number[]) =>
  widths.map((width, index) => ({
    at: widths.slice(0, index).reduce((sum, one) => sum + one + GAP, 0),
    width,
  }));

describe('a line without an end', () => {
  it('has nowhere to go while everything fits', () => {
    expect(fits(line(100, 100), 240)).toBe(true);
    expect(fits(line(100, 100), 239)).toBe(false);
    expect(fits([], 100)).toBe(true);
  });

  it('starts as the page has it', () => {
    const things = line(200, 200, 200, 200);
    expect(placesAt(endless(things, GAP, 500, EDGE), 0, EDGE)).toEqual([0, 240, 480, 720]);
  });

  it('brings in at one end what has gone out at the other, either way, and is then as it was', () => {
    const way = endless(line(200, 200, 200, 200), GAP, 500, EDGE);
    expect(way.around).toBe(960);
    expect(placesAt(way, 215, EDGE)).toEqual([-215, 25, 265, 505]);
    expect(placesAt(way, 217, EDGE)).toEqual([743, 23, 263, 503]);
    expect(placesAt(way, -240, EDGE)).toEqual([240, 480, 720, 0]);
    expect(placesAt(way, 960, EDGE)).toEqual(placesAt(way, 0, EDGE));
  });

  it('never shows one coming in where there is a hole, however barely they don’t fit', () => {
    for (const width of [300, 500, 659, 660, 679]) {
      const way = endless(line(200, 120, 160, 80), GAP, width, EDGE);
      for (let gone = 0; gone < way.around; gone += 1) {
        const before = placesAt(way, gone, EDGE);
        const after = placesAt(way, gone + 1, EDGE);
        for (const [index, place] of after.entries()) {
          // It goes on by one, or it's moved while nobody sees it.
          const isOut = place >= width + EDGE - 1;
          expect(place === (before[index] ?? 0) - 1 || isOut, `${width} ${gone}`).toBe(true);
        }
      }
    }
  });

  it('puts them evenly further apart where they barely don’t fit', () => {
    const way = endless(line(200, 120, 160, 80), GAP, 679, EDGE);
    expect(way.around).toBe(679 + 2 * EDGE + 200);
    const apart = way.things.map(({ at, width }, index) => {
      const next = way.things[index + 1]?.at ?? way.around;
      return Math.round((next - at - width) * 100) / 100;
    });
    expect(new Set(apart).size).toBe(1);
    expect(apart[0]).toBeGreaterThan(GAP);
  });

  it('goes as far as it takes to see the one the keyboard is on', () => {
    expect(toSight(100, 200, 500)).toBe(0);
    expect(toSight(-50, 200, 500)).toBe(-50);
    expect(toSight(400, 200, 500)).toBe(100);
    // Wider than what there is to see it in: from its start.
    expect(toSight(20, 600, 500)).toBe(20);
  });
});
