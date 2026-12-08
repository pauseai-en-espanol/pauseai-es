'use client';

import { send } from '@/write';

import type { ContentKind } from './types';

/** The content's calls to the API from the browser (docs/spec/staff-api.md, M7), through write.ts. */

export interface RevisionFields {
  title: string;
  description: string | null;
  body: string;
  happenedOn: string | null;
  byline: string | null;
}

/** A new page or article at `path`, with its first revision. */
export const createContent = (content: RevisionFields & { kind: ContentKind; path: string }) =>
  send('POST', '/api/content', content);

/** A new revision of an item, which becomes its draft. */
export const saveRevision = (id: string, revision: RevisionFields) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/revisions`, revision);

/** The site shows `revisionId` of the item: Publicación and admins. */
export const publishRevision = (id: string, revisionId: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/publish`, { revisionId });

/** The site stops showing the item: Publicación and admins. */
export const withdrawContent = (id: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/withdraw`);

/** Moves the item to `path`; its old address redirects there (step C3c): Publicación and admins. */
export const moveContent = (id: string, path: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/move`, { path });

/** A redirect from an address the site had to a page's: Publicación and admins. */
export const addRedirect = (from: string, to: string) =>
  send('POST', '/api/redirects', { from, to });

/** Removes a redirect: Publicación and admins. */
export const removeRedirect = (id: string) =>
  send('DELETE', `/api/redirects/${encodeURIComponent(id)}`);
