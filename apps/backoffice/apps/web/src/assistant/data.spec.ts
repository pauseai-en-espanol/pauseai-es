import { describe, expect, it } from 'vitest';

import { parseAssistantKeys } from './data';

describe('parseAssistantKeys', () => {
  it('takes the list the API gives, and nothing more of each', () => {
    const key = {
      id: 'una-clave',
      name: 'Portátil',
      createdAt: '2026-12-27T08:00:00.000Z',
      expiresAt: '2027-03-27T08:00:00.000Z',
      expired: false,
      lastUsedAt: null,
    };
    expect(parseAssistantKeys({ keys: [{ ...key, sobra: true }] })).toEqual([key]);
    expect(parseAssistantKeys({ keys: [] })).toEqual([]);
  });

  it('refuses anything else, so the page never shows half an answer', () => {
    expect(parseAssistantKeys(undefined)).toBeUndefined();
    expect(parseAssistantKeys({ keys: 'no' })).toBeUndefined();
    expect(parseAssistantKeys({ keys: [{ id: 'una-clave', name: 'Portátil' }] })).toBeUndefined();
  });
});
