import type { DB } from '@backoffice/db/generated/db';
import type { Authorship } from '@backoffice/domain/authorship';
import type { Doubt } from '@backoffice/domain/doubts';
import type { PageCover } from '@backoffice/domain/images';
import type { SiteLanguage, TranslationLanguage } from '@backoffice/domain/languages';
import type { GoneLink, Linked, LinkedSite } from '@backoffice/domain/links';
import type { Transaction } from 'kysely';

import { sql } from 'kysely';

import { linkedOf } from './linked.js';

/**
 * The site's content as the staff app writes and reads it (content spec §3, step C1): items, their revisions, what the
 * site shows. Who may do what is the database's (migration content): these queries run in the actor's transaction.
 */

/** Redacción and Publicación: who reads and writes the content. Not admins as such (PLAN R105). */
export const CONTENT = sql<{
  ok: boolean;
}>`SELECT private.staff_can('redaccion', 'publicacion') AS ok`;

export const CONTENT_KINDS = ['page', 'article', 'doubt'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/** Where an item is on the site and what it is: what a change to it makes the site refresh. */
export interface SiteItem {
  path: string;
  kind: ContentKind;
}

/** An address of the site, as the database takes it: lower case segments of letters, digits and single hyphens. */
export const CONTENT_PATH = '^(/[a-z0-9]+(-[a-z0-9]+)*)+$';

const instant = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);

/** A version's cover, as `PageCover` has it. */
const coverOf = (version: string) =>
  sql.raw(`CASE WHEN ${version}.cover_image IS NOT NULL
                THEN jsonb_build_object('id', ${version}.cover_image, 'x', ${version}.cover_x, 'y', ${version}.cover_y) END`);

/** How a version was made, as `Authorship` has it. */
const authorshipOf = (version: string) =>
  sql.raw(
    `jsonb_build_object('written', ${version}.written_by, 'translated', ${version}.translated_by)`,
  );

export interface RevisionInput {
  title: string;
  description: string | null;
  /** Whether the site has its description under its title, or keeps it for search engines and cards. */
  descriptionShown: boolean;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  /** Null for none. */
  cover: PageCover | null;
  /** How it was written and, where it's a translation, translated (content spec §3e). */
  authorship: Authorship;
  /** A doubt's own fields (content spec §3d), and null for what isn't one. */
  doubt: Doubt | null;
}

/**
 * One to save: where its cover, how it was made or, a translation, which version of its original it was made from isn't
 * said, it keeps what the version before has.
 */
export type RevisionToSave = Omit<RevisionInput, 'authorship' | 'cover'> & {
  cover?: PageCover | null | undefined;
  authorship?: Authorship | undefined;
  translatedFrom?: string | undefined;
};

export interface ContentSummary {
  id: string;
  kind: ContentKind;
  path: string;
  language: SiteLanguage;
  /** What it translates; null for what is in Spanish. */
  translationOf: string | null;
  /** Whether the site shows its original in other words than its draft was made from. */
  isBehind: boolean;
  /** The draft's title: the latest revision's. */
  title: string;
  description: string | null;
  /** The draft's too. */
  cover: PageCover | null;
  authorship: Authorship;
  /** A doubt's theme, by the name it has now, and the page that shows it; null for what isn't one. */
  theme: string | null;
  doubtPageId: string | null;
  savedAt: string;
  savedBy: string | null;
  /** Whether the site shows a revision of it, and whether that's the draft. */
  published: boolean;
  publishedIsDraft: boolean;
  publishedAt: string | null;
  publishAt: string | null;
}

const EVERY_ONE = sql`true`;

/** Every item, or each of those `which`, the latest saved first, with its draft's title and what the site shows of it. */
export const listContent = async (
  trx: Transaction<DB>,
  which = EVERY_ONE,
): Promise<ContentSummary[]> => {
  const { rows } = await sql<ContentSummary>`
    SELECT i.id, i.kind, i.path, i.language, i.translation_of AS "translationOf",
           r.translated_from IS NOT NULL AND private.words_have_changed(r.translated_from) AS "isBehind", r.title, r.description, ${coverOf('r')} AS cover, ${authorshipOf('r')} AS authorship,
           coalesce(t.name, r.theme) AS theme, t.page_id AS "doubtPageId",
           ${instant('r.created_at')} AS "savedAt", s.display_name AS "savedBy",
           p.published_revision_id IS NOT NULL AS published,
           p.published_revision_id IS NOT DISTINCT FROM r.id AS "publishedIsDraft",
           ${instant('p.published_at')} AS "publishedAt", ${instant('p.publish_at')} AS "publishAt"
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      LEFT JOIN app.staff s ON s.user_id = r.created_by
     WHERE ${which}
     ORDER BY r.created_at DESC, r.id DESC`.execute(trx);
  return rows.map((row) => ({ ...row, publishedIsDraft: row.published && row.publishedIsDraft }));
};

