import { describe, expect, it } from 'vitest';

import { fromMadridField, toMadridField } from './madrid-time';

describe('a date and time field in Madrid’s time', () => {
  it('reads and writes the same instant in winter and in summer', () => {
    expect(fromMadridField('2026-12-27T18:30')).toBe('2026-12-27T17:30:00.000Z');
    expect(fromMadridField('2026-07-01T00:15')).toBe('2026-06-30T22:15:00.000Z');
    expect(toMadridField('2026-12-27T17:30:00.000Z')).toBe('2026-12-27T18:30');
    expect(toMadridField('2026-06-30T22:15:00.000Z')).toBe('2026-07-01T00:15');
  });

  it('takes the first of the hour the clocks repeat, and the next of the one they skip', () => {
    // 25 October 2026, 3:00 becomes 2:00; 28 March 2027, 2:00 becomes 3:00.
    expect(fromMadridField('2026-10-25T02:30')).toBe('2026-10-25T00:30:00.000Z');
    expect(fromMadridField('2027-03-28T02:30')).toBe('2027-03-28T01:30:00.000Z');
  });

  it('refuses what isn’t a date and time', () => {
    for (const text of ['', '2026-12-27', '2026-13-40T10:00', 'ayer']) {
      expect(fromMadridField(text)).toBeUndefined();
    }
  });
});
