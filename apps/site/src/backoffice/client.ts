import { NOT_SAID, TRANSLATED_BY, WRITTEN_BY } from '@backoffice/domain/authorship';
import { FEED_KINDS, NEWS_ORDERS, type SiteFeed } from '@backoffice/domain/feeds';
import { emptyHome, HOME_LOOKS, resolveHome, type ShownHomeBlock } from '@backoffice/domain/home';
import { type SiteImage, widthsOf } from '@backoffice/domain/images';
import {
  languageOf,
  ORIGINAL_LANGUAGE,
  type SiteLanguage,
  TRANSLATION_LANGUAGES,
  type TranslationLanguage,
} from '@backoffice/domain/languages';
import {
  EMPTY_NAVIGATION,
  resolveNavigation,
  type ShownNavigation,
} from '@backoffice/domain/navigation';
import { SITE_TOKEN_HEADER, siteTags } from '@backoffice/domain/site';
import { unstable_cache } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { z } from 'zod';

import { wordsIn } from '@/i18n';

import { forgetPicture, forgetPicturesBut, keepPicture, keptPicture } from './kept-pictures';

/**
 * The backoffice's site routes (its staff API spec, "the site's routes"), read from this app's server only, inside
 * the cluster: BACKOFFICE_URL is the API's site port, SITE_TOKEN the secret the two share. Every answer is checked
 * (ADR-0004) and cached under the backoffice's tag names (@backoffice/domain/site), which its refresh call drops
 * (app/api/refresh). Without the call, a read is kept an hour.
 *
 * Each good answer is also kept in this process (`kept`), for when the backoffice doesn't answer: a page it has shown
 * goes on showing, and is asked for again soon. So is each picture (kept-pictures.ts).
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
/** The same for a picture there's a copy of. */
const COPIED_TIMEOUT_MS = 2_000;

const size = z.number().int().positive();
const percentage = z.number().min(0).max(100);
const https = z.string().regex(/^https:\/\/\S+$/u);
const picture = z.object({
  id: z.uuid(),
  alt: z.string(),
  width: size,
  height: size,
  // A backoffice from before that was said doesn't say whose it is.
  credit: z.object({ text: z.string(), url: https.nullable() }).nullable().default(null),
});
/** Which language it's in and what it translates. A backoffice from before them doesn't say it, while both are released. */
const inLanguage = {
  language: z.enum([ORIGINAL_LANGUAGE, ...TRANSLATION_LANGUAGES]).default(ORIGINAL_LANGUAGE),
  originalPath: z.string().regex(SITE_PATH).nullable().default(null),
};
/** What a page is in the lists and at its own address. */
const page = z.object({
  ...inLanguage,
  path: z.string().regex(SITE_PATH),
  title: z.string(),
  description: z.string().nullable(),
  /** Its section's theme it's under, and what it answers (content spec §3d). */
  theme: z.string().nullable(),
  claim: z.string().nullable(),
  answer: z.string().nullable(),
  publishedAt: z.string(),
  /** Whether it's in the search and the sitemap, and search engines may have it. */
  findable: z.boolean().default(true),
  cover: picture.extend({ x: percentage, y: percentage }).nullable(),
});
/** The pictures something has. */
const images = z.array(picture).default([]);
const image = z.string().optional();
const content = page.extend({
  /** Whether it's under the title. */
  descriptionShown: z.boolean(),
  body: z.string(),
  sources: z.string().nullable(),
  /**
   * How it was made (content spec §3e). A backoffice after this site may say it in a way there isn't yet, which isn't a
   * reason to be without the page.
   */
  authorship: z
    .object({
      written: z.enum(WRITTEN_BY).nullable().catch(null),
      translated: z.enum(TRANSLATED_BY).nullable().catch(null),
    })
    .default(NOT_SAID),
  images,
  /** Whether what it was translated from says something else now. */
  isBehind: z.boolean().default(false),
});
const pages = z.object({
  pages: z.array(
    page.extend({
      /** Its theme's place among its section's. */
      position: z.number().int().nullable(),
      keywords: z.string().nullable(),
      hasMore: z.boolean(),
    }),
  ),
});
const languages = z.object({ languages: z.array(z.enum(TRANSLATION_LANGUAGES)) });
const texts = z.object({ texts: z.array(z.object({ spanish: z.string(), text: z.string() })) });
const stems = z.object({ stems: z.array(z.string().nullable()) });
const redirects = z.object({
  redirects: z.array(
    z.object({ from: z.string().regex(SITE_PATH), to: z.string().regex(SITE_PATH) }),
  ),
});

