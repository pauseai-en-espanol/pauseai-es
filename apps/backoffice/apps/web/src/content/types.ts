import { isNullableString, isRecord, isString } from '@/data';

/** The content's answers from the API (docs/spec/staff-api.md, M7), checked before a page renders them. */

export const CONTENT_KINDS = ['page', 'article'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

const isKind = (value: unknown): value is ContentKind =>
  (CONTENT_KINDS as readonly unknown[]).includes(value);
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

export interface ContentSummary {
  id: string;
  kind: ContentKind;
  path: string;
  title: string;
  savedAt: string;
  savedBy: string | null;
  published: boolean;
  publishedIsDraft: boolean;
  publishedAt: string | null;
  publishAt: string | null;
}

export interface Revision {
  id: string;
  title: string;
  description: string | null;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  savedAt: string;
  savedBy: string | null;
}

export interface RevisionSummary {
  id: string;
  title: string;
  savedAt: string;
  savedBy: string | null;
  shown: boolean;
  scheduled: boolean;
}

export interface ContentItem {
  id: string;
  kind: ContentKind;
  path: string;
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

const parseSummary = (value: unknown): ContentSummary | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isKind(value.kind) &&
  isString(value.path) &&
  isString(value.title) &&
  isString(value.savedAt) &&
  isNullableString(value.savedBy) &&
  isBoolean(value.published) &&
  isBoolean(value.publishedIsDraft) &&
  isNullableString(value.publishedAt) &&
  isNullableString(value.publishAt)
    ? {
        id: value.id,
        kind: value.kind,
        path: value.path,
        title: value.title,
        savedAt: value.savedAt,
        savedBy: value.savedBy,
        published: value.published,
        publishedIsDraft: value.publishedIsDraft,
        publishedAt: value.publishedAt,
        publishAt: value.publishAt,
      }
    : undefined;

/** `GET /api/content`'s body: every page and article, the latest saved first. */
export const parseContentList = (body: unknown): ContentSummary[] | undefined =>
  isRecord(body) ? every(body.items, parseSummary) : undefined;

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
  isNullableString(value.savedBy)
    ? {
        id: value.id,
        title: value.title,
        description: value.description,
        body: value.body,
        happenedOn: value.happenedOn,
        byline: value.byline,
        savedAt: value.savedAt,
        savedBy: value.savedBy,
      }
    : undefined;

const parseRevisionSummary = (value: unknown): RevisionSummary | undefined =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.title) &&
  isString(value.savedAt) &&
  isNullableString(value.savedBy) &&
  isBoolean(value.shown) &&
  isBoolean(value.scheduled)
    ? {
        id: value.id,
        title: value.title,
        savedAt: value.savedAt,
        savedBy: value.savedBy,
        shown: value.shown,
        scheduled: value.scheduled,
      }
    : undefined;

/** `GET /api/content/:id`'s body: the item, its draft in full and every revision, the latest first. */
export const parseContentItem = (body: unknown): ContentItem | undefined => {
  if (
    !isRecord(body) ||
    !isString(body.id) ||
    !isKind(body.kind) ||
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
        kind: body.kind,
        path: body.path,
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