/** Those in Spanish: what the site has pages and doubts of, whatever they are translated to. */
export const listOriginals = (trx: Transaction<DB>): Promise<ContentSummary[]> =>
  listContent(trx, sql`i.translation_of IS NULL`);

export interface Revision extends RevisionInput {
  id: string;
  savedAt: string;
  savedBy: string | null;
  /** Whether their writing assistant wrote it (ADR-0008), rather than them in the staff app. */
  byAssistant: boolean;
}

export interface RevisionSummary {
  id: string;
  title: string;
  savedAt: string;
  savedBy: string | null;
  byAssistant: boolean;
  /** What the site shows, or will at publishAt. */
  shown: boolean;
  scheduled: boolean;
}

/** What a translation is of, and what there is to translate (ADR-0005 of the repository). */
export interface Original {
  id: string;
  path: string;
  /** What the site shows of it or, while it shows none, its draft. */
  current: Revision;
  /** Whether the site shows it. */
  published: boolean;
  /** The version the translation's draft was made from. */
  madeFrom: Revision;
  /** Whether the site shows it in other words than those. */
  isBehind: boolean;
}

export interface ContentItem {
  id: string;
  kind: ContentKind;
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
  /** The latest saved, in full: the draft. */
  draft: Revision;
  /** Every revision, the latest first. */
  revisions: RevisionSummary[];
}

const REVISION_COLUMNS = sql`v.id, v.title, v.description, v.description_shown AS "descriptionShown", v.body, to_json(v.happened_on)#>>'{}' AS "happenedOn",
  v.byline, ${coverOf('v')} AS cover, ${authorshipOf('v')} AS authorship,
  CASE WHEN v.theme IS NOT NULL THEN jsonb_build_object('theme', coalesce(t.name, v.theme), 'themeId', v.theme_id, 'claim', v.claim,
                                                        'answer', v.answer, 'sources', v.sources, 'keywords', v.keywords)
  END AS doubt, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy",
  v.channel IS NOT DISTINCT FROM 'assistant' AS "byAssistant"`;

/** What `version`, a translation's, is of: the item `id`. */
const originalOf = async (
  trx: Transaction<DB>,
  id: string,
  version: string,
): Promise<Original | null> => {
  const { rows } = await sql<{
    path: string;
    published: boolean;
    currentId: string;
    madeFromId: string;
    isBehind: boolean;
  }>`
    SELECT i.path, p.published_revision_id IS NOT NULL AS published,
           coalesce(p.published_revision_id, latest.id) AS "currentId", made.translated_from AS "madeFromId",
           private.words_have_changed(made.translated_from) AS "isBehind"
      FROM app.content_items i
      JOIN app.content_revisions made ON made.id = ${version}
      JOIN LATERAL (
        SELECT v.id FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) latest ON true
      LEFT JOIN app.content_publications p ON p.item_id = i.id
     WHERE i.id = ${id}`.execute(trx);
  const row = rows[0];
  const current = row && (await getRevision(trx, id, row.currentId));
  const madeFrom = row && (await getRevision(trx, id, row.madeFromId));
  return row && current && madeFrom
    ? { id, path: row.path, published: row.published, isBehind: row.isBehind, current, madeFrom }
    : null;
};

