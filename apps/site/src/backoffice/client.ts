import { SITE_TOKEN_HEADER, type SiteKind, siteTags } from '@backoffice/domain/site';
import { z } from 'zod';

/**
 * The backoffice's site routes (its staff API spec, "the site's routes"), read from this app's server only, inside
 * the cluster: BACKOFFICE_URL is the API's site port, SITE_TOKEN the secret the two share. Every answer is checked
 * (ADR-0004) and cached under the backoffice's tag names (@backoffice/domain/site), which its refresh call drops
 * (app/api/refresh). Without the call, a read is kept an hour.
 */

/** An address of the site, as the backoffice takes it (content spec §3). */
export const SITE_PATH = /^(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)+$/u;

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 10_000;

const kind = z.enum(['page', 'article']);
const entry = z.object({
  kind,
  path: z.string().regex(SITE_PATH),
  title: z.string(),
  description: z.string().nullable(),
  happenedOn: z.string().nullable(),
  byline: z.string().nullable(),
  publishedAt: z.string(),
});
const content = entry.extend({ body: z.string() });
const index = z.object({ items: z.array(entry) });
const redirects = z.object({
  redirects: z.array(
    z.object({ from: z.string().regex(SITE_PATH), to: z.string().regex(SITE_PATH) }),
  ),
});

export type IndexEntry = z.infer<typeof entry>;
export type PublishedContent = z.infer<typeof content>;

/** A read the backoffice couldn't answer: the page shows what it had, or its error page. */
export class BackofficeError extends Error {}

const read = async <T>(
  path: string,
  tags: string[],
  schema: z.ZodType<T>,
): Promise<T | undefined> => {
  const base = process.env.BACKOFFICE_URL;
  const token = process.env.SITE_TOKEN;
  if (!base || !token) {
    throw new BackofficeError(
      'BACKOFFICE_URL and SITE_TOKEN are needed to read the site’s content',
    );
  }
  const response = await fetch(new URL(path, base), {
    headers: { accept: 'application/json', [SITE_TOKEN_HEADER]: token },
    redirect: 'error',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { tags, revalidate: REVALIDATE_SECONDS },
  });
  if (response.status === 404) {
    return undefined;
  }
  if (!response.ok) {
    throw new BackofficeError(
      `The backoffice answered ${response.status} for ${path.split('?')[0]}`,
    );
  }
  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) {
    throw new BackofficeError(
      `The backoffice's answer for ${path.split('?')[0]} isn't what the site reads`,
    );
  }
  return parsed.data;
};

/** The page or article published at `path`, or undefined when none is. */
export const publishedContent = (path: string): Promise<PublishedContent | undefined> =>
  read(`/site/content?path=${encodeURIComponent(path)}`, [siteTags.content(path)], content);

/** Everything published of a kind, the latest first, without bodies. */
export const publishedIndex = async (of: SiteKind): Promise<IndexEntry[]> =>
  (await read(`/site/index?kind=${of}`, [siteTags.index(of)], index))?.items ?? [];

/** Where an address the site had leads now, or undefined. */
export const redirectFrom = async (path: string): Promise<string | undefined> =>
  (await read('/site/redirects', [siteTags.redirects], redirects))?.redirects.find(
    (redirect) => redirect.from === path,
  )?.to;