/** Where a link of the menu's leads: an address of the site's, or another site's. */
const href = z.union([z.string().regex(SITE_PATH), z.string().regex(/^https:\/\/\S+$/u)]);
const link = z.object({
  label: z.string(),
  href,
  highlighted: z.boolean(),
  text: z.string().optional(),
});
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

const homeLink = z.object({ label: z.string(), href: href.nullable() });
const columns = z.number().int().min(1).max(4);
const fromFeeds = {
  title: z.string(),
  feeds: z.array(z.uuid()),
  count: z.number().int().positive(),
  look: z.enum(HOME_LOOKS),
  columns,
  photo: z.boolean(),
  feedLinks: z.boolean(),
  link: homeLink.nullable(),
};
/** Of every block but the photos: whether it's over those before it. */
const onPhotos = { onPhotos: z.boolean().optional() };
const block: z.ZodType<ShownHomeBlock> = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('photos'),
    photos: z.array(z.object({ image: z.string(), x: percentage, y: percentage })),
    seconds: z.number().positive(),
  }),
  z.object({
    type: z.literal('hero'),
    ...onPhotos,
    kicker: z.string(),
    title: z.string(),
    lead: z.string(),
    buttons: z.array(homeLink.extend({ highlighted: z.boolean() })),
  }),
  z.object({
    type: z.literal('cards'),
    ...onPhotos,
    title: z.string(),
    columns,
    cards: z.array(
      z.object({
        kicker: z.string(),
        title: z.string(),
        text: z.string(),
        link: homeLink.nullable(),
      }),
    ),
  }),
  z.object({
    type: z.literal('news'),
    ...onPhotos,
    ...fromFeeds,
    order: z.enum(NEWS_ORDERS),
    date: z.boolean(),
    summary: z.boolean(),
  }),
  z.object({ type: z.literal('events'), ...onPhotos, ...fromFeeds, empty: z.string() }),
  z.object({
    type: z.literal('quotes'),
    ...onPhotos,
    title: z.string(),
    columns,
    quotes: z.array(z.object({ text: z.string(), who: z.string(), role: z.string(), image })),
  }),
  z.object({
    type: z.literal('stats'),
    ...onPhotos,
    title: z.string(),
    people: z.boolean().optional(),
    columns,
    stats: z.array(z.object({ figure: z.string(), text: z.string(), source: homeLink.nullable() })),
  }),
  z.object({
    type: z.literal('press'),
    ...onPhotos,
    title: z.string(),
    outlets: z.array(z.object({ name: z.string(), url: https, image })),
  }),
  z.object({
    type: z.literal('letter'),
    ...onPhotos,
    title: z.string(),
    text: z.string(),
    link: homeLink,
  }),
  z.object({ type: z.literal('text'), ...onPhotos, title: z.string(), body: z.string() }),
]);
const feed: z.ZodType<SiteFeed> = z.object({
  id: z.uuid(),
  kind: z.enum(FEED_KINDS),
  name: z.string(),
  url: https,
  items: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      url: https,
      summary: z.string().nullable(),
      at: z.string(),
      endsAt: z.string().nullable(),
      place: z.string().nullable(),
      image: z.string().nullable(),
    }),
  ),
});
const home = z.object({
  home: z.object({ blocks: z.array(block), feeds: z.array(feed), images }).nullable(),
});

export type ListedPage = z.infer<typeof pages>['pages'][number];
export type PublishedPage = z.infer<typeof content>;
export type SiteNotice = NonNullable<z.infer<typeof notice>['notice']>;

/** A read the backoffice couldn't answer: the page shows what it had, or its error page. */
export class BackofficeError extends Error {}

/** The backoffice answered, and not what the site reads: another version of it, before or after this site's. */
class UnreadableAnswer extends BackofficeError {}

type Caching = Pick<RequestInit, 'body' | 'cache' | 'method' | 'next'>;

