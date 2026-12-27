import {
  EMPTY_NAVIGATION,
  resolveNavigation,
  type ShownNavigation,
} from '@backoffice/domain/navigation';
import { SITE_TOKEN_HEADER, type SiteKind, siteTags } from '@backoffice/domain/site';
import { unstable_cache } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { z } from 'zod';

/**
 * The backoffice's site routes (its staff API spec, "the site's routes"), read from this app's server only, inside
 * the cluster: BACKOFFICE_URL is the API's site port, SITE_TOKEN the secret the two share. Every answer is checked
 * (ADR-0004) and cached under the backoffice's tag names (@backoffice/domain/site), which its refresh call drops
 * (app/api/refresh). Without the call, a read is kept an hour.
 *
 * Each good answer is also kept in this process (`kept`), for when the backoffice doesn't answer: a page it has shown
 * goes on showing, and is asked for again soon.
 */

/** An address of the site, as the backoffice takes it (content spec §3). */
export const SITE_PATH = /^(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)+$/u;

const REVALIDATE_SECONDS = 3600;
/** A notice comes and goes by the clock, with nobody to say so. */
const NOTICE_SECONDS = 60;
/** How long a page drawn from a kept answer is left before asking again. */
const RETRY_SECONDS = 30;
/** The answers kept, the ones read longest ago going first: many more than the site has pages. */
const KEPT = 500;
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

/** Where a link of the menu's leads: an address of the site's, or another site's. */
const href = z.union([z.string().regex(SITE_PATH), z.string().regex(/^https:\/\/\S+$/u)]);
const link = z.object({ label: z.string(), href, highlighted: z.boolean() });
const group = z.object({ label: z.string(), links: z.array(link) });
const navigation = z.object({
  navigation: z
    .object({
      menu: z.array(z.union([group.extend({ highlighted: z.boolean() }), link])),
      footer: z.object({ columns: z.array(group) }),
      icons: z.array(
        z.object({
          icon: z.string(),
          label: z.string(),
          url: z.string().regex(/^(?:https:\/\/|mailto:|tel:)\S+$/u),
        }),
      ),
    })
    .nullable(),
});
const notice = z.object({
  notice: z.object({ id: z.uuid(), text: z.string(), href: href.nullable() }).nullable(),
});

export type IndexEntry = z.infer<typeof entry>;
export type PublishedContent = z.infer<typeof content>;
export type SiteNotice = NonNullable<z.infer<typeof notice>['notice']>;

/** A read the backoffice couldn't answer: the page shows what it had, or its error page. */
export class BackofficeError extends Error {}

/** The backoffice answered, and not what the site reads: another version of it, before or after this site's. */
class UnreadableAnswer extends BackofficeError {}

const request = async <T>(
  path: string,
  schema: z.ZodType<T>,
  caching: Pick<RequestInit, 'cache' | 'next'>,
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
    ...caching,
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
    throw new UnreadableAnswer(
      `The backoffice's answer for ${path.split('?')[0]} isn't what the site reads`,
    );
  }
  return parsed.data;
};

/**
 * A read of the backoffice's, cached. Next.js caches an answer before it's checked, one the site can't read for as
 * long as a good one: in a release this site may start before the new backoffice does, and would go on reading the old
 * one's answer long after. So such an answer is asked for again past that cache, and only a good one is then kept.
 */
const ask = async <T>(
  path: string,
  tags: string[],
  schema: z.ZodType<T>,
  seconds: number,
): Promise<T | undefined> => {
  try {
    return await request(path, schema, { next: { tags, revalidate: seconds } });
  } catch (error) {
    if (!(error instanceof UnreadableAnswer)) {
      throw error;
    }
    return unstable_cache(() => request(path, schema, { cache: 'no-store' }), ['again', path], {
      tags,
      revalidate: RETRY_SECONDS,
    })();
  }
};

/** One store for the whole process: Next.js gives a page and a route each a copy of this module. */
const kept = (): Map<string, unknown> => {
  const store = globalThis as { siteKeptAnswers?: Map<string, unknown> };
  return (store.siteKeptAnswers ??= new Map());
};

const keep = (path: string, answer: unknown): void => {
  const answers = kept();
  answers.delete(path);
  // Nothing there any more: what was withdrawn never comes back.
  if (answer === undefined) {
    return;
  }
  answers.set(path, answer);
  const [oldest] = answers.keys();
  if (answers.size > KEPT && oldest !== undefined) {
    answers.delete(oldest);
  }
};

/** Makes the page being drawn be drawn again in a while: a page lasts as long as the shortest of its reads. */
const askAgainSoon = unstable_cache(async () => null, ['ask-again-soon'], {
  revalidate: RETRY_SECONDS,
});

/**
 * An answer of the backoffice's or, while it gives none, the last good one. Only what this process has never read
 * fails.
 */
const read = async <T>(
  path: string,
  tags: string[],
  schema: z.ZodType<T>,
  seconds = REVALIDATE_SECONDS,
): Promise<T | undefined> => {
  try {
    const answer = await ask(path, tags, schema, seconds);
    keep(path, answer);
    return answer;
  } catch (error) {
    unstable_rethrow(error);
    if (!kept().has(path)) {
      throw error;
    }
    console.error(`Showing the last answer for ${path.split('?')[0]}: ${String(error)}`);
    await askAgainSoon();
    return kept().get(path) as T;
  }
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

/** What surrounds a page never stops it: without an answer, the page is drawn without it, and again soon. */
const orWithout = async <T>(error: unknown, without: T): Promise<T> => {
  unstable_rethrow(error);
  await askAgainSoon();
  return without;
};

/** The addresses of the pages the site shows: a link of the home page's to any other isn't drawn. */
export const publishedPaths = async (): Promise<ReadonlySet<string>> => {
  try {
    return new Set((await publishedIndex('page')).map((page) => page.path));
  } catch (error) {
    return orWithout(error, new Set<string>());
  }
};

/**
 * The menu, the footer and its icons as published; none before the first is, or if the backoffice has never answered
 * this instance.
 */
export const siteNavigation = async (): Promise<ShownNavigation> => {
  const fallback = resolveNavigation(EMPTY_NAVIGATION, {});
  try {
    return (
      (await read('/site/navigation', [siteTags.navigation], navigation))?.navigation ?? fallback
    );
  } catch (error) {
    return orWithout(error, fallback);
  }
};

/** The line over the header at this moment, or undefined. */
export const siteNotice = async (): Promise<SiteNotice | undefined> => {
  try {
    return (
      (await read('/site/notice', [siteTags.notice], notice, NOTICE_SECONDS))?.notice ?? undefined
    );
  } catch (error) {
    return orWithout(error, undefined);
  }
};

/**
 * Reads everything the site shows, so this process has a good answer of each before its first visitor (app/readyz).
 */
export const readEverything = async (): Promise<void> => {
  const entries = (await Promise.all([publishedIndex('page'), publishedIndex('article')])).flat();
  await Promise.all([
    read('/site/navigation', [siteTags.navigation], navigation),
    read('/site/notice', [siteTags.notice], notice, NOTICE_SECONDS),
    redirectFrom('/'),
  ]);
  // A few at a time: the backoffice serves its staff meanwhile.
  for (let from = 0; from < entries.length; from += 5) {
    await Promise.all(entries.slice(from, from + 5).map(({ path }) => publishedContent(path)));
  }
};
