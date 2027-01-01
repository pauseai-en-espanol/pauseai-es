import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('next/cache', () => ({ revalidateTag }));
const after = vi.hoisted(() => vi.fn());
vi.mock('next/server', () => ({ after }));
const readEverything = vi.hoisted(() => vi.fn<() => Promise<void>>(async () => undefined));
vi.mock('@/backoffice/client', () => ({ readEverything }));
vi.mock('@/search/search', () => ({ prepareSearch: () => Promise.resolve() }));

const { POST } = await import('./route');

const TOKEN = 'a-site-token-of-more-than-thirty-two-characters';
const refresh = (body: unknown, token: string | null = TOKEN) =>
  POST(
    new Request('http://site.example.test/api/refresh', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token === null ? {} : { [SITE_TOKEN_HEADER]: token }),
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

describe('the refresh call (content spec §6)', () => {
  beforeEach(() => vi.stubEnv('SITE_TOKEN', TOKEN));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
    revalidateTag.mockClear();
    after.mockClear();
    readEverything.mockClear();
  });

  it('expires at once each tag the backoffice names, once', async () => {
    const answer = await refresh({
      tags: [
        'content:/pausa',
        'pages',
        'redirects',
        'navigation',
        'home',
        'notice',
        'content:/pausa',
      ],
    });
    expect(answer.status).toBe(204);
    expect(revalidateTag.mock.calls).toEqual([
      ['content:/pausa', { expire: 0 }],
      ['pages', { expire: 0 }],
      ['redirects', { expire: 0 }],
      ['navigation', { expire: 0 }],
      ['home', { expire: 0 }],
      ['notice', { expire: 0 }],
    ]);
  });

  it('expires them again a moment later, for a visit that was being served', async () => {
    vi.useFakeTimers();
    expect((await refresh({ tags: ['pages', 'content:/dudas'] })).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    const later = after.mock.calls[0]?.[0]();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(readEverything).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1_000);
    await later;
    expect(revalidateTag.mock.calls.slice(2)).toEqual([
      ['pages', { expire: 0 }],
      ['content:/dudas', { expire: 0 }],
    ]);
    // Then what is shown now is read, for the pictures' copies to be its own.
    expect(readEverything).toHaveBeenCalledOnce();
    expect(readEverything.mock.invocationCallOrder[0]).toBeGreaterThan(
      revalidateTag.mock.invocationCallOrder[3] ?? Infinity,
    );
  });

  it('is done all the same when what is shown can’t be read', async () => {
    vi.useFakeTimers();
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    readEverything.mockRejectedValueOnce(new Error('fetch failed'));
    await refresh({ tags: ['home'] });
    const later = after.mock.calls[0]?.[0]();
    await vi.advanceTimersByTimeAsync(3_000);
    await expect(later).resolves.toBeUndefined();
    expect(said).toHaveBeenCalledOnce();
  });

  it('answers as if it weren’t there without the secret, or before the site has one', async () => {
    expect((await refresh({ tags: ['redirects'] }, null)).status).toBe(404);
    expect((await refresh({ tags: ['redirects'] }, `${TOKEN}x`)).status).toBe(404);
    vi.stubEnv('SITE_TOKEN', '');
    expect((await refresh({ tags: ['redirects'] }, '')).status).toBe(404);
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });

  it('refuses anything but the backoffice’s tags', async () => {
    for (const body of [
      'no es JSON',
      {},
      { tags: [] },
      { tags: ['content:/Pausa'] },
      { tags: ['index:page'] },
      { tags: ['/pausa'] },
      { tags: ['redirects'], more: true },
    ]) {
      expect((await refresh(body)).status).toBe(400);
    }
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });
});
