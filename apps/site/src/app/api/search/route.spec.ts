import { beforeEach, describe, expect, it, vi } from 'vitest';

const quickSearch = vi.hoisted(() => vi.fn<(...asked: unknown[]) => Promise<unknown>>());
vi.mock('@/search/quick', () => ({ quickSearch }));
vi.mock('@/search/search', () => ({ LONGEST_QUERY: 100 }));
vi.mock('@/content/shown-language', () => ({
  // Offered in Catalan alone.
  shownLanguage: async (language: string) => (language === 'ca' ? 'ca' : 'es'),
}));

const { POST } = await import('./route');
const ask = (body: unknown) =>
  POST(
    new Request('http://site.example.test/api/search', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

describe('what is found while somebody types (content spec §6)', () => {
  beforeEach(() => quickSearch.mockReset());

  it('is answered in the language asked for, and kept by nobody', async () => {
    quickSearch.mockResolvedValue({ total: 1, groups: [] });
    const answer = await ask({ query: 'pausa', language: 'ca' });
    expect(answer.status).toBe(200);
    expect(answer.headers.get('cache-control')).toBe('no-store');
    expect(await answer.json()).toEqual({ total: 1, groups: [] });
    expect(quickSearch).toHaveBeenCalledWith('pausa', 'ca', expect.anything());
  });

  it('is in Spanish where the site isn’t offered in that one', async () => {
    quickSearch.mockResolvedValue(undefined);
    expect(await (await ask({ query: 'a', language: 'eu' })).json()).toEqual({
      total: 0,
      groups: [],
    });
    expect(quickSearch).toHaveBeenCalledWith('a', 'es', expect.anything());
  });

  it('is refused for what the site doesn’t ask', async () => {
    for (const body of [
      'x',
      {},
      { query: 'x'.repeat(101), language: 'es' },
      { query: 'pausa', language: 'fr' },
      { query: 'pausa', language: 'es', more: 1 },
    ]) {
      expect((await ask(body)).status).toBe(400);
    }
    expect(quickSearch).not.toHaveBeenCalled();
  });
});
