import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { revalidateTag } from 'next/cache';
import { after } from 'next/server';
import { z } from 'zod';

import { readEverything } from '@/backoffice/client';
import { prepareSearch } from '@/search/search';
import { sameSecret } from '@/secret';

/** The backoffice's tag names (@backoffice/domain/site): a page's address, the list of them, the redirects, the menu, the home
 * page, the notice, the languages and what is in them. */
const TAG =
  /^(?:content:(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)+|pages|redirects|navigation|home|notice|languages|translations)$/u;
/** Longer than a page takes to be drawn. */
const AGAIN_MS = 3_000;
const REFRESH = z.object({ tags: z.array(z.string().regex(TAG)).min(1).max(100) }).strict();

/**
 * The backoffice's refresh call (content spec §6): it names the cached reads that changed, with the secret the two
 * share, and they expire at once, so the next visit reads them anew. They expire once more a moment later: Next.js
 * dates an answer when it's kept, not when it was asked for, so a visit that was being served at that moment would
 * leave the old answer behind as a new one, until the cache runs out on its own. Then everything is read, for
 * the copies of the pictures to be those of what is shown now: one taken down leaves none; and for the search to have
 * what it says now. Without the secret, or
 * before the site has one, the route answers as if it weren't there; the body is read only after the secret is checked.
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
  const expire = () => {
    for (const tag of new Set(parsed.data.tags)) {
      revalidateTag(tag, { expire: 0 });
    }
  };
  expire();
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, AGAIN_MS));
    expire();
    try {
      await readEverything();
      await prepareSearch();
    } catch (error) {
      console.error(`The pictures' copies are those from before the change: ${String(error)}`);
    }
  });
  return new Response(null, { status: 204 });
};
