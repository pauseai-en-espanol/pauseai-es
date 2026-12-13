import { notFound, redirect } from 'next/navigation';

import { getFromApi } from '@/api';
import { readFromApi, UNAVAILABLE, type Unavailable } from '@/data';
import { forwardedRequest, PAGE_OF } from '@/session';

import {
  parseAudience,
  parseMailing,
  parseMailingFrom,
  parseMailingList,
  parseRecipients,
} from './types';

/** What Correos' pages read (member emails spec §8), each checked before a page renders it. */

export const getMailings = () => readFromApi('/api/mailings', parseMailingList);

/** Who the signed-in admin's emails come from (PLAN R103); unavailable where nothing can be sent. */
export const getMailingFrom = () => readFromApi('/api/mailings/from', parseMailingFrom);

/** One read of an email's: 404 (or an id that isn't one, 400) is the not-found page, a lost session sign-in again. */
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

export const getMailing = (id: string) =>
  readOne(`/api/mailings/${encodeURIComponent(id)}`, '/api/mailings/:id', parseMailing);

/** Who a draft would reach now; `cursor` is the API's, for the next page of names. */
export const getAudience = (id: string, cursor?: string) =>
  readOne(
    `/api/mailings/${encodeURIComponent(id)}/audience${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`,
    '/api/mailings/:id/audience',
    parseAudience,
  );

export const getRecipients = (id: string, cursor?: string) =>
  readOne(
    `/api/mailings/${encodeURIComponent(id)}/recipients${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`,
    '/api/mailings/:id/recipients',
    parseRecipients,
  );

/** An email, for a page that isn't its own (Personas choosing for it): unavailable rather than not found. */
export const findMailing = (id: string) =>
  readFromApi(`/api/mailings/${encodeURIComponent(id)}`, parseMailing);
