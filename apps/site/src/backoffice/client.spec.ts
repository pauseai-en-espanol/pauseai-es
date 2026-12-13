import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BackofficeError, publishedContent, publishedIndex, redirectFrom } from './client';

const TOKEN = 'a-site-token-of-more-than-thirty-two-characters';
const PAGE = {
  kind: 'page',
  path: '/pausa',
  title: '¿Por qué pausar la IA avanzada?',
  description: null,
  body: 'Texto.',
  happenedOn: null,
  byline: null,
  publishedAt: '2026-12-13T10:00:00+01:00',
};

const answer = (status: number, body?: unknown) =>
  vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status }));

describe('the backoffice’s site routes (content spec §6)', () => {
  beforeEach(() => {
    vi.stubEnv('BACKOFFICE_URL', 'http://api.example.test:3004');
    vi.stubEnv('SITE_TOKEN', TOKEN);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('reads a page with the shared secret, cached under the backoffice’s tag for its address', async () => {
    const fetch = answer(200, PAGE);
    vi.stubGlobal('fetch', fetch);
    expect(await publishedContent('/pausa')).toEqual(PAGE);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit & { next: unknown }];
    expect(String(url)).toBe('http://api.example.test:3004/site/content?path=%2Fpausa');
    expect(init.headers).toMatchObject({ [SITE_TOKEN_HEADER]: TOKEN });
    expect(init.redirect).toBe('error');
    expect(init.next).toEqual({ tags: ['content:/pausa'], revalidate: 3600 });
  });

  it('takes a 404 as nothing published, and refuses an answer that isn’t what the site reads', async () => {
    vi.stubGlobal('fetch', answer(404, { error: 'notFound' }));
    expect(await publishedContent('/no-existe')).toBeUndefined();
    vi.stubGlobal('fetch', answer(200, { ...PAGE, body: 3 }));
    await expect(publishedContent('/pausa')).rejects.toBeInstanceOf(BackofficeError);
    vi.stubGlobal('fetch', answer(200, { ...PAGE, path: 'javascript:alert(1)' }));
    await expect(publishedContent('/pausa')).rejects.toBeInstanceOf(BackofficeError);
  });

  it('fails, never guessing, when the backoffice errs or the site isn’t configured', async () => {
    vi.stubGlobal('fetch', answer(500, { error: 'unexpected' }));
    await expect(publishedIndex('page')).rejects.toThrow('answered 500 for /site/index');
    vi.stubEnv('SITE_TOKEN', '');
    await expect(publishedIndex('page')).rejects.toThrow('BACKOFFICE_URL and SITE_TOKEN');
  });

  it('reads a kind’s index and finds where an old address leads', async () => {
    const { body: _, ...entry } = PAGE;
    vi.stubGlobal('fetch', answer(200, { items: [entry] }));
    expect(await publishedIndex('page')).toEqual([entry]);
    vi.stubGlobal('fetch', answer(200, { redirects: [{ from: '/antigua', to: '/pausa' }] }));
    expect(await redirectFrom('/antigua')).toBe('/pausa');
    expect(await redirectFrom('/otra')).toBeUndefined();
  });
});
