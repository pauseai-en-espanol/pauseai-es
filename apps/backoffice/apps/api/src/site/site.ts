import type { Database } from '@backoffice/db/client';
import type { Authorship } from '@backoffice/domain/authorship';
import type { SiteFeed } from '@backoffice/domain/feeds';
import type { SiteLanguage, TranslationLanguage } from '@backoffice/domain/languages';
import type { PageTexts, SectionPage } from '@backoffice/domain/section-pages';

import { resolveHome, type ShownHome, type SiteHome } from '@backoffice/domain/home';
import {
  imagesNamedIn,
  type PageCover,
  type ShownCover,
  type SiteImage,
} from '@backoffice/domain/images';
import {
  channelsOf,
  currentNavigation,
  resolveNavigation,
  type ShownNavigation,
  type StoredNavigation,
} from '@backoffice/domain/navigation';
import { sql } from 'kysely';

import { channelName } from '../content/channel-names.js';

/**
 * The site's reads (content spec §6), as pauseai_backoffice_public through the functions made for them: only what
 * is published, never a draft, a schedule or who wrote or published what. Days and instants as the API gives them
 * everywhere: `2026-12-08` and ISO 8601.
 */

/** A page as the site shows it. Its search words are for the lists. */
export interface PublishedPage extends InLanguage, Omit<PageTexts, 'keywords'> {
  path: string;
  title: string;
  description: string | null;
  /** Whether it's under its title, or for search engines and cards alone. */
  descriptionShown: boolean;
  /** Whether it's in the site's search and sitemap, and search engines may have it. */
  findable: boolean;
  body: string;
  /** The theme of its section it's under. */
  theme: string | null;
  publishedAt: string;
  /** The picture on the cards that lead to it, and when it's shared; null for none. */
  cover: ShownCover | null;
  /** How it was written and, where it's a translation, translated (content spec §3e). */
  authorship: Authorship;
  /** The pictures its body has. */
  images: SiteImage[];
  /** Whether it's a translation of what its original no longer says (ADR-0005 of the repository). */
  isBehind: boolean;
}

/** Which language a text is in and, where it's a translation, the address of what it translates. */
export interface InLanguage {
  language: SiteLanguage;
  originalPath: string | null;
}

/** A page in the lists: what the sections, the sitemap and the search need of it, without its body. */
export type ListedPage = InLanguage &
  Pick<PublishedPage, 'cover' | 'findable' | 'publishedAt'> &
  SectionPage;

export interface Redirect {
  from: string;
  to: string;
}

const instant = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);
/** Where its cover is cropped around, before its picture is read. */
export const COVER = sql<PageCover | null>`CASE WHEN c.cover_image IS NOT NULL
  THEN jsonb_build_object('id', c.cover_image, 'x', c.cover_x, 'y', c.cover_y) END AS cover`;

/** Of these pictures, the ones something the site shows has: never one that only a draft does. */
export const publishedImages = async (
  db: Database,
  ids: readonly string[],
): Promise<SiteImage[]> => {
  if (ids.length === 0) {
    return [];
  }
  const { rows } = await sql<SiteImage>`
    SELECT i.id, i.alt, i.width, i.height,
           CASE WHEN i.credit IS NOT NULL THEN jsonb_build_object('text', i.credit, 'url', i.credit_url) END AS credit
      FROM private.published_images(${[...ids]}::uuid[]) AS i`.execute(db);
  return rows;
};

export const pictured = (
  cover: PageCover | null,
  images: readonly SiteImage[],
): ShownCover | null => {
  const image = cover && images.find(({ id }) => id === cover.id);
  return image ? { ...image, ...cover } : null;
};

/** The published page at an address, or undefined when there's none. */
export const publishedPage = async (
  db: Database,
  path: string,
): Promise<PublishedPage | undefined> => {
  const { rows } = await sql<Omit<PublishedPage, 'cover' | 'images'> & { cover: PageCover | null }>`
    SELECT c.path, c.title, c.description, c.description_shown AS "descriptionShown", c.findable, c.body, c.theme, c.claim, c.answer, c.sources,
           c.language, c.original_path AS "originalPath", c.is_behind AS "isBehind",
           ${instant('c.published_at')} AS "publishedAt", ${COVER},
           jsonb_build_object('written', c.written_by, 'translated', c.translated_by) AS authorship
      FROM private.published_page(${path}) AS c`.execute(db);
  const [found] = rows;
  if (found === undefined) {
    return undefined;
  }
  const named = imagesNamedIn(found.body);
  const { cover } = found;
  const images = await publishedImages(db, cover ? [...named, cover.id] : named);
  return {
    ...found,
    cover: pictured(cover, images),
    images: images.filter(({ id }) => named.includes(id)),
  };
};

/** Every published page, in each of its languages, by its address. */
export const publishedPages = async (db: Database): Promise<ListedPage[]> => {
  const { rows } = await sql<Omit<ListedPage, 'cover'> & { cover: PageCover | null }>`
    SELECT c.path, c.title, c.description, c.theme, c.position, c.claim, c.answer, c.keywords, c.has_more AS "hasMore", c.findable,
           ${instant('c.published_at')} AS "publishedAt", c.language, c.original_path AS "originalPath", ${COVER}
      FROM private.published_pages() AS c`.execute(db);
  const images = await publishedImages(
    db,
    rows.flatMap(({ cover }) => (cover ? [cover.id] : [])),
  );
  return rows.map((row) => ({ ...row, cover: pictured(row.cover, images) }));
};

