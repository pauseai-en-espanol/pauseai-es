import { languageOf, ORIGINAL_LANGUAGE, SEARCH_PATHS } from '@backoffice/domain/languages';
import { type NextRequest, NextResponse } from 'next/server';

import { analytics } from './analytics';
import { contentSecurityPolicy } from './content-security-policy';
import { indexable } from './indexing';

/** What isn't a page: what the site answers with a route or a file of its own. */
const NO_PAGE =
  /^\/(?:api\/|_next\/|(?:healthz|readyz|robots\.txt|sitemap\.xml|icon\.svg|apple-icon\.png)$)/u;

/** Where the search's route is (src/app/[lang]/buscar), by its address in each language. */
const SEARCH = new Map(
  Object.entries(SEARCH_PATHS).map(([language, path]) => [path, `/${language}/buscar`]),
);

/**
 * Each language is a root of its own (src/app/[lang]), so that its pages say which they are in. The Spanish ones, whose
 * addresses don't start with theirs, are taken to it here; the address a visitor sees stays as it is. So is the
 * search, whose address is a word of each language's.
 *
 * Every answer carries the Content Security Policy, set here and not in next.config.js because it depends on this
 * instance's settings (analytics.ts). A preview's also tells search engines not to index it (indexing.ts).
 */
export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;
  const isSpanish = !NO_PAGE.test(pathname) && languageOf(pathname) === ORIGINAL_LANGUAGE;
  const inSpanish = `/${ORIGINAL_LANGUAGE}${pathname === '/' ? '' : pathname}`;
  const route = request.nextUrl.clone();
  route.pathname = SEARCH.get(pathname) ?? (isSpanish ? inSpanish : pathname);
  const response = route.pathname === pathname ? NextResponse.next() : NextResponse.rewrite(route);
  response.headers.set(
    'content-security-policy',
    contentSecurityPolicy(analytics(), process.env.NODE_ENV === 'development'),
  );
  if (!indexable()) {
    response.headers.set('x-robots-tag', 'noindex, nofollow');
  }
  return response;
};

export const config = {
  // Build assets are files, not pages.
  matcher: ['/((?!_next/static/).*)'],
};
