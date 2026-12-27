'use client';

import type { SiteNavigation } from '@backoffice/domain/navigation';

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

/** A new page at `path`, with its first revision. */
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

/** A version of the menu, the footer and the channels, which becomes the draft (content spec §3b). */
export const saveNavigation = (document: SiteNavigation) =>
  send('POST', '/api/navigation/revisions', { document });

/** The site shows that version of them: Publicación. */
export const publishNavigation = (revisionId: string) =>
  send('POST', '/api/navigation/publish', { revisionId });

export interface NoticeFields {
  text: string;
  pageId: string | null;
  url: string | null;
  startsAt: string;
  endsAt: string | null;
}

/** A line over the site's menu, from its start to its end: Publicación. */
export const addNotice = (notice: NoticeFields) => send('POST', '/api/notices', notice);

export const changeNotice = (id: string, notice: NoticeFields) =>
  send('PUT', `/api/notices/${encodeURIComponent(id)}`, notice);

/** Off the site now, or never on it if it hadn't started. */
export const endNotice = (id: string) => send('POST', `/api/notices/${encodeURIComponent(id)}/end`);
