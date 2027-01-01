import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({
  publishedPages: vi.fn<() => Promise<unknown[]>>(),
  siteLanguages: vi.fn<() => Promise<string[]>>(),
}));
vi.mock('@/backoffice/client', () => client);

const { GET } = await import('./route');

const page = (path: string, more: Record<string, unknown> = {}) => ({
  path,
  language: 'es',
  originalPath: null,
  findable: true,
  publishedAt: '2026-12-13T10:00:00+01:00',
  ...more,
});
const entries = async () =>
  (await (await GET()).text()).split('\n').filter((line) => line.startsWith('<url>'));
const addresses = async () => (await entries()).map((line) => /<loc>(.*?)<\/loc>/u.exec(line)?.[1]);

describe('the sitemap (content spec §6)', () => {
  beforeEach(() => {
    vi.stubEnv('SITE_ORIGIN', 'https://example.org');
    client.siteLanguages.mockResolvedValue([]);
    client.publishedPages.mockResolvedValue([page('/pausa'), page('/riesgos/empleo')]);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('has the home page and every page published, at this instance’s address', async () => {
    const answer = await GET();
    expect(answer.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    expect(await answer.text()).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset /u);
    expect(await entries()).toEqual([
      '<url><loc>https://example.org/</loc></url>',
      '<url><loc>https://example.org/pausa</loc><lastmod>2026-12-13T09:00:00.000Z</lastmod></url>',
      '<url><loc>https://example.org/riesgos/empleo</loc><lastmod>2026-12-13T09:00:00.000Z</lastmod></url>',
    ]);
  });

  it('leaves out those kept out of search engines', async () => {
    client.publishedPages.mockResolvedValue([page('/pausa', { findable: false }), page('/otra')]);
    expect(await addresses()).toEqual(['https://example.org/', 'https://example.org/otra']);
  });

  it('says where each is in every language, and the home pages of those there are', async () => {
    client.siteLanguages.mockResolvedValue(['ca']);
    client.publishedPages.mockResolvedValue([
      page('/pausa'),
      page('/ca/la-pausa', { language: 'ca', originalPath: '/pausa' }),
      page('/otra'),
    ]);
    const alternates = [
      '<xhtml:link rel="alternate" hreflang="es" href="https://example.org/pausa"/>',
      '<xhtml:link rel="alternate" hreflang="ca" href="https://example.org/ca/la-pausa"/>',
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://example.org/pausa"/>',
    ].join('');
    const [, , pause, catalan, other] = await entries();
    expect(pause).toContain(alternates);
    expect(catalan).toContain(alternates);
    expect(other).not.toContain('hreflang');
    expect(await addresses()).toEqual([
      'https://example.org/',
      'https://example.org/ca',
      'https://example.org/pausa',
      'https://example.org/ca/la-pausa',
      'https://example.org/otra',
    ]);
  });
});
