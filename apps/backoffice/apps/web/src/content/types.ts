import type { ImageCredit, PageCover, SiteImage } from '@backoffice/domain/images';
import type { SiteLanguage, TranslationLanguage } from '@backoffice/domain/languages';
import type { GoneLink, LinkedPage, LinkedSite, SiteLink } from '@backoffice/domain/links';
import type {
  PageTexts,
  Section,
  SectionPage,
  SectionTheme,
  UnderTheme,
} from '@backoffice/domain/section-pages';

import {
  type Authorship,
  NOT_SAID,
  TRANSLATED_BY,
  WRITTEN_BY,
} from '@backoffice/domain/authorship';
import { FEED_KINDS, type FeedItem, type FeedKind, type SiteFeed } from '@backoffice/domain/feeds';
import {
  HOME_BLOCK_TYPES,
  type HomeBlockType,
  homeProblems,
  type SiteHome,
} from '@backoffice/domain/home';
import { isTranslationLanguage, ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { navigationProblems, type SiteNavigation } from '@backoffice/domain/navigation';
import { TEXT_PLACES, type TextPlace } from '@backoffice/domain/short-texts';

import { isNullableString, isRecord, isString } from '@/shape';

/** The content's answers from the API (docs/spec/staff-api.md, M7), checked before a page renders them. */

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

export interface ContentSummary {
  id: string;
  path: string;
  language: SiteLanguage;
  /** What it translates; null for what is in Spanish. */
  translationOf: string | null;
  /** Whether the site shows its original in other words than it was translated from. */
  isBehind: boolean;
  title: string;
  description: string | null;
  cover: PageCover | null;
  /** How its draft was made (content spec §3e). */
  authorship: Authorship;
  /** Its section's theme it's under; null for none. */
  theme: string | null;
  savedAt: string;
  savedBy: string | null;
  published: boolean;
  publishedIsDraft: boolean;
  publishedAt: string | null;
  publishAt: string | null;
}

/** What a version says besides its title, its description and its body (content spec §3d). */
export type PageSays = PageTexts & UnderTheme;

export interface Revision extends PageSays {
  id: string;
  title: string;
  description: string | null;
  /** Whether it's under the title too, or for search engines and cards alone. */
  descriptionShown: boolean;
  /** Whether it's in the site's search and sitemap, and search engines may have it (content spec §6). */
  findable: boolean;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  /** The picture on the cards that lead to it, and when it's shared (content spec §3); null for none. */
  cover: PageCover | null;
  /** How it was written and, where it's a translation, translated (content spec §3e). */
  authorship: Authorship;
  savedAt: string;
  savedBy: string | null;
  /** Whether their writing assistant wrote it (ADR-0008). */
  byAssistant: boolean;
}

export interface RevisionSummary {
  id: string;
  title: string;
  savedAt: string;
  savedBy: string | null;
  byAssistant: boolean;
  shown: boolean;
  scheduled: boolean;
}

/** What a translation is of, and what there is to translate (ADR-0005 of the repository). */
export interface Original {
  id: string;
  path: string;
  /** What the site shows of it or, while it shows none, its draft. */
  current: Revision;
  /** The version the translation was made from. */
  madeFrom: Revision;
}

export interface ContentItem {
  id: string;
  path: string;
  language: SiteLanguage;
  /** Null for what is in Spanish. */
  original: Original | null;
  /** What it's translated to, one for each language that has it; none of a translation's. */
  translations: ContentSummary[];
  createdAt: string;
  publishedRevisionId: string | null;
  publishedAt: string | null;
  scheduledRevisionId: string | null;
  publishAt: string | null;
  draft: Revision;
  revisions: RevisionSummary[];
}

const every = <T>(value: unknown, parse: (item: unknown) => T | undefined): T[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const parsed: T[] = [];
  for (const item of value) {
    const one = parse(item);
    if (one === undefined) {
      return undefined;
    }
    parsed.push(one);
  }
  return parsed;
};

/** The API says it since the covers are there: while both are released, one before them may answer. */
const parseCover = (value: unknown): PageCover | null =>
  isRecord(value) &&
  isString(value.id) &&
  typeof value.x === 'number' &&
  typeof value.y === 'number'
    ? { id: value.id, x: value.x, y: value.y }
    : null;

/** One of the ways there are; one this app doesn't know yet is as good as not said. */
const oneOf = <T extends string>(ways: readonly T[], value: unknown): T | null =>
  ways.find((way) => way === value) ?? null;

/** The API says it since it was asked: while both are released, one before that may answer. */
const parseAuthorship = (value: unknown): Authorship =>
  isRecord(value)
    ? {
        written: oneOf(WRITTEN_BY, value.written),
        translated: oneOf(TRANSLATED_BY, value.translated),
      }
    : NOT_SAID;

/** The API says it since there are translations: while both are released, one before them has none. */
const parseLanguage = (value: unknown): SiteLanguage =>
  isTranslationLanguage(value) ? value : ORIGINAL_LANGUAGE;

const parseSummary = (value: unknown): ContentSummary | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.path) &&
  isString(value.title) &&
  // The API says it since 0.29.0: while both are released, one before it may answer.
  isNullableString(value.description ?? null) &&
  isNullableString(value.theme ?? null) &&
  isString(value.savedAt) &&
  isNullableString(value.savedBy) &&
  isBoolean(value.published) &&
  isBoolean(value.publishedIsDraft) &&
  isNullableString(value.publishedAt) &&
  isNullableString(value.publishAt)
    ? {
        id: value.id,
        path: value.path,
        language: parseLanguage(value.language),
        translationOf: isString(value.translationOf) ? value.translationOf : null,
        isBehind: value.isBehind === true,
        title: value.title,
        description: isString(value.description) ? value.description : null,
        cover: parseCover(value.cover),
        authorship: parseAuthorship(value.authorship),
        theme: isString(value.theme) ? value.theme : null,
        savedAt: value.savedAt,
        savedBy: value.savedBy,
        published: value.published,
        publishedIsDraft: value.publishedIsDraft,
        publishedAt: value.publishedAt,
        publishAt: value.publishAt,
      }
    : undefined;

