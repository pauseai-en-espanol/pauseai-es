import { EMPTY_NAVIGATION, type SiteNavigation } from '@backoffice/domain/navigation';
import { notFound, redirect } from 'next/navigation';

import { getFromApi } from '@/api';
import { isUnavailable, readFromApi, UNAVAILABLE, type Unavailable } from '@/data';
import { forwardedRequest, PAGE_OF } from '@/session';

import type { PageCard } from './navigation-draft';
import type { Drawings } from './SiteFrame';

import { drawingsOf } from './drawings';
import {
  type ContentItem,
  type ContentSummary,
  parseContentItem,
  parseContentList,
  parseNavigation,
  parseNavigationRevision,
  parseNotices,
  parseRedirects,
  parseRevision,
  type Revision,
} from './types';

/** What the content's pages read (docs/spec/staff-api.md, M7), each checked before a page renders it. */

/** Páginas y artículos: every one, the latest saved first. */
export const getContentList = () => readFromApi('/api/content', parseContentList);

/** Redirecciones: every one, by the address it starts from. */
export const getRedirects = () => readFromApi('/api/redirects', parseRedirects);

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

/** A page or article with its draft and its revisions. */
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

/** Avisos: every one, the last to start first. */
export const getNotices = () => readFromApi('/api/notices', parseNotices);

/** What the site has around a page: its published menu and footer, and its pages. */
export interface SiteAround {
  pages: PageCard[];
  navigation: SiteNavigation;
  drawings: Drawings;
}

const publishedNavigation = async (): Promise<SiteNavigation> => {
  const navigation = await getNavigation();
  const shown = isUnavailable(navigation)
    ? undefined
    : navigation.revisions.find((revision) => revision.shown);
  if (isUnavailable(navigation) || shown === undefined) {
    return EMPTY_NAVIGATION;
  }
  if (navigation.draft?.id === shown.id) {
    return navigation.draft.document;
  }
  const revision = await getNavigationRevision(shown.id);
  return isUnavailable(revision) ? EMPTY_NAVIGATION : revision.document;
};

/** For a page's preview. What the API doesn't say is left out of it, which stops nobody from writing. */
export const getSiteAround = async (): Promise<SiteAround> => {
  const [list, navigation] = await Promise.all([getContentList(), publishedNavigation()]);
  return {
    pages: isUnavailable(list) ? [] : pageOptions(list),
    navigation,
    drawings: drawingsOf(navigation),
  };
};

/** The version of an item the site shows, for what another would change; none where it shows none. */
export const getShownRevision = async ({
  id,
  publishedRevisionId,
  draft,
}: ContentItem): Promise<Revision | null> => {
  if (publishedRevisionId === null) {
    return null;
  }
  if (publishedRevisionId === draft.id) {
    return draft;
  }
  const revision = await getRevision(id, publishedRevisionId);
  return isUnavailable(revision) ? null : revision;
};

/** The site's pages as a link may choose one, by their address. */
export const pageOptions = (items: readonly ContentSummary[]): PageCard[] =>
  items
    .map(({ id, title, description, path, published }) => ({
      id,
      title,
      description,
      path,
      published,
    }))
    .toSorted((a, b) => (a.path < b.path ? -1 : 1));
