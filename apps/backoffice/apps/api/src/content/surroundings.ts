import type { DB } from '@backoffice/db/generated/db';
import type { Transaction } from 'kysely';

import {
  currentNavigation,
  type SiteNavigation,
  type StoredNavigation,
} from '@backoffice/domain/navigation';
import { sql } from 'kysely';

import { channelName } from './channel-names.js';

/**
 * What surrounds the site's pages, as the staff app writes and reads it (content spec §3b): the menu, the footer and
 * its icons, one document in versions; and the notices. Who may do what is the database's (migration
 * site_navigation_and_notices): these queries run in the actor's transaction.
 */

const instant = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);

export interface NavigationRevision {
  id: string;
  document: SiteNavigation;
  savedAt: string;
  savedBy: string | null;
}

export interface NavigationState {
  /** The latest saved; null before the first. */
  draft: NavigationRevision | null;
  publishedAt: string | null;
  /** Every version, the latest first, without its document. */
  revisions: { id: string; savedAt: string; savedBy: string | null; shown: boolean }[];
}

const revisions = sql`SELECT v.id, v.document, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy"
  FROM app.site_navigation_revisions v
  LEFT JOIN app.staff s ON s.user_id = v.created_by`;

/** One version in full, whenever it was saved, or undefined when there's none. */
export const getNavigationRevision = async (
  trx: Transaction<DB>,
  id: string,
): Promise<NavigationRevision | undefined> => {
  const { rows } = await sql<
    Omit<NavigationRevision, 'document'> & { document: StoredNavigation }
  >`${revisions} WHERE v.id = ${id}`.execute(trx);
  const [found] = rows;
  return found && { ...found, document: currentNavigation(found.document, channelName) };
};

/** The draft in full, what the site shows, and every version. */
export const getNavigation = async (trx: Transaction<DB>): Promise<NavigationState> => {
  const { rows: all } = await sql<NavigationState['revisions'][number]>`
    SELECT v.id, ${instant('v.created_at')} AS "savedAt", s.display_name AS "savedBy", n.revision_id IS NOT NULL AS shown
      FROM app.site_navigation_revisions v
      LEFT JOIN app.staff s ON s.user_id = v.created_by
      LEFT JOIN app.site_navigation_publication n ON n.revision_id = v.id
     ORDER BY v.created_at DESC, v.id DESC`.execute(trx);
  const published = (
    await sql<{
      at: string;
    }>`SELECT ${instant('n.updated_at')} AS at FROM app.site_navigation_publication n`.execute(trx)
  ).rows[0];
  const latest = all[0];
  return {
    draft: latest ? ((await getNavigationRevision(trx, latest.id)) ?? null) : null,
    publishedAt: published?.at ?? null,
    revisions: all,
  };
};

/** The ids among `pages` that aren't a page's: a link to one would lead nowhere for good. */
export const unknownPages = async (
  trx: Transaction<DB>,
  pages: readonly string[],
): Promise<string[]> => {
  const { rows } = await sql<{ id: string }>`
    SELECT asked.id FROM unnest(${[...pages]}::uuid[]) AS asked(id)
     WHERE NOT EXISTS (SELECT 1 FROM app.content_items i WHERE i.id = asked.id)`.execute(trx);
  return rows.map(({ id }) => id);
};

/** Saves a version, which becomes the draft: its id. */
export const saveNavigation = async (
  trx: Transaction<DB>,
  document: SiteNavigation,
): Promise<string> =>
  (
    await trx
      .insertInto('app.site_navigation_revisions')
      .values({ document: JSON.stringify(document) })
      .returning('id')
      .executeTakeFirstOrThrow()
  ).id;

/** Makes the site show a version, the draft or an earlier one; false when there's no such version. */
export const publishNavigation = async (
  trx: Transaction<DB>,
  revisionId: string,
): Promise<boolean> => {
  if (!(await getNavigationRevision(trx, revisionId))) {
    return false;
  }
  await trx
    .insertInto('app.site_navigation_publication')
    .values({ revision_id: revisionId })
    .onConflict((conflict) => conflict.column('singleton').doUpdateSet({ revision_id: revisionId }))
    .execute();
  return true;
};

/** A notice as it's written: its link to a page, to another site, or none. */
export interface NoticeInput {
  text: string;
  pageId: string | null;
  url: string | null;
  startsAt: string;
  endsAt: string | null;
}

export interface Notice extends NoticeInput {
  id: string;
  /** What the site makes of it at this moment: `hidden`, another started later. */
  state: 'toCome' | 'shown' | 'hidden' | 'ended';
  savedAt: string;
  savedBy: string | null;
}

/** Every notice, the last to start first, with what the site makes of each now. */
export const listNotices = async (trx: Transaction<DB>): Promise<Notice[]> => {
  const { rows } = await sql<Notice>`
    SELECT n.id, n.text, n.page_id AS "pageId", n.url, ${instant('n.starts_at')} AS "startsAt",
           ${instant('n.ends_at')} AS "endsAt",
           CASE WHEN n.starts_at > now() THEN 'toCome'
                WHEN n.ends_at <= now() THEN 'ended'
                WHEN n.id = (SELECT m.id FROM app.site_notices m
                              WHERE m.starts_at <= now() AND (m.ends_at IS NULL OR m.ends_at > now())
                              ORDER BY m.starts_at DESC, m.id DESC LIMIT 1) THEN 'shown'
                ELSE 'hidden' END AS state,
           ${instant('n.updated_at')} AS "savedAt", s.display_name AS "savedBy"
      FROM app.site_notices n
      LEFT JOIN app.staff s ON s.user_id = n.updated_by
     ORDER BY n.starts_at DESC, n.id DESC`.execute(trx);
  return rows;
};

const columnsOf = (input: NoticeInput) => ({
  text: input.text,
  page_id: input.pageId,
  url: input.url,
  starts_at: input.startsAt,
  ends_at: input.endsAt,
});

/** A new notice: its id. */
export const addNotice = async (trx: Transaction<DB>, input: NoticeInput): Promise<string> =>
  (
    await trx
      .insertInto('app.site_notices')
      .values(columnsOf(input))
      .returning('id')
      .executeTakeFirstOrThrow()
  ).id;

/** Changes a notice; false when there's no such notice. */
export const changeNotice = async (
  trx: Transaction<DB>,
  id: string,
  input: NoticeInput,
): Promise<boolean> =>
  (
    await trx
      .updateTable('app.site_notices')
      .set(columnsOf(input))
      .where('id', '=', id)
      .executeTakeFirst()
  ).numUpdatedRows > 0n;

/**
 * Takes a notice off the site now, or before it starts: false when there's no such notice, or it ended already. One
 * that never started ends as it starts, so it never shows.
 */
export const endNotice = async (trx: Transaction<DB>, id: string): Promise<boolean> => {
  const { numAffectedRows } = await sql`
    UPDATE app.site_notices SET ends_at = greatest(now(), starts_at)
     WHERE id = ${id} AND (ends_at IS NULL OR ends_at > greatest(now(), starts_at))`.execute(trx);
  return (numAffectedRows ?? 0n) > 0n;
};
