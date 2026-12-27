import { afterEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

describe('robots.txt', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('lets search engines in on the live site, and keeps them out of a preview', async () => {
    expect(await GET().text()).toBe('User-agent: *\nAllow: /\n');
    vi.stubEnv('SITE_NOINDEX', 'true');
    const preview = await GET().text();
    expect(preview.endsWith('\n\nUser-agent: *\nDisallow: /\n')).toBe(true);
    // Who draws a shared link's card, and nobody who indexes.
    expect(preview).toContain('User-agent: Twitterbot\n');
    expect(preview).toContain('User-agent: facebookexternalhit\n');
    expect(preview).not.toMatch(/google|bing/iu);
  });
});