/** `GET /api/content`'s body: every page, the latest saved first. */
export const parseContentList = (body: unknown): ContentSummary[] | undefined =>
  isRecord(body) ? every(body.items, parseSummary) : undefined;

const PAGE_SAYS = ['theme', 'themeId', 'claim', 'answer', 'sources', 'keywords'] as const;
const textOf = (value: unknown): string | null => (isString(value) ? value : null);

/** A page as its section shows it, and whether the site shows it. */
export type SectionPageSummary = SectionPage & { published: boolean };

const parseSectionPage = (value: unknown): SectionPageSummary | undefined =>
  isRecord(value) &&
  isString(value.path) &&
  isString(value.title) &&
  isNullableString(value.description) &&
  isNullableString(value.theme) &&
  (value.position === null || typeof value.position === 'number') &&
  isNullableString(value.claim) &&
  isNullableString(value.answer) &&
  isNullableString(value.keywords) &&
  isBoolean(value.hasMore) &&
  isBoolean(value.published)
    ? {
        path: value.path,
        title: value.title,
        description: value.description,
        theme: value.theme,
        position: value.position,
        claim: value.claim,
        answer: value.answer,
        keywords: value.keywords,
        hasMore: value.hasMore,
        published: value.published,
      }
    : undefined;

const parseTheme = (value: unknown): SectionTheme | undefined =>
  isRecord(value) && isString(value.id) && isString(value.name)
    ? { id: value.id, name: value.name }
    : undefined;

const parseSection = (value: unknown): Section | undefined => {
  if (
    !isRecord(value) ||
    !isString(value.id) ||
    !isString(value.path) ||
    !isString(value.title) ||
    (value.view !== 'cards' && value.view !== 'questions')
  ) {
    return undefined;
  }
  const { id, path, title, view } = value;
  const themes = every(value.themes, parseTheme);
  return themes && { id, path, title, view, themes };
};

/** The sections, with how each shows its pages and its themes, and every page as its section shows it. */
export interface SiteSections {
  sections: Section[];
  pages: SectionPageSummary[];
}

/** `GET /api/sections`'s body: each page as the site shows it or, where it doesn't, as last saved. */
export const parseSections = (body: unknown): SiteSections | undefined => {
  if (!isRecord(body)) {
    return undefined;
  }
  const sections = every(body.sections, parseSection);
  const pages = every(body.pages, parseSectionPage);
  return sections && pages && { sections, pages };
};

