import type { SiteLanguage } from '@backoffice/domain/languages';

import { soughtIn } from '@backoffice/domain/search';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const wordStems = vi.hoisted(() =>
  vi.fn<(language: SiteLanguage, words: readonly string[]) => Promise<(string | null)[]>>(),
);
vi.mock('@/backoffice/client', () => ({ wordStems }));

const { learn, withFamilies } = await import('./dictionary');

const STEMS: Record<string, string> = {
  regulación: 'regul',
  regula: 'regul',
  regular: 'regul',
  milenios: 'mil',
  mil: 'mil',
  donar: 'don',
  dona: 'don',
};
const dictionary = async (_: SiteLanguage, words: readonly string[]) =>
  words.map((word) => STEMS[word] ?? null);
const related = async (query: string, language: SiteLanguage = 'es') =>
  (await withFamilies(language, soughtIn(query))).map((one) => [...one.related].toSorted());

describe('the words of a family, by the database’s dictionary (content spec §6)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-01-01T10:00:00Z') });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    wordStems.mockReset();
    wordStems.mockImplementation(dictionary);
    (globalThis as { siteWords?: unknown }).siteWords = undefined;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('are those of the site that come down to the same', async () => {
    expect(await learn('es', ['regulación', 'regula', 'donar', 'pausa'])).toBe(true);
    expect(await related('regular')).toEqual([['regula', 'regulacion']]);
    expect(await related('dona')).toEqual([['donar']]);
    expect(await related('pausa')).toEqual([[]]);
  });

  it('are the same however it’s typed: without its accent too, which the dictionary doesn’t know', async () => {
    await learn('es', ['regulación', 'regula']);
    expect(await related('regulacion')).toEqual([['regula', 'regulacion']]);
  });

  it('aren’t those a long word leaves too little of', async () => {
    await learn('es', ['milenios']);
    expect(await related('mil')).toEqual([[]]);
  });

  it('are each language’s own', async () => {
    await learn('ca', ['regula']);
    expect(await related('regular', 'es')).toEqual([[]]);
    expect(await related('regular', 'ca')).toEqual([['regula']]);
  });

  it('are asked about once each, few at a time, and no address nor number is', async () => {
    const many = Array.from(
      { length: 2_000 },
      (_, index) =>
        `palabra${String(index).replaceAll(/\d/gu, (digit) => 'abcdefghij'[Number(digit)] ?? '')}`,
    );
    await learn('es', [...many, ...many, '2027', 'a'.repeat(61)]);
    expect(wordStems.mock.calls.map(([, words]) => words.length)).toEqual([1_500, 500]);
    await learn('es', [...many, 'otra']);
    expect(wordStems.mock.lastCall).toEqual(['es', ['otra']]);
  });

  it('don’t keep what somebody looks for', async () => {
    await learn('es', ['regula']);
    await related('regular');
    await learn('es', ['regulación']);
    expect(await related('regula')).toEqual([['regula', 'regulacion']]);
  });

  it('are none while the backoffice doesn’t answer, which it’s asked again after a while', async () => {
    wordStems.mockRejectedValue(new Error('fetch failed'));
    expect(await learn('es', ['regula'])).toBe(false);
    expect(await related('regular')).toEqual([[]]);
    expect(await learn('es', ['regula'])).toBe(false);
    expect(wordStems).toHaveBeenCalledOnce();

    wordStems.mockImplementation(dictionary);
    vi.advanceTimersByTime(30_000);
    expect(await learn('es', ['regula'])).toBe(true);
    expect(await related('regular')).toEqual([['regula']]);
  });
});
