import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { proxy } from './proxy';

const ask = (path = '/') => proxy(new NextRequest(`https://example.org${path}`));
const policy = () => ask().headers.get('content-security-policy')?.split('; ') ?? [];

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
    expect(ask().headers.get('x-robots-tag')).toBeNull();
    vi.stubEnv('SITE_NOINDEX', 'true');
    expect(ask().headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });
});

describe('the languages of the site, each a root of its own', () => {
  const route = (path: string) => {
    const to = ask(path).headers.get('x-middleware-rewrite');
    return to === null ? undefined : to.replace('https://example.org', '');
  };

  it('has the Spanish pages in theirs, at the addresses they have', () => {
    expect(route('/')).toBe('/es');
    expect(route('/riesgos/empleo?de=correo')).toBe('/es/riesgos/empleo?de=correo');
    // Their own route isn’t an address, nor is what isn’t one of a page.
    expect(route('/es/pausa')).toBe('/es/es/pausa');
    expect(route('/es')).toBe('/es/es');
    expect(route('/caos')).toBe('/es/caos');
    expect(route('/apicultura')).toBe('/es/apicultura');
    expect(route('/wp-login.php')).toBe('/es/wp-login.php');
  });

  it('has the search at a word of each', () => {
    expect(route('/buscar?q=empleo')).toBe('/es/buscar?q=empleo');
    expect(route('/ca/cerca?q=feina')).toBe('/ca/buscar?q=feina');
    expect(route('/gl/buscar')).toBeUndefined();
    expect(route('/eu/bilatu?q=lana')).toBe('/eu/buscar?q=lana');
  });

  it('leaves the others, and what isn’t a page, where they are', () => {
    for (const path of [
      '/ca',
      '/ca/pausa',
      '/gl/riscos/emprego',
      '/eu',
      '/api/social/pausa',
      '/_next/image',
      '/readyz',
      '/healthz',
      '/robots.txt',
      '/sitemap.xml',
      '/icon.svg',
      '/apple-icon.png',
    ]) {
      expect(route(path), path).toBeUndefined();
    }
  });
});