/** A revision in full: `GET /api/content/:id/revisions/:revisionId`'s body, and an item's draft. */
export const parseRevision = (value: unknown): Revision | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.title) &&
  isNullableString(value.description) &&
  isString(value.body) &&
  isNullableString(value.happenedOn) &&
  isNullableString(value.byline) &&
  isString(value.savedAt) &&
  isNullableString(value.savedBy) &&
  isBoolean(value.byAssistant) &&
  PAGE_SAYS.every((field) => isNullableString(value[field] ?? null))
    ? {
        id: value.id,
        title: value.title,
        description: value.description,
        descriptionShown: value.descriptionShown !== false,
        findable: value.findable !== false,
        body: value.body,
        happenedOn: value.happenedOn,
        byline: value.byline,
        cover: parseCover(value.cover),
        authorship: parseAuthorship(value.authorship),
        theme: textOf(value.theme),
        themeId: textOf(value.themeId),
        claim: textOf(value.claim),
        answer: textOf(value.answer),
        sources: textOf(value.sources),
        keywords: textOf(value.keywords),
        savedAt: value.savedAt,
        savedBy: value.savedBy,
        byAssistant: value.byAssistant,
      }
    : undefined;

const parseRevisionSummary = (value: unknown): RevisionSummary | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.title) &&
  isString(value.savedAt) &&
  isNullableString(value.savedBy) &&
  isBoolean(value.byAssistant) &&
  isBoolean(value.shown) &&
  isBoolean(value.scheduled)
    ? {
        id: value.id,
        title: value.title,
        savedAt: value.savedAt,
        savedBy: value.savedBy,
        byAssistant: value.byAssistant,
        shown: value.shown,
        scheduled: value.scheduled,
      }
    : undefined;

const parseOriginal = (value: unknown): Original | null => {
  if (!isRecord(value) || !isString(value.id) || !isString(value.path)) {
    return null;
  }
  const current = parseRevision(value.current);
  const madeFrom = parseRevision(value.madeFrom);
  return current && madeFrom ? { id: value.id, path: value.path, current, madeFrom } : null;
};

/** `GET /api/content/:id`'s body: the item, its draft in full and every revision, the latest first. */
export const parseContentItem = (body: unknown): ContentItem | undefined => {
  if (
    !isRecord(body) ||
    !isString(body.id) ||
    !isString(body.path) ||
    !isString(body.createdAt) ||
    !isNullableString(body.publishedRevisionId) ||
    !isNullableString(body.publishedAt) ||
    !isNullableString(body.scheduledRevisionId) ||
    !isNullableString(body.publishAt)
  ) {
    return undefined;
  }
  const draft = parseRevision(body.draft);
  const revisions = every(body.revisions, parseRevisionSummary);
  return draft && revisions
    ? {
        id: body.id,
        path: body.path,
        language: parseLanguage(body.language),
        original: parseOriginal(body.original),
        translations: every(body.translations ?? [], parseSummary) ?? [],
        createdAt: body.createdAt,
        publishedRevisionId: body.publishedRevisionId,
        publishedAt: body.publishedAt,
        scheduledRevisionId: body.scheduledRevisionId,
        publishAt: body.publishAt,
        draft,
        revisions,
      }
    : undefined;
};

/** An address the site had, sent on to where its page is now (step C3c). */
export interface RedirectEntry {
  id: string;
  from: string;
  to: string;
  createdAt: string;
}

const parseRedirect = (value: unknown): RedirectEntry | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.from) &&
  isString(value.to) &&
  isString(value.createdAt)
    ? { id: value.id, from: value.from, to: value.to, createdAt: value.createdAt }
    : undefined;

/** `GET /api/redirects`'s body: every redirect, by the address it starts from. */
export const parseRedirects = (body: unknown): RedirectEntry[] | undefined =>
  isRecord(body) ? every(body.redirects, parseRedirect) : undefined;

/** One the site is, or isn't, offered in besides Spanish. */
export interface OfferedLanguage {
  language: TranslationLanguage;
  shown: boolean;
}

export interface ShortTexts {
  units: TextUnit[];
  translations: TextTranslation[];
}
/** A text's translation, as it was last saved and as the site says it. */
export interface TextTranslation {
  spanish: string;
  draft: string | null;
  shown: string | null;
}
/** Something the site says besides its pages: an entry of the menu, a block of the home page, a picture. */
export interface TextUnit {
  place: TextPlace;
  /** Which block of the home page; null for the rest. */
  block: HomeBlockType | null;
  /** The picture its text says what is seen in. */
  image: { id: string; width: number } | null;
  /** Whether the site has it now, or only a draft does. */
  onSite: boolean;
  texts: string[];
}