/** The backoffice's answer, or undefined when it has no such thing. */
const call = async (
  path: string,
  accept: string,
  caching: Caching,
  timeout = TIMEOUT_MS,
): Promise<Response | undefined> => {
  const base = process.env.BACKOFFICE_URL;
  const token = process.env.SITE_TOKEN;
  if (!base || !token) {
    throw new BackofficeError(
      'BACKOFFICE_URL and SITE_TOKEN are needed to read the site’s content',
    );
  }
  const response = await fetch(new URL(path, base), {
    headers: {
      accept,
      [SITE_TOKEN_HEADER]: token,
      ...(caching.body && { 'content-type': 'application/json' }),
    },
    redirect: 'error',
    signal: AbortSignal.timeout(timeout),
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
  return response;
};

const request = async <T>(
  path: string,
  schema: z.ZodType<T>,
  caching: Caching,
  timeout?: number,
): Promise<T | undefined> => {
  const response = await call(path, 'application/json', caching, timeout);
  if (response === undefined) {
    return undefined;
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

/** The page published at `path`, or undefined when none is. */
export const publishedPage = (path: string): Promise<PublishedPage | undefined> =>
  read(
    `/site/page?path=${encodeURIComponent(path)}`,
    [
      siteTags.content(path),
      ...(languageOf(path) === ORIGINAL_LANGUAGE ? [] : [siteTags.translations]),
    ],
    content,
  );

/** Every published page, in each of its languages, by its address and without its body. */
export const publishedPages = async (): Promise<ListedPage[]> => {
  const list = await read('/site/pages', [siteTags.pages], pages);
  if (list === undefined) {
    // Even with none published it says so: this one is from when they were of several kinds.
    throw new BackofficeError('The backoffice doesn’t have the list of pages yet');
  }
  return list.pages;
};

/** The languages the site is offered in besides Spanish; none from a backoffice of before them. */
export const siteLanguages = async (): Promise<readonly TranslationLanguage[]> => {
  try {
    return (await read('/site/languages', [siteTags.languages], languages))?.languages ?? [];
  } catch (error) {
    return orWithout(error, []);
  }
};

const textsPath = (language: TranslationLanguage): string => `/site/texts?language=${language}`;

/**
 * What the site says in a language besides its pages, by its words in Spanish (ADR-0005); nothing from a backoffice of
 * before it was asked, and then it's said in Spanish.
 */
export const siteTexts = async (
  language: TranslationLanguage,
): Promise<ReadonlyMap<string, string>> => {
  try {
    const said = await read(textsPath(language), [siteTags.translations], texts);
    return new Map(said?.texts.map(({ spanish, text }) => [spanish, text]));
  } catch (error) {
    return orWithout(error, new Map());
  }
};

/** A search goes on without the dictionary sooner than it's waited for. */
const STEMS_TIMEOUT_MS = 2_000;

/**
 * What each of these words comes down to in a language, in their order, by the database's dictionary (content spec §6);
 * null for one that comes to nothing. Kept nowhere here: some are what somebody looks for.
 */
export const wordStems = async (
  language: SiteLanguage,
  words: readonly string[],
): Promise<(string | null)[]> => {
  if (words.length === 0) {
    return [];
  }
  const answer = await request(
    '/site/stems',
    stems,
    { method: 'POST', body: JSON.stringify({ language, words }), cache: 'no-store' },
    STEMS_TIMEOUT_MS,
  );
  if (answer?.stems.length !== words.length) {
    throw new BackofficeError('The backoffice gives no dictionary');
  }
  return answer.stems;
};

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

/** The home page: its blocks, what its feeds have for them, and the title and text it opens with, its card's too. */
export interface SiteHomePage {
  blocks: ShownHomeBlock[];
  feeds: SiteFeed[];
  images: SiteImage[];
  title: string;
  lead: string;
}

/**
 * The home page as published; the site's name alone before the first is, or if the backoffice has never answered this
 * instance.
 */
export const siteHome = async (): Promise<SiteHomePage> => {
  const opened = (shown: Pick<SiteHomePage, 'blocks' | 'feeds' | 'images'>): SiteHomePage => {
    const hero = shown.blocks.find((one) => one.type === 'hero');
    return { ...shown, title: hero?.title ?? wordsIn('es')('site.name'), lead: hero?.lead ?? '' };
  };
  const fallback = opened({
    ...resolveHome(emptyHome(wordsIn('es')('site.name')), {}),
    feeds: [],
    images: [],
  });
  try {
    const shown = (await read('/site/home', [siteTags.home], home))?.home;
    return shown ? opened(shown) : fallback;
  } catch (error) {
    return orWithout(error, fallback);
  }
};

/** A picture of the backoffice's or, while it doesn't answer, the copy of it there is here. */
const pictureAt = async (path: string, caching: Caching): Promise<ArrayBuffer | undefined> => {
  try {
    const patience = keptPicture(path) ? COPIED_TIMEOUT_MS : TIMEOUT_MS;
    const file = await (await call(path, 'image/webp', caching, patience))?.arrayBuffer();
    if (file) {
      keepPicture(path, file);
    } else {
      forgetPicture(path);
    }
    return file;
  } catch (error) {
    unstable_rethrow(error);
    const copy = keptPicture(path);
    if (!copy) {
      throw error;
    }
    console.error(`Showing the copy of ${path}: ${String(error)}`);
    return copy;
  }
};

const feedPicturePath = (id: string, version: string): string => `/site/pictures/${id}/${version}`;
const siteImagePath = (id: string, width: number | string): string => `/site/images/${id}/${width}`;

/** A picture of what the home page's feeds have, kept until the page changes. */
export const feedPicture = (id: string, version: string): Promise<ArrayBuffer | undefined> =>
  pictureAt(feedPicturePath(id, version), {
    next: { tags: [siteTags.home], revalidate: REVALIDATE_SECONDS },
  });

/**
 * One of the site's own pictures in one of its widths, while something the site shows has it: asked for each time, so
 * one taken down is gone at once. A browser keeps it.
 */
export const siteImage = (id: string, width: string): Promise<ArrayBuffer | undefined> =>
  pictureAt(siteImagePath(id, width), { cache: 'no-store' });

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

/** A few at a time: the backoffice serves its staff meanwhile. */
const fewAtATime = async <T, R>(all: T[], run: (one: T) => Promise<R>): Promise<R[]> => {
  const done: R[] = [];
  for (let from = 0; from < all.length; from += 5) {
    done.push(...(await Promise.all(all.slice(from, from + 5).map(run))));
  }
  return done;
};

/** Makes the copies those of what is shown: the missing ones are asked for, and any other is forgotten. */
const copyPictures = async (shown: string[]): Promise<void> => {
  forgetPicturesBut(shown);
  const missing = [...new Set(shown)].filter((path) => !keptPicture(path));
  await fewAtATime(missing, async (path) => {
    try {
      await pictureAt(path, { cache: 'no-store' });
    } catch (error) {
      // One that can't be read doesn't hold the site back; a backoffice that has stopped answering does, and fails here.
      await call('/site/notice', 'application/json', { cache: 'no-store' });
      console.error(`No copy of ${path}: ${String(error)}`);
    }
  });
};

/**
 * Reads everything the site shows, pictures included, so this process has a good answer of each before its first
 * visitor (app/readyz), and again once something changes (app/api/refresh).
 */
export const readEverything = async (): Promise<void> => {
  const listed = await publishedPages();
  const [shown, offered] = await Promise.all([
    read('/site/home', [siteTags.home], home),
    read('/site/languages', [siteTags.languages], languages),
    read('/site/navigation', [siteTags.navigation], navigation),
    read('/site/notice', [siteTags.notice], notice, NOTICE_SECONDS),
    redirectFrom('/'),
  ]);
  if (shown === undefined) {
    // Even with none published it says so: this one is from before the home page was the backoffice's.
    throw new BackofficeError('The backoffice doesn’t have the home page yet');
  }
  await fewAtATime(offered?.languages ?? [], (language) =>
    read(textsPath(language), [siteTags.translations], texts),
  );
  const contents = await fewAtATime(listed, ({ path }) => publishedPage(path));
  // The home page's last: they are the last to go, should they ever weigh too much.
  const pictures = [
    ...contents.flatMap((one) => [...(one?.images ?? []), ...(one?.cover ? [one.cover] : [])]),
    ...(shown.home?.images ?? []),
  ];
  const feedItems = (shown.home?.feeds ?? []).flatMap(({ items }) => items);
  await copyPictures([
    ...pictures.flatMap(({ id, width }) => widthsOf(width).map((one) => siteImagePath(id, one))),
    ...feedItems.flatMap((item) => (item.image ? [feedPicturePath(item.id, item.image)] : [])),
  ]);
};