/** An item with its draft and its revisions, or undefined when there's none (or the actor may not see it). */
export const getContent = async (
  trx: Transaction<DB>,
  id: string,
): Promise<ContentItem | undefined> => {
  const row = (
    await sql<
      Omit<ContentItem, 'draft' | 'original' | 'revisions' | 'translations'> & {
        translationOf: string | null;
      }
    >`
      SELECT i.id, i.kind, i.path, i.language, i.translation_of AS "translationOf", ${instant('i.created_at')} AS "createdAt",
             p.published_revision_id AS "publishedRevisionId", ${instant('p.published_at')} AS "publishedAt",
             p.scheduled_revision_id AS "scheduledRevisionId", ${instant('p.publish_at')} AS "publishAt"
        FROM app.content_items i
        LEFT JOIN app.content_publications p ON p.item_id = i.id
       WHERE i.id = ${id}`.execute(trx)
  ).rows[0];
  if (!row) {
    return undefined;
  }
  const { translationOf, ...item } = row;
  const { rows: revisions } = await sql<Omit<RevisionSummary, 'shown' | 'scheduled'>>`
    SELECT v.id, v.title, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy",
           v.channel IS NOT DISTINCT FROM 'assistant' AS "byAssistant"
      FROM app.content_revisions v
      LEFT JOIN app.staff s ON s.user_id = v.created_by
     WHERE v.item_id = ${id}
     ORDER BY v.created_at DESC, v.id DESC`.execute(trx);
  const latest = revisions[0];
  const draft = latest && (await getRevision(trx, id, latest.id));
  if (!draft) {
    return undefined;
  }
  return {
    ...item,
    original: translationOf === null ? null : await originalOf(trx, translationOf, draft.id),
    translations:
      translationOf === null ? await listContent(trx, sql`i.translation_of = ${id}`) : [],
    draft,
    revisions: revisions.map((revision) => ({
      ...revision,
      shown: revision.id === item.publishedRevisionId,
      scheduled: revision.id === item.scheduledRevisionId,
    })),
  };
};

/** One revision of an item, in full, or undefined when it isn't one of the item's. */
export const getRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  revisionId: string,
): Promise<Revision | undefined> =>
  (
    await sql<Revision>`
      SELECT ${REVISION_COLUMNS}
        FROM app.content_revisions v
        LEFT JOIN app.doubt_themes t ON t.id = v.theme_id
        LEFT JOIN app.staff s ON s.user_id = v.created_by
       WHERE v.item_id = ${itemId} AND v.id = ${revisionId}`.execute(trx)
  ).rows[0];

const insertRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  { cover, authorship, translatedFrom, ...input }: RevisionToSave,
): Promise<string> => {
  const kept =
    cover === undefined || authorship === undefined || translatedFrom === undefined
      ? await trx
          .selectFrom('app.content_revisions')
          .select([
            'cover_image',
            'cover_x',
            'cover_y',
            'written_by',
            'translated_by',
            'translated_from',
          ])
          .where('item_id', '=', itemId)
          .orderBy('created_at', 'desc')
          .orderBy('id', 'desc')
          .limit(1)
          .executeTakeFirst()
      : undefined;
  const row = await trx
    .insertInto('app.content_revisions')
    .values({
      item_id: itemId,
      title: input.title,
      description: input.description,
      description_shown: input.descriptionShown,
      body: input.body,
      happened_on: input.happenedOn,
      byline: input.byline,
      ...kept,
      ...(cover === undefined
        ? {}
        : { cover_image: cover?.id ?? null, cover_x: cover?.x ?? null, cover_y: cover?.y ?? null }),
      ...(authorship && { written_by: authorship.written, translated_by: authorship.translated }),
      ...(translatedFrom && { translated_from: translatedFrom }),
      // The database gives it the name its theme has.
      theme_id: input.doubt?.themeId ?? null,
      theme: input.doubt?.themeId ? null : (input.doubt?.theme ?? null),
      claim: input.doubt?.claim ?? null,
      answer: input.doubt?.answer ?? null,
      sources: input.doubt?.sources ?? null,
      keywords: input.doubt?.keywords ?? null,
    })
    .returning('id')
    .executeTakeFirstOrThrow();
  return row.id;
};

/** A new page or article at `path`, with its first revision: their ids. */
export const createContent = async (
  trx: Transaction<DB>,
  kind: ContentKind,
  path: string,
  input: RevisionToSave,
): Promise<{ id: string; revisionId: string }> => {
  const item = await trx
    .insertInto('app.content_items')
    .values({ kind, path })
    .returning('id')
    .executeTakeFirstOrThrow();
  return { id: item.id, revisionId: await insertRevision(trx, item.id, input) };
};