const parseOffered = (value: unknown): OfferedLanguage | undefined =>
  isRecord(value) && isTranslationLanguage(value.language) && isBoolean(value.shown)
    ? { language: value.language, shown: value.shown }
    : undefined;

/** `GET /api/languages`'s body: every language there can be translations to. */
export const parseOfferedLanguages = (body: unknown): OfferedLanguage[] | undefined =>
  isRecord(body) ? every(body.languages, parseOffered) : undefined;

const parseUnit = (value: unknown): TextUnit | undefined => {
  if (!isRecord(value) || !isBoolean(value.onSite) || !Array.isArray(value.texts)) {
    return undefined;
  }
  const { image, block, onSite } = value;
  const place = TEXT_PLACES.find((one) => one === value.place);
  const texts = every(value.texts, parseWord);
  const isBlock = block === null || HOME_BLOCK_TYPES.some((one) => one === block);
  const isImage =
    image === null || (isRecord(image) && isString(image.id) && typeof image.width === 'number');
  return place && texts && isBlock && isImage
    ? { place, onSite, texts, block: block as TextUnit['block'], image: image as TextUnit['image'] }
    : undefined;
};
const parseTranslation = (value: unknown): TextTranslation | undefined =>
  isRecord(value) &&
  isString(value.spanish) &&
  isNullableString(value.draft) &&
  isNullableString(value.shown)
    ? { spanish: value.spanish, draft: value.draft, shown: value.shown }
    : undefined;

/** `GET /api/languages/:language/texts`'s body: what the site says besides its pages, and its translations. */
export const parseShortTexts = (body: unknown): ShortTexts | undefined => {
  const units = isRecord(body) ? every(body.units, parseUnit) : undefined;
  const translations = isRecord(body) ? every(body.translations, parseTranslation) : undefined;
  return units && translations && { units, translations };
};

const parseLink = (value: unknown): SiteLink | undefined =>
  isRecord(value) && isString(value.path) && isNullableString(value.anchor)
    ? { path: value.path, anchor: value.anchor }
    : undefined;

const parseWord = (value: unknown): string | undefined => (isString(value) ? value : undefined);

const parseLinkedPage = (value: unknown): LinkedPage | undefined => {
  if (
    !isRecord(value) ||
    !isString(value.id) ||
    !isString(value.path) ||
    !isString(value.title) ||
    !isBoolean(value.shown)
  ) {
    return undefined;
  }
  const anchors = every(value.anchors, parseWord);
  const shownAnchors = every(value.shownAnchors, parseWord);
  const links = every(value.links, parseLink);
  const shownLinks = every(value.shownLinks, parseLink);
  return anchors && shownAnchors && links && shownLinks
    ? {
        id: value.id,
        path: value.path,
        title: value.title,
        shown: value.shown,
        anchors,
        shownAnchors,
        links,
        shownLinks,
      }
    : undefined;
};

const parseGoneLink = (value: unknown): GoneLink | undefined =>
  isRecord(value) && isString(value.url) && isString(value.since)
    ? { url: value.url, since: value.since }
    : undefined;

/** Where the site has a link to another that is gone; `mended`, the last version saved no longer does. */
export type GonePlace = { mended: boolean } & (
  { in: 'page'; id: string; title: string } | { in: 'home' | 'menu' }
);

/** The links to other sites that lead nowhere any more, and when they were last looked at. */
export interface GoneLinks {
  checkedAt: string | null;
  links: (GoneLink & { places: GonePlace[] })[];
}

const parseGonePlace = (value: unknown): GonePlace | undefined => {
  if (!isRecord(value) || !isBoolean(value.mended)) {
    return undefined;
  }
  const { mended } = value;
  if (value.in === 'home' || value.in === 'menu') {
    return { in: value.in, mended };
  }
  return value.in === 'page' && isString(value.id) && isString(value.title)
    ? { in: 'page', id: value.id, title: value.title, mended }
    : undefined;
};