/** The languages the site is offered in besides Spanish: those Publicación has turned on. */
export const siteLanguages = async (db: Database): Promise<TranslationLanguage[]> => {
  const { rows } = await sql<{ language: TranslationLanguage }>`
    SELECT l.language FROM private.site_languages() AS l`.execute(db);
  return rows.map(({ language }) => language);
};

/** What the site says in a language it's offered in besides its pages, by its words in Spanish (short-texts.ts). */
export const siteTexts = async (
  db: Database,
  language: TranslationLanguage,
): Promise<{ spanish: string; text: string }[]> =>
  (
    await sql<{ spanish: string; text: string }>`
      SELECT t.spanish, t.text FROM private.site_texts(${language}) AS t`.execute(db)
  ).rows;

/** The database's own dictionary of each language. It has none of Galician, which takes the Spanish one. */
const DICTIONARIES: Record<SiteLanguage, string> = {
  es: 'spanish_stem',
  ca: 'catalan_stem',
  gl: 'spanish_stem',
  eu: 'basque_stem',
};

/**
 * What each word comes down to in a language, in their order, so that one finds another of its family (content spec §6):
 * `regul` for `regulación` and for `regular`. Null for one that says nothing by itself, such as `de`.
 */
export const wordStems = async (
  db: Database,
  language: SiteLanguage,
  words: readonly string[],
): Promise<(string | null)[]> =>
  (
    await sql<{ stem: string | null }>`
      SELECT (ts_lexize(${DICTIONARIES[language]}::regdictionary, w.word))[1] AS stem
        FROM unnest(${[...words]}::text[]) WITH ORDINALITY AS w(word, place)
       ORDER BY w.place`.execute(db)
  ).rows.map(({ stem }) => stem);

/** Every redirect, by the address it starts from. */
export const contentRedirects = async (db: Database): Promise<Redirect[]> => {
  const { rows } = await sql<Redirect>`
    SELECT r.from_path AS "from", r.to_path AS "to"
      FROM private.content_redirects() WITH ORDINALITY AS r
     ORDER BY r.ordinality`.execute(db);
  return rows;
};

/**
 * The published menu, footer and icons, and what a site of before them reads instead: a button of the footer's, never
 * any, and channels. The site takes this version once it's released, minutes from the API either way; the release after
 * drops both (PLAN R110).
 */
export type PublishedNavigation = ShownNavigation & {
  footer: { button: null };
  channels: ReturnType<typeof channelsOf>;
};

/**
 * The published menu, footer and icons as the site shows them, each page by its address and none it doesn't show;
 * undefined before the first is published, when the site has none.
 */
export const publishedNavigation = async (
  db: Database,
): Promise<PublishedNavigation | undefined> => {
  const { rows } = await sql<{ document: StoredNavigation; pages: Record<string, string> }>`
    SELECT n.document, n.pages FROM private.published_navigation() AS n`.execute(db);
  const [published] = rows;
  if (published === undefined) {
    return undefined;
  }
  const document = currentNavigation(published.document, channelName);
  const shown = resolveNavigation(document, published.pages);
  return {
    ...shown,
    footer: { ...shown.footer, button: null },
    channels: channelsOf(document.icons),
  };
};

/** The home page as the site shows it, with what its feeds have for its blocks to choose from, and its pictures. */
export type PublishedHome = ShownHome & { feeds: SiteFeed[]; images: SiteImage[] };

/** The published home page, each page by its address; undefined before the first is published. */
export const publishedHome = async (db: Database): Promise<PublishedHome | undefined> => {
  const { rows } = await sql<{
    document: SiteHome;
    pages: Record<string, string>;
    feeds: SiteFeed[];
  }>`SELECT h.document, h.pages, h.feeds FROM private.published_home() AS h`.execute(db);
  const [published] = rows;
  if (published === undefined) {
    return undefined;
  }
  const shown = resolveHome(published.document, published.pages);
  return {
    ...shown,
    feeds: published.feeds,
    images: await publishedImages(db, imagesNamedIn(JSON.stringify(shown))),
  };
};

/** The picture of a feed's thing, by the version the home page gave it. */
export const feedPicture = async (
  db: Database,
  id: string,
  version: string,
): Promise<Buffer | undefined> => {
  const { rows } = await sql<{ image: Buffer | null }>`
    SELECT private.feed_image(${id}, ${version}) AS image`.execute(db);
  return rows[0]?.image ?? undefined;
};

/** The line over the header at this moment; `href`, where it leads, if anywhere. */
export interface CurrentNotice {
  id: string;
  text: string;
  href: string | null;
}

export const currentNotice = async (db: Database): Promise<CurrentNotice | undefined> => {
  const { rows } = await sql<CurrentNotice>`
    SELECT n.id, n.text, coalesce(n.path, n.url) AS href FROM private.current_notice() AS n`.execute(
    db,
  );
  return rows[0];
};