/**
 * A translation of a page or a doubt to a language it hasn't, with its first revision, which says the original's it was
 * made from: their ids, or undefined when there's no such item. What isn't words is the original's (migration
 * translations).
 */
export const createTranslation = async (
  trx: Transaction<DB>,
  originalId: string,
  language: TranslationLanguage,
  path: string,
  input: RevisionToSave & { translatedFrom: string },
): Promise<{ id: string; revisionId: string } | undefined> => {
  const original = await trx
    .selectFrom('app.content_items')
    .select('kind')
    .where('id', '=', originalId)
    .executeTakeFirst();
  if (!original) {
    return undefined;
  }
  const item = await trx
    .insertInto('app.content_items')
    .values({ kind: original.kind, path, language, translation_of: originalId })
    .returning('id')
    .executeTakeFirstOrThrow();
  return { id: item.id, revisionId: await insertRevision(trx, item.id, input) };
};

/** Saves a new revision of an item, which becomes its draft; undefined when there's no such item. */
export const saveRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  input: RevisionToSave,
): Promise<string | undefined> => {
  const exists = await trx
    .selectFrom('app.content_items')
    .select('id')
    .where('id', '=', itemId)
    .executeTakeFirst();
  return exists ? insertRevision(trx, itemId, input) : undefined;
};

/** Publicación: who decides what the site shows. */
export const PUBLISH = sql<{
  ok: boolean;
}>`SELECT private.staff_can('publicacion') AS ok`;

/**
 * Makes the site show `revisionId` of an item (its draft, or an earlier revision to undo a change): the item's address
 * and kind, or undefined when it isn't one of the item's revisions. The database stamps who and when.
 */
export const publishRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  revisionId: string,
): Promise<SiteItem | undefined> => {
  const own = await trx
    .selectFrom('app.content_revisions as v')
    .innerJoin('app.content_items as i', 'i.id', 'v.item_id')
    .select(['i.path', 'i.kind'])
    .where('v.item_id', '=', itemId)
    .where('v.id', '=', revisionId)
    .executeTakeFirst();
  if (!own) {
    return undefined;
  }
  await trx
    .insertInto('app.content_publications')
    .values({ item_id: itemId, published_revision_id: revisionId })
    .onConflict((conflict) =>
      conflict.column('item_id').doUpdateSet({ published_revision_id: revisionId }),
    )
    .execute();
  return own;
};

/**
 * Stops the site showing an item, and drops what was scheduled for it, so nothing brings it back unasked: the item's
 * address and kind, or undefined when there's no such item.
 */
export const withdrawContent = async (
  trx: Transaction<DB>,
  itemId: string,
): Promise<SiteItem | undefined> => {
  const item = await trx
    .selectFrom('app.content_items')
    .select(['path', 'kind'])
    .where('id', '=', itemId)
    .executeTakeFirst();
  if (!item) {
    return undefined;
  }
  await trx
    .updateTable('app.content_publications')
    .set({ published_revision_id: null, scheduled_revision_id: null, publish_at: null })
    .where('item_id', '=', itemId)
    .execute();
  return item;
};

/** An item's move: its address before and after, and its kind. */
export interface Move {
  from: string;
  to: string;
  kind: ContentKind;
}

/**
 * Moves an item to another address (Publicación and admins, step C3c). The database redirects the old address, and
 * whatever led there, to the new one, in the same transaction (migration content_site). Undefined when there's no
 * such item; moving it where it is changes nothing.
 */
export const moveContent = async (
  trx: Transaction<DB>,
  itemId: string,
  path: string,
): Promise<Move | undefined> => {
  const item = await trx
    .selectFrom('app.content_items')
    .select(['path', 'kind'])
    .where('id', '=', itemId)
    .executeTakeFirst();
  if (!item) {
    return undefined;
  }
  if (item.path !== path) {
    await trx.updateTable('app.content_items').set({ path }).where('id', '=', itemId).execute();
  }
  return { from: item.path, to: path, kind: item.kind };
};

/** An address the site had, sent on to where its page is now. */
export interface RedirectEntry {
  id: string;
  from: string;
  to: string;
  createdAt: string;
}

