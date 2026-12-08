import { notFound, redirect } from 'next/navigation';

import { getFromApi } from '@/api';
import { readFromApi, UNAVAILABLE, type Unavailable } from '@/data';
import { forwardedRequest, PAGE_OF } from '@/session';

import { parseContentItem, parseContentList, parseRedirects, parseRevision } from './types';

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
