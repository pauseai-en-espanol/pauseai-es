import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { proxy } from './proxy';

const policy = () => proxy().headers.get('content-security-policy')?.split('; ') ?? [];

describe('what every answer carries', () => {
  beforeEach(() => {
    vi.stubEnv('ANALYTICS_URL', '');
    vi.stubEnv('ANALYTICS_DOMAIN', '');
    vi.stubEnv('SITE_NOINDEX', '');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('lets a page load and speak to its own origin alone, and Global’s join form', () => {
    expect(policy()).toEqual(
      expect.arrayContaining([
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "connect-src 'self'",
        'frame-src https://pauseai.info',
        "object-src 'none'",
        "frame-ancestors 'none'",
      ]),
    );
  });

  it('lets a page speak to the analytics too, where there are, and load nothing of theirs', () => {
    vi.stubEnv('ANALYTICS_URL', 'https://visitas.example.org');
    vi.stubEnv('ANALYTICS_DOMAIN', 'preview.example.org');
    expect(policy().filter((directive) => directive.includes('visitas.example.org'))).toEqual([
      "connect-src 'self' https://visitas.example.org",
    ]);
  });

  it('keeps search engines out of a preview', () => {
    expect(proxy().headers.get('x-robots-tag')).toBeNull();
    vi.stubEnv('SITE_NOINDEX', 'true');
    expect(proxy().headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });
});