/** `GET /api/content/gone-links`'s body. */
export const parseGoneLinks = (body: unknown): GoneLinks | undefined => {
  if (!isRecord(body) || !isNullableString(body.checkedAt)) {
    return undefined;
  }
  const links = every(body.links, (one) => {
    const link = parseGoneLink(one);
    const places = isRecord(one) ? every(one.places, parseGonePlace) : undefined;
    return link && places ? { ...link, places } : undefined;
  });
  return links && { checkedAt: body.checkedAt, links };
};

/** `GET /api/content/links`'s body: what a link may lead to on the site, and the links there are. */
export const parseLinks = (body: unknown): LinkedSite | undefined => {
  if (!isRecord(body)) {
    return undefined;
  }
  const pages = every(body.pages, parseLinkedPage);
  const redirects = every(body.redirects, (one) =>
    isRecord(one) && isString(one.from) && isString(one.to)
      ? { from: one.from, to: one.to }
      : undefined,
  );
  // An API of before it says nothing of them, for the minutes a release takes.
  const gone = body.gone === undefined ? [] : every(body.gone, parseGoneLink);
  return pages && redirects && gone ? { pages, redirects, gone } : undefined;
};

/** A version of a document that goes in versions: the menu and the footer, or the home page (content spec §3). */
export interface DocumentRevision<D> {
  id: string;
  document: D;
  savedAt: string;
  savedBy: string | null;
  byAssistant: boolean;
}

export interface DocumentState<D> {
  draft: DocumentRevision<D> | null;
  publishedAt: string | null;
  revisions: (Omit<DocumentRevision<D>, 'document'> & { shown: boolean })[];
}

/** The answers about such a document: one version in full, and the draft with every version, the latest first. */
const documentParsers = <D>(problems: (document: unknown) => readonly unknown[]) => {
  const revision = (value: unknown): DocumentRevision<D> | undefined =>
    isRecord(value) &&
    isString(value.id) &&
    problems(value.document).length === 0 &&
    isString(value.savedAt) &&
    isNullableString(value.savedBy)
      ? {
          id: value.id,
          document: value.document as D,
          savedAt: value.savedAt,
          savedBy: value.savedBy,
          // The API says it since an assistant may save one: while both are released, one before that may answer.
          byAssistant: value.byAssistant === true,
        }
      : undefined;
  const state = (body: unknown): DocumentState<D> | undefined => {
    if (!isRecord(body) || !isNullableString(body.publishedAt)) {
      return undefined;
    }
    const draft = body.draft === null ? null : revision(body.draft);
    const revisions = every(body.revisions, (value) =>
      isRecord(value) &&
      isString(value.id) &&
      isString(value.savedAt) &&
      isNullableString(value.savedBy) &&
      isBoolean(value.shown)
        ? {
            id: value.id,
            savedAt: value.savedAt,
            savedBy: value.savedBy,
            byAssistant: value.byAssistant === true,
            shown: value.shown,
          }
        : undefined,
    );
    return draft !== undefined && revisions
      ? { draft, publishedAt: body.publishedAt, revisions }
      : undefined;
  };
  return { revision, state };
};

/** `GET /api/navigation`'s body, and `GET /api/navigation/revisions/:id`'s. */
export const { state: parseNavigation, revision: parseNavigationRevision } =
  documentParsers<SiteNavigation>(navigationProblems);

/** `GET /api/home`'s body, and `GET /api/home/revisions/:id`'s. */
export const { state: parseHome, revision: parseHomeRevision } =
  documentParsers<SiteHome>(homeProblems);

/** A feed (content spec §3c) with what it brought, kept off the site or not, and how reading it goes. */
export interface Feed extends SiteFeed {
  items: ({ hidden: boolean } & FeedItem)[];
  /** Its last reading, and the last that went well; null before the first. */
  readAt: string | null;
  succeededAt: string | null;
  /** What went wrong the last time. */
  problem: string | null;
}

const isFeedKind = (value: unknown): value is FeedKind =>
  (FEED_KINDS as readonly unknown[]).includes(value);

const parseFeedItem = (value: unknown): Feed['items'][number] | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.title) &&
  isString(value.url) &&
  isNullableString(value.summary) &&
  isString(value.at) &&
  isNullableString(value.endsAt) &&
  isNullableString(value.place) &&
  isNullableString(value.image) &&
  isBoolean(value.hidden)
    ? {
        id: value.id,
        title: value.title,
        url: value.url,
        summary: value.summary,
        at: value.at,
        endsAt: value.endsAt,
        place: value.place,
        image: value.image,
        hidden: value.hidden,
      }
    : undefined;

