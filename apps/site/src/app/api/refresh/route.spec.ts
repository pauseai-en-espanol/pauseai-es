import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('next/cache', () => ({ revalidateTag }));
const after = vi.hoisted(() => vi.fn());
vi.mock('next/server', () => ({ after }));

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
  });

  it('expires at once each tag the backoffice names, once', async () => {
    const answer = await refresh({
      tags: [
        'content:/pausa',
        'index:page',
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
      ['index:page', { expire: 0 }],
      ['redirects', { expire: 0 }],
      ['navigation', { expire: 0 }],
      ['home', { expire: 0 }],
      ['notice', { expire: 0 }],
    ]);
  });

  it('expires them again a moment later, for a visit that was being served', async () => {
    vi.useFakeTimers();
    expect((await refresh({ tags: ['index:doubt', 'content:/dudas'] })).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    const later = after.mock.calls[0]?.[0]();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1_000);
    await later;
    expect(revalidateTag.mock.calls.slice(2)).toEqual([
      ['index:doubt', { expire: 0 }],
      ['content:/dudas', { expire: 0 }],
    ]);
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
      { tags: ['index:event'] },
      { tags: ['/pausa'] },
      { tags: ['redirects'], more: true },
    ]) {
      expect((await refresh(body)).status).toBe(400);
    }
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });
});
