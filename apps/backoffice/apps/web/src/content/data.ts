import type { SiteHome } from '@backoffice/domain/home';
import type { PageCover } from '@backoffice/domain/images';
import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { LinkedSite } from '@backoffice/domain/links';
import type { Section } from '@backoffice/domain/section-pages';

import { EMPTY_NAVIGATION, type SiteNavigation } from '@backoffice/domain/navigation';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';

import { getFromApi } from '@/api';
import { isRecord, isUnavailable, readFromApi, UNAVAILABLE, type Unavailable } from '@/data';
import { forwardedRequest, PAGE_OF } from '@/session';

import type { PageOption } from './navigation-draft';
import type { Drawings } from './SiteFrame';

import { type Against, againstOf } from './against';
import { drawingsOf } from './drawings';
import {
  type ContentItem,
  type ContentSummary,
  type DocumentRevision,
  type DocumentState,
  type ImageLibrary,
  parseContentItem,
  parseContentList,
  parseFeeds,
  parseGoneLinks,
  parseHome,
  parseHomeRevision,
  parseLibrary,
  parseLinks,
  parseNavigation,
  parseNavigationRevision,
  parseNotices,
  parseOfferedLanguages,
  parseRedirects,
  parseRevision,
  parseSections,
  parseShortTexts,
  type Revision,
  type SectionPageSummary,
} from './types';

/** What the content's pages read (docs/spec/staff-api.md, M7), each checked before a page renders it. */

/** Every page, and their translations. Asked for once, however many parts of a page need it. */
const getEverything = cache(() => readFromApi('/api/content', parseContentList));

/** Those in Spanish, the latest saved first: what a link leads to, whatever they are translated to. */
export const getContentList = async (): Promise<ContentSummary[] | Unavailable> => {
  const all = await getEverything();
  return isUnavailable(all) ? all : all.filter(({ translationOf }) => translationOf === null);
};

/** The translations of each page that has any, by what they translate. */
export const getTranslations = async (): Promise<ReadonlyMap<string | null, ContentSummary[]>> => {
  const all = await getEverything();
  return Map.groupBy(
    isUnavailable(all) ? [] : all.filter(({ translationOf }) => translationOf !== null),
    ({ translationOf }) => translationOf,
  );
};

/** The address of the translation, to a language, of the page that one at `path` hangs from; none where there's none. */
export const getTranslatedSection = async (
  path: string,
  language: TranslationLanguage,
): Promise<string | undefined> => {
  const above = path.slice(0, path.lastIndexOf('/'));
  const [pages, translations] = await Promise.all([getContentList(), getTranslations()]);
  const section = isUnavailable(pages) ? undefined : pages.find((page) => page.path === above);
  return section && translations.get(section.id)?.find((one) => one.language === language)?.path;
};

/** The sections, with how each shows its pages and its themes, and every page as its section shows it. */
export const getSections = () => readFromApi('/api/sections', parseSections);

/** What a page's links may lead to, and the links to it. */
export const getLinks = () => readFromApi('/api/content/links', parseLinks);

/** Enlaces rotos: the site's links to others that lead nowhere any more, each with where it is. */
export const getGoneLinks = () => readFromApi('/api/content/gone-links', parseGoneLinks);

/** Redirecciones: every one, by the address it starts from. */
export const getRedirects = () => readFromApi('/api/redirects', parseRedirects);

/** Idiomas de la web: which it's offered in, of those there can be translations to. */
export const getOfferedLanguages = () => readFromApi('/api/languages', parseOfferedLanguages);

/** Whether «Traducir con IA» is there to be used (ADR-0009); not, where the API doesn't say. */
export const canTranslate = async (): Promise<boolean> => {
  const answer = await readFromApi('/api/translating', (body) =>
    isRecord(body) && typeof body.available === 'boolean' ? { is: body.available } : undefined,
  );
  return !isUnavailable(answer) && answer.is;
};

/** What the site says besides its pages, and its translations to a language. */
export const getShortTexts = (language: TranslationLanguage) =>
  readFromApi(`/api/languages/${language}/texts`, parseShortTexts);

/** One read of an item's: 404 (or an id that isn't one, 400) is the not-found page, a lost session sign-in again. */
const readOne = async <T>(
  path: string,
  pattern: string,
  parse: (body: unknown) => T | undefined,
): Promise<T | Unavailable> => {
  let answer;
  try {
    answer = await getFromApi(path, await forwardedRequest());
  } catch (error) {
    console.error(`The API could not be reached for ${pattern}`, error);
    return UNAVAILABLE;
  }
  if (answer.status === 401) {
    redirect(PAGE_OF['signed-out']);
  }
  if (answer.status === 404 || answer.status === 400) {
    notFound();
  }
  const parsed = answer.status === 200 ? parse(answer.body) : undefined;
  if (parsed === undefined) {
    console.error(`The API answered ${answer.status} for ${pattern}`);
    return UNAVAILABLE;
  }
  return parsed;
};

/** A page with its draft and its revisions. */
export const getContentItem = (id: string) =>
  readOne(`/api/content/${encodeURIComponent(id)}`, '/api/content/:id', parseContentItem);