/** `GET /api/feeds`'s body: every feed, in the order they were added. */
export const parseFeeds = (body: unknown): Feed[] | undefined =>
  isRecord(body)
    ? every(body.feeds, (value) => {
        if (
          !isRecord(value) ||
          !isString(value.id) ||
          !isFeedKind(value.kind) ||
          !isString(value.name) ||
          !isString(value.url) ||
          !isNullableString(value.readAt) ||
          !isNullableString(value.succeededAt) ||
          !isNullableString(value.problem)
        ) {
          return undefined;
        }
        const items = every(value.items, parseFeedItem);
        return items === undefined
          ? undefined
          : {
              id: value.id,
              kind: value.kind,
              name: value.name,
              url: value.url,
              items,
              readAt: value.readAt,
              succeededAt: value.succeededAt,
              problem: value.problem,
            };
      })
    : undefined;

/** A picture of the library's (content spec §3), and where it is. */
export interface LibraryImage extends SiteImage {
  addedAt: string;
  addedBy: string | null;
  byAssistant: boolean;
  /** The pages that have it, as they were last saved or as the site shows them. */
  pages: { id: string; path: string; title: string }[];
  /** Whether the home page has it. */
  onHome: boolean;
}

export interface ImageLibrary {
  /** Whether there's where to keep one: with nowhere, none is added. */
  on: boolean;
  images: LibraryImage[];
}

const isSize = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

/** An API from before a picture said whose it is doesn't, while both are released. */
const isCredit = (value: unknown): value is ImageCredit | null | undefined =>
  value === null ||
  value === undefined ||
  (isRecord(value) && isString(value.text) && isNullableString(value.url));

/** A picture alone: what adding one answers. */
export const parseImage = (value: unknown): SiteImage | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.alt) &&
  isSize(value.width) &&
  isSize(value.height) &&
  isCredit(value.credit)
    ? {
        id: value.id,
        alt: value.alt,
        width: value.width,
        height: value.height,
        credit: value.credit ?? null,
      }
    : undefined;

/** `GET /api/images`'s body: the library, the last added first. */
export const parseLibrary = (body: unknown): ImageLibrary | undefined => {
  const images = isRecord(body)
    ? every(body.images, (value): LibraryImage | undefined => {
        const image = parseImage(value);
        if (!image || !isRecord(value)) {
          return undefined;
        }
        const { addedAt, addedBy, byAssistant, onHome } = value;
        const pages = every(value.pages, (page) =>
          isRecord(page) && isString(page.id) && isString(page.path) && isString(page.title)
            ? { id: page.id, path: page.path, title: page.title }
            : undefined,
        );
        return pages &&
          isString(addedAt) &&
          isNullableString(addedBy) &&
          isBoolean(byAssistant) &&
          isBoolean(onHome)
          ? { ...image, addedAt, addedBy, byAssistant, onHome, pages }
          : undefined;
      })
    : undefined;
  return images && isRecord(body) && isBoolean(body.on) ? { on: body.on, images } : undefined;
};

export const NOTICE_STATES = ['toCome', 'shown', 'hidden', 'ended'] as const;
export type NoticeState = (typeof NOTICE_STATES)[number];

/** A line over the site's menu, with what the site makes of it now. */
export interface Notice {
  id: string;
  text: string;
  pageId: string | null;
  url: string | null;
  startsAt: string;
  endsAt: string | null;
  state: NoticeState;
}

const isNoticeState = (value: unknown): value is NoticeState =>
  (NOTICE_STATES as readonly unknown[]).includes(value);

/** `GET /api/notices`'s body: every notice, the last to start first. */
export const parseNotices = (body: unknown): Notice[] | undefined =>
  isRecord(body)
    ? every(body.notices, (value) =>
        isRecord(value) &&
        isString(value.id) &&
        isString(value.text) &&
        isNullableString(value.pageId) &&
        isNullableString(value.url) &&
        isString(value.startsAt) &&
        isNullableString(value.endsAt) &&
        isNoticeState(value.state)
          ? {
              id: value.id,
              text: value.text,
              pageId: value.pageId,
              url: value.url,
              startsAt: value.startsAt,
              endsAt: value.endsAt,
              state: value.state,
            }
          : undefined,
      )
    : undefined;
