import { languageOf, ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { type NextRequest, NextResponse } from 'next/server';

import { analytics } from './analytics';
import { contentSecurityPolicy } from './content-security-policy';
import { indexable } from './indexing';

/** What isn't a page: what the site answers with a route or a file of its own. */
const NO_PAGE = /^\/(?:api\/|_next\/|(?:healthz|readyz|robots\.txt|icon\.svg|apple-icon\.png)$)/u;

/**
 * Each language is a root of its own (src/app/[lang]), so that its pages say which they are in. The Spanish ones, whose
 * addresses don't start with theirs, are taken to it here; the address a visitor sees stays as it is.
 *
 * Every answer carries the Content Security Policy, set here and not in next.config.js because it depends on this
 * instance's settings (analytics.ts). A preview's also tells search engines not to index it (indexing.ts).
 */
export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;
  const isSpanish = !NO_PAGE.test(pathname) && languageOf(pathname) === ORIGINAL_LANGUAGE;
  const route = request.nextUrl.clone();
  route.pathname = `/${ORIGINAL_LANGUAGE}${pathname === '/' ? '' : pathname}`;
  const response = isSpanish ? NextResponse.rewrite(route) : NextResponse.next();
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
