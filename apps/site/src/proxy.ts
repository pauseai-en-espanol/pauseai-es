import { NextResponse } from 'next/server';

import { indexable } from './indexing';

/**
 * A preview tells search engines, on every answer, not to index it (indexing.ts). The live site's answers are left
 * as they are.
 */
export const proxy = (): NextResponse => {
  const response = NextResponse.next();
  if (!indexable()) {
    response.headers.set('x-robots-tag', 'noindex, nofollow');
  }
  return response;
};

export const config = {
  // Build assets are files, not pages.
  matcher: ['/((?!_next/static/).*)'],
};
