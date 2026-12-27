import { NextResponse } from 'next/server';

import { analytics } from './analytics';
import { contentSecurityPolicy } from './content-security-policy';
import { indexable } from './indexing';

/**
 * Every answer carries the Content Security Policy, set here and not in next.config.js because it depends on this
 * instance's settings (analytics.ts). A preview's also tells search engines not to index it (indexing.ts).
 */
export const proxy = (): NextResponse => {
  const response = NextResponse.next();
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