/** One revision of an item, in full. */
export const getRevision = (id: string, revisionId: string) =>
  readOne(
    `/api/content/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}`,
    '/api/content/:id/revisions/:revisionId',
    parseRevision,
  );

/** Menú y pie: the draft in full, and every version. */
export const getNavigation = () => readFromApi('/api/navigation', parseNavigation);

/** One version of the menu and the footer, in full. */
export const getNavigationRevision = (id: string) =>
  readOne(
    `/api/navigation/revisions/${encodeURIComponent(id)}`,
    '/api/navigation/revisions/:id',
    parseNavigationRevision,
  );

/** Portada: the draft in full, and every version. */
export const getHome = () => readFromApi('/api/home', parseHome);

/** One version of the home page, in full. */
export const getHomeRevision = (id: string) =>
  readOne(
    `/api/home/revisions/${encodeURIComponent(id)}`,
    '/api/home/revisions/:id',
    parseHomeRevision,
  );

/** Fuentes: every one, with what it brought. */
export const getFeeds = () => readFromApi('/api/feeds', parseFeeds);

/** Imágenes: every one, the last added first, with where it is. */
export const getLibrary = () => readFromApi('/api/images', parseLibrary);

/** Avisos: every one, the last to start first. */
export const getNotices = () => readFromApi('/api/notices', parseNotices);

/** A page of the site's as those around it show it: as the site has it, or as last saved while it doesn't. */
export type PageAround = SectionPageSummary & { id: string; cover: PageCover | null };

/** What the site has around a page: its published menu and footer, its pages, its sections and the pictures. */
export interface SiteAround {
  /** Those it doesn't show yet too. */
  pages: PageAround[];
  /** The pages that show those under them, with their themes. */
  sections: Section[];
  navigation: SiteNavigation;
  drawings: Drawings;
  /** The pictures it may have. */
  library: ImageLibrary;
  /** What its links may lead to, and what links to it; none where the API doesn't say. The page doesn't wait for it. */
  links: Promise<LinkedSite | null>;
}

/** The version of a document the site shows, in full; none while it shows none, or where the API doesn't say. */
const shownOf = async <D>(
  { draft, revisions }: DocumentState<D>,
  read: (id: string) => Promise<DocumentRevision<D> | Unavailable>,
): Promise<D | undefined> => {
  const shown = revisions.find((revision) => revision.shown);
  if (shown === undefined) {
    return undefined;
  }
  if (draft?.id === shown.id) {
    return draft.document;
  }
  const revision = await read(shown.id);
  return isUnavailable(revision) ? undefined : revision.document;
};
export const getShownHome = (home: DocumentState<SiteHome>) => shownOf(home, getHomeRevision);

export const getShownNavigation = (navigation: DocumentState<SiteNavigation>) =>
  shownOf(navigation, getNavigationRevision);

const publishedNavigation = async (): Promise<SiteNavigation> => {
  const navigation = await getNavigation();
  const shown = isUnavailable(navigation) ? undefined : await getShownNavigation(navigation);
  return shown ?? EMPTY_NAVIGATION;
};

/** For a page's preview. What the API doesn't say is left out of it, which stops nobody from writing. */
export const getSiteAround = async (): Promise<SiteAround> => {
  const links = getLinks().then(
    (read) => (isUnavailable(read) ? null : read),
    // A session that ended meanwhile, which the other reads say too.
    () => null,
  );
  const [list, read, navigation, library] = await Promise.all([
    getContentList(),
    getSections(),
    publishedNavigation(),
    getLibrary(),
  ]);
  const { sections, pages } = isUnavailable(read) ? { sections: [], pages: [] } : read;
  const items = new Map(isUnavailable(list) ? [] : list.map((item) => [item.path, item]));
  return {
    pages: pages.flatMap((page) => {
      const item = items.get(page.path);
      return item ? [{ ...page, id: item.id, cover: item.cover }] : [];
    }),
    sections,
    navigation,
    drawings: drawingsOf(navigation),
    library: isUnavailable(library) ? { on: false, images: [] } : library,
    links,
  };
};

/**
 * What a version of an item is compared with, the one it starts with already read: for one saved, `isSaved`, any other;
 * for what is being written on top of it, it too.
 */
export const getAgainst = async (
  { id, revisions }: ContentItem,
  seen: Revision,
  isSaved = false,
): Promise<Against> => {
  const against = againstOf(id, revisions, isSaved ? seen.id : null);
  const { first } = against;
  const start = first === null || first === seen.id ? seen : await getRevision(id, first);
  return {
    ...against,
    read: Object.fromEntries(
      [seen, ...(isUnavailable(start) ? [] : [start])].map((one) => [one.id, one]),
    ),
  };
};

/** The site's pages as a link may choose one, by their address. */
export const pageOptions = (items: readonly ContentSummary[]): PageOption[] =>
  items
    .map(({ id, title, path, published }) => ({ id, title, path, published }))
    .toSorted((a, b) => (a.path < b.path ? -1 : 1));
