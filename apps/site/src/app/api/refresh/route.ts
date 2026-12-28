import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';

import { sameSecret } from '@/secret';

/** The backoffice's tag names (@backoffice/domain/site): a page's address, a kind's index, the redirects, the menu, the home
 * page, the notice. */
const TAG =
  /^(?:content:(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)+|index:(?:page|article|doubt)|redirects|navigation|home|notice)$/u;
const REFRESH = z.object({ tags: z.array(z.string().regex(TAG)).min(1).max(100) }).strict();

/**
 * The backoffice's refresh call (content spec §6): it names the cached reads that changed, with the secret the two
 * share, and they expire at once, so the next visit reads them anew. Without the secret, or before the site has one,
 * the route answers as if it weren't there; the body is read only after the secret is checked.
 */
export const POST = async (request: Request): Promise<Response> => {
  const token = process.env.SITE_TOKEN;
  if (!token || !sameSecret(request.headers.get(SITE_TOKEN_HEADER), token)) {
    return Response.json({ error: 'notFound' }, { status: 404 });
  }
  const parsed = REFRESH.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return Response.json({ error: 'invalid' }, { status: 400 });
  }
  for (const tag of new Set(parsed.data.tags)) {
    revalidateTag(tag, { expire: 0 });
  }
  return new Response(null, { status: 204 });
};