/** Every redirect, by the address it starts from. */
export const listRedirects = async (trx: Transaction<DB>): Promise<RedirectEntry[]> => {
  const { rows } = await sql<RedirectEntry>`
    SELECT r.id, r.from_path AS "from", r.to_path AS "to", ${instant('r.created_at')} AS "createdAt"
      FROM app.redirects r
     ORDER BY r.from_path`.execute(trx);
  return rows;
};

interface TextsRow {
  id: string;
  path: string;
  title: string;
  published: boolean;
  /** The draft's texts, and those the site shows where they are others, each with its version. */
  draftId: string;
  drafted: (string | null)[];
  shownId: string | null;
  shown: (string | null)[] | null;
}

/** An item's texts, the one with headings first: a page's body, or a doubt's long answer. */
const textsOf = (version: string) =>
  sql.raw(`jsonb_build_array(${version}.body, ${version}.answer, ${version}.sources)`);

/** A page or a doubt, and what its links say in its draft and in what the site shows, the draft's where it's that. */
export interface LinkedItem {
  id: string;
  path: string;
  title: string;
  published: boolean;
  draft: Linked | undefined;
  onSite: Linked | undefined;
}

/** Every page and doubt with its links, by its address. */
export const linkedItems = async (trx: Transaction<DB>): Promise<LinkedItem[]> => {
  const { rows } = await sql<TextsRow>`
    SELECT i.id, i.path, r.title, p.published_revision_id IS NOT NULL AS published,
           r.id AS "draftId", ${textsOf('r')} AS drafted,
           CASE WHEN s.id <> r.id THEN s.id END AS "shownId", CASE WHEN s.id <> r.id THEN ${textsOf('s')} END AS shown
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      LEFT JOIN app.content_revisions s ON s.id = p.published_revision_id
     ORDER BY i.path`.execute(trx);
  const versions = rows.map(({ path, draftId, drafted, shownId, shown }) => {
    const draft = { id: draftId, path, texts: drafted };
    return { draft, onSite: shownId && shown ? { id: shownId, path, texts: shown } : draft };
  });
  const linked = await linkedOf(versions.flatMap(({ draft, onSite }) => [draft, onSite]));
  return rows.map(({ id, path, title, published }, index) => ({
    id,
    path,
    title,
    published,
    draft: linked[index * 2],
    onSite: linked[index * 2 + 1],
  }));
};

/** Times a link is found gone, night after night, before it's said: one alone may be the other site's bad night. */
const SURELY_GONE = 2;

/** The links to other sites that lead nowhere any more, by their address. */
export const goneLinks = async (trx: Transaction<DB>): Promise<GoneLink[]> => {
  const { rows } = await sql<GoneLink>`
    SELECT l.url, ${instant('l.gone_since')} AS since
      FROM app.outside_links l
     WHERE l.gone_times >= ${SURELY_GONE}
     ORDER BY l.url`.execute(trx);
  return rows;
};

/**
 * What each page and doubt has that a link may lead to, and the links it has (domain links.ts), for whoever writes
 * another one to be told of a link that leads nowhere, the site's own or another's.
 */
export const listLinks = async (trx: Transaction<DB>): Promise<LinkedSite> => ({
  pages: (await linkedItems(trx)).map(({ id, path, title, published, draft, onSite }) => ({
    id,
    path,
    title,
    shown: published,
    anchors: draft?.anchors ?? [],
    shownAnchors: (published && onSite?.anchors) || [],
    links: draft?.links ?? [],
    shownLinks: (published && onSite?.links) || [],
  })),
  redirects: (await listRedirects(trx)).map(({ from, to }) => ({ from, to })),
  gone: await goneLinks(trx),
});

/** A redirect from an address the site had to a page's (Publicación and admins). The database checks both. */
export const addRedirect = async (
  trx: Transaction<DB>,
  from: string,
  to: string,
): Promise<string> =>
  (
    await trx
      .insertInto('app.redirects')
      .values({ from_path: from, to_path: to })
      .returning('id')
      .executeTakeFirstOrThrow()
  ).id;

/** Removes a redirect: its address answers 404 again. False when there's no such redirect. */
export const removeRedirect = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (await trx.deleteFrom('app.redirects').where('id', '=', id).executeTakeFirst()).numDeletedRows >
  0n;
