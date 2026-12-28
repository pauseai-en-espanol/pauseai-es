import type { DB } from '@backoffice/db/generated/db';
import type { Doubt, ShownDoubt } from '@backoffice/domain/doubts';
import type { Transaction } from 'kysely';

import { sectionsOf } from '@backoffice/domain/content';
import { type LinkedSite, siteLinks } from '@backoffice/domain/links';
import { sql } from 'kysely';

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

export interface RevisionInput {
  title: string;
  description: string | null;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  /** A doubt's own fields (content spec §3d), and null for what isn't one. */
  doubt: Doubt | null;
}

export interface ContentSummary {
  id: string;
  kind: ContentKind;
  path: string;
  /** The draft's title: the latest revision's. */
  title: string;
  description: string | null;
  /** A doubt's; null for what isn't one. */
  theme: string | null;
  savedAt: string;
  savedBy: string | null;
  /** Whether the site shows a revision of it, and whether that's the draft. */
  published: boolean;
  publishedIsDraft: boolean;
  publishedAt: string | null;
  publishAt: string | null;
}

/** Every item, the latest saved first, with its draft's title and what the site shows of it. */
export const listContent = async (trx: Transaction<DB>): Promise<ContentSummary[]> => {
  const { rows } = await sql<ContentSummary>`
    SELECT i.id, i.kind, i.path, r.title, r.description, r.theme, ${instant('r.created_at')} AS "savedAt", s.display_name AS "savedBy",
           p.published_revision_id IS NOT NULL AS published,
           p.published_revision_id IS NOT DISTINCT FROM r.id AS "publishedIsDraft",
           ${instant('p.published_at')} AS "publishedAt", ${instant('p.publish_at')} AS "publishAt"
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      LEFT JOIN app.staff s ON s.user_id = r.created_by
     ORDER BY r.created_at DESC, r.id DESC`.execute(trx);
  return rows.map((row) => ({ ...row, publishedIsDraft: row.published && row.publishedIsDraft }));
};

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

export interface ContentItem {
  id: string;
  kind: ContentKind;
  path: string;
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

const REVISION_COLUMNS = sql`v.id, v.title, v.description, v.body, to_json(v.happened_on)#>>'{}' AS "happenedOn",
  v.byline,
  CASE WHEN v.theme IS NOT NULL THEN jsonb_build_object('theme', v.theme, 'claim', v.claim, 'answer', v.answer,
                                                        'sources', v.sources, 'keywords', v.keywords)
  END AS doubt, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy",
  v.channel = 'assistant' AS "byAssistant"`;

/** An item with its draft and its revisions, or undefined when there's none (or the actor may not see it). */
export const getContent = async (
  trx: Transaction<DB>,
  id: string,
): Promise<ContentItem | undefined> => {
  const item = (
    await sql<Omit<ContentItem, 'draft' | 'revisions'>>`
      SELECT i.id, i.kind, i.path, ${instant('i.created_at')} AS "createdAt",
             p.published_revision_id AS "publishedRevisionId", ${instant('p.published_at')} AS "publishedAt",
             p.scheduled_revision_id AS "scheduledRevisionId", ${instant('p.publish_at')} AS "publishAt"
        FROM app.content_items i
        LEFT JOIN app.content_publications p ON p.item_id = i.id
       WHERE i.id = ${id}`.execute(trx)
  ).rows[0];
  if (!item) {
    return undefined;
  }
  const { rows: revisions } = await sql<Omit<RevisionSummary, 'shown' | 'scheduled'>>`
    SELECT v.id, v.title, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy",
           v.channel = 'assistant' AS "byAssistant"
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
        LEFT JOIN app.staff s ON s.user_id = v.created_by
       WHERE v.item_id = ${itemId} AND v.id = ${revisionId}`.execute(trx)
  ).rows[0];

const insertRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  input: RevisionInput,
): Promise<string> => {
  const row = await trx
    .insertInto('app.content_revisions')
    .values({
      item_id: itemId,
      title: input.title,
      description: input.description,
      body: input.body,
      happened_on: input.happenedOn,
      byline: input.byline,
      theme: input.doubt?.theme ?? null,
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
  input: RevisionInput,
): Promise<{ id: string; revisionId: string }> => {
  const item = await trx
    .insertInto('app.content_items')
    .values({ kind, path })
    .returning('id')
    .executeTakeFirstOrThrow();
  return { id: item.id, revisionId: await insertRevision(trx, item.id, input) };
};

/** Saves a new revision of an item, which becomes its draft; undefined when there's no such item. */
export const saveRevision = async (
  trx: Transaction<DB>,
  itemId: string,
  input: RevisionInput,
): Promise<string | undefined> => {
  const exists = await trx
    .selectFrom('app.content_items')
    .select('id')
    .where('id', '=', itemId)
    .executeTakeFirst();
  return exists ? insertRevision(trx, itemId, input) : undefined;
};

/** A doubt as the site's explorer has it, and whether the site shows it: its latest version where it doesn't. */
export type DoubtSummary = ShownDoubt & { published: boolean };

/** Every doubt, by its address: what the explorer's block shows in a page's preview (content spec §3d). */
export const listDoubts = async (trx: Transaction<DB>): Promise<DoubtSummary[]> => {
  const { rows } = await sql<DoubtSummary>`
    SELECT i.path, r.title, r.theme, r.claim, r.answer, r.keywords, btrim(r.body) <> '' AS "hasMore",
           p.published_revision_id IS NOT NULL AS published
      FROM app.content_items i
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v
         WHERE v.item_id = i.id AND (p.published_revision_id IS NULL OR v.id = p.published_revision_id)
         ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
     WHERE i.kind = 'doubt'
     ORDER BY i.path`.execute(trx);
  return rows;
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
  /** The draft's texts, and those the site shows where they are others. */
  drafted: (string | null)[];
  shown: (string | null)[] | null;
}

/** An item's texts, the one with headings first: a page's body, or a doubt's long answer. */
const textsOf = (version: string) =>
  sql.raw(`jsonb_build_array(${version}.body, ${version}.answer, ${version}.sources)`);

/**
 * What each page and doubt has that a link may lead to, and the links it has (domain links.ts), for whoever writes
 * another one to be told of a link that leads nowhere.
 */
export const listLinks = async (trx: Transaction<DB>): Promise<LinkedSite> => {
  const { rows } = await sql<TextsRow>`
    SELECT i.id, i.path, r.title, p.published_revision_id IS NOT NULL AS published,
           ${textsOf('r')} AS drafted,
           CASE WHEN s.id <> r.id THEN ${textsOf('s')} END AS shown
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      LEFT JOIN app.content_revisions s ON s.id = p.published_revision_id
     ORDER BY i.path`.execute(trx);
  return {
    pages: rows.map(({ id, path, title, published, drafted, shown }) => {
      const draft = drafted.map((text) => text ?? '');
      const onSite = shown?.map((text) => text ?? '') ?? draft;
      const anchors = (texts: string[]) => sectionsOf(texts[0] ?? '').map(({ anchor }) => anchor);
      return {
        id,
        path,
        title,
        shown: published,
        anchors: anchors(draft),
        shownAnchors: published ? anchors(onSite) : [],
        links: siteLinks(draft, path),
        shownLinks: published ? siteLinks(onSite, path) : [],
      };
    }),
    redirects: (await listRedirects(trx)).map(({ from, to }) => ({ from, to })),
  };
};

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
