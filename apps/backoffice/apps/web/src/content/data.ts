import { notFound, redirect } from 'next/navigation';

import { getFromApi } from '@/api';
import { isUnavailable, readFromApi, UNAVAILABLE, type Unavailable } from '@/data';
import { forwardedRequest, PAGE_OF } from '@/session';

import type { PageOption } from './navigation-draft';

import {
  type ContentSummary,
  parseContentItem,
  parseContentList,
  parseNavigation,
  parseNavigationRevision,
  parseNotices,
  parseRedirects,
  parseRevision,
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

/** The pages right under an address, a section's; none while the API doesn't say, which stops nobody from writing. */
export const getPagesUnder = async (path: string): Promise<PageOption[]> => {
  const list = await getContentList();
  return isUnavailable(list)
    ? []
    : pageOptions(list).filter((page) => page.path.slice(0, page.path.lastIndexOf('/')) === path);
};

/** The site's pages as a link may choose one, by their address. */
export const pageOptions = (items: readonly ContentSummary[]): PageOption[] =>
  items
    .map(({ id, title, path, published }) => ({ id, title, path, published }))
    .toSorted((a, b) => (a.path < b.path ? -1 : 1));
