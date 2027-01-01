import type { SiteLanguage } from '@backoffice/domain/languages';

import { type ListedPage, publishedPages, siteLanguages } from '@/backoffice/client';
import { versionsOf } from '@/content/in-language';
import { homeIn, SITE_LANGUAGES } from '@/languages';
import { origin } from '@/social/metadata';

// Read at run time, as where this instance answers is (social/metadata.ts).
export const dynamic = 'force-dynamic';

const ESCAPED: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escaped = (text: string): string => text.replaceAll(/[&<>"]/gu, (one) => ESCAPED[one] ?? one);
const at = (path: string): string => escaped(new URL(path, origin()).href);

/** An address, when it last changed, and where the same is in each language. */
const entry = (
  path: string,
  versions: Partial<Record<SiteLanguage, string>>,
  publishedAt?: string,
): string => {
  const others = Object.entries(versions);
  return [
    '<url>',
    `<loc>${at(path)}</loc>`,
    ...(publishedAt === undefined
      ? []
      : [`<lastmod>${new Date(publishedAt).toISOString()}</lastmod>`]),
    ...(others.length > 1
      ? [...others, ['x-default', versions.es ?? path] as const].map(
          ([language, to]) =>
            `<xhtml:link rel="alternate" hreflang="${language}" href="${at(to)}"/>`,
        )
      : []),
    '</url>',
  ].join('');
};

const pageEntry = (page: ListedPage, all: readonly ListedPage[]): string =>
  entry(page.path, versionsOf(page.originalPath ?? page.path, all), page.publishedAt);

/**
 * Every address of the site's for search engines (content spec §6): the home page and the pages published, in each
 * language they're in, but for those kept out of them. It follows what is published, by itself.
 */
export const GET = async (): Promise<Response> => {
  const [pages, offered] = await Promise.all([publishedPages(), siteLanguages()]);
  const homes = Object.fromEntries(
    SITE_LANGUAGES.filter(
      (language) => language === 'es' || offered.some((one) => one === language),
    ).map((language) => [language, homeIn(language)]),
  );
  const found = pages.filter(({ findable }) => findable);
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...Object.values(homes).map((path) => entry(path, homes)),
    ...found.map((page) => pageEntry(page, found)),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
