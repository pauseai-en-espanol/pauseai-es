import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { describe, expect, it, vi } from 'vitest';

import { siteRefresher } from './refresh.js';

const URL_ = 'http://site.example.svc:3000/api/refresh';
const TOKEN = 'a-site-token-of-more-than-thirty-two-characters';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('the refresh call (content spec §6)', () => {
  it('posts the tags once each, with the shared secret, never following a redirect', async () => {
    const send = vi.fn(async () => new Response(null, { status: 204 }));
    const onFailure = vi.fn();
    siteRefresher({ url: URL_, token: TOKEN, onFailure, fetch: send })([
      'content:/pausa',
      'index:page',
      'content:/pausa',
    ]);
    await settle();
    expect(send).toHaveBeenCalledOnce();
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(URL_);
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('error');
    expect(init.headers).toMatchObject({
      'content-type': 'application/json',
      [SITE_TOKEN_HEADER]: TOKEN,
    });
    expect(JSON.parse(init.body as string)).toEqual({ tags: ['content:/pausa', 'index:page'] });
    expect(onFailure).not.toHaveBeenCalled();
  });

  it('calls nothing for no tags', async () => {
    const send = vi.fn(async () => new Response(null, { status: 204 }));
    siteRefresher({ url: URL_, token: TOKEN, onFailure: vi.fn(), fetch: send })([]);
    await settle();
    expect(send).not.toHaveBeenCalled();
  });

  it('reports a refusal and an unreachable site, without throwing at the caller', async () => {
    const onFailure = vi.fn();
    const refused = siteRefresher({
      url: URL_,
      token: TOKEN,
      onFailure,
      fetch: async () => new Response('no', { status: 401 }),
    });
    const unreachable = siteRefresher({
      url: URL_,
      token: TOKEN,
      onFailure,
      fetch: async () => {
        throw new TypeError('fetch failed');
      },
    });
    expect(() => refused(['redirects'])).not.toThrow();
    expect(() => unreachable(['redirects'])).not.toThrow();
    await settle();
    expect(onFailure).toHaveBeenCalledTimes(2);
    const reported = onFailure.mock.calls.map(([error]) => String(error)).sort();
    expect(reported).toEqual([
      'Error: The site answered 401 to a refresh',
      'TypeError: fetch failed',
    ]);
  });
});
