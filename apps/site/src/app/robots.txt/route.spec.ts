import { afterEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

describe('robots.txt', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('lets search engines in on the live site, and keeps them out of a preview', async () => {
    expect(await GET().text()).toBe('User-agent: *\nAllow: /\n');
    vi.stubEnv('SITE_NOINDEX', 'true');
    expect(await GET().text()).toBe('User-agent: *\nDisallow: /\n');
  });
});
