import type { DB } from '@backoffice/db/generated/db';
import type { ImageCredit, SiteImage } from '@backoffice/domain/images';
import type { Transaction } from 'kysely';

import { type SiteKind, siteTags } from '@backoffice/domain/site';
import { sql } from 'kysely';

/**
 * The site's pictures as the staff app keeps them (content spec §3): their rows, which say what is seen in each and how
 * big it is; the files are image-store.ts's. Who may do what, and that one a page has isn't deleted, are the
 * database's (migration content_images): these queries run in the actor's transaction.
 */

export interface StaffImage extends SiteImage {
  addedAt: string;
  addedBy: string | null;
  /** Whether their writing assistant added it, and said what is seen in it (ADR-0008). */
  byAssistant: boolean;
  /** The pages whose draft, or what the site shows or will show of them, has it. */
  pages: { id: string; path: string; title: string }[];
  /** Whether the home page has it, in its draft or as the site shows it. */
  onHome: boolean;
}

/** Whose the picture of a row is, as `SiteImage` has it. */
const CREDIT = sql<ImageCredit | null>`
  CASE WHEN m.credit IS NOT NULL THEN jsonb_build_object('text', m.credit, 'url', m.credit_url) END`;

/** The pictures of the library, the last added first, each with where it is. */
export const listImages = async (trx: Transaction<DB>): Promise<StaffImage[]> => {
  const { rows } = await sql<StaffImage>`
    SELECT m.id, m.alt, m.width, m.height, ${CREDIT} AS credit, to_json(m.created_at)#>>'{}' AS "addedAt", s.display_name AS "addedBy",
           m.channel IS NOT DISTINCT FROM 'assistant' AS "byAssistant",
           coalesce((
             SELECT jsonb_agg(jsonb_build_object('id', i.id, 'path', i.path, 'title', latest.title) ORDER BY i.path)
               FROM app.content_items i
               JOIN LATERAL (
                 SELECT r.title, r.body, r.cover_image FROM app.content_revisions r
                  WHERE r.item_id = i.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1
               ) latest ON true
              WHERE strpos(latest.body, 'imagen:' || m.id) > 0 OR latest.cover_image = m.id
                 OR EXISTS (
                      SELECT 1 FROM app.content_publications p
                        JOIN app.content_revisions r ON r.id IN (p.published_revision_id, p.scheduled_revision_id)
                       WHERE p.item_id = i.id AND (strpos(r.body, 'imagen:' || m.id) > 0 OR r.cover_image = m.id))
           ), '[]') AS pages,
           EXISTS (
             SELECT 1 FROM app.site_home_revisions r
              WHERE (r.id IN (SELECT p.revision_id FROM app.site_home_publication p)
                     OR r.id = (SELECT l.id FROM app.site_home_revisions l ORDER BY l.created_at DESC, l.id DESC LIMIT 1))
                AND strpos(r.document::text, 'imagen:' || m.id) > 0
           ) AS "onHome"
      FROM app.content_images m
      LEFT JOIN app.staff s ON s.user_id = m.created_by
     ORDER BY m.created_at DESC, m.id DESC`.execute(trx);
  return rows;
};

/** The pictures there are, for the assistant to put in a draft: nothing of who added them, nor whose they are. */
export const imagesToUse = (
  trx: Transaction<DB>,
): Promise<(Omit<SiteImage, 'credit'> & { credited: boolean })[]> =>
  trx
    .selectFrom('app.content_images')
    .select(['id', 'alt', 'width', 'height', sql<boolean>`credit IS NOT NULL`.as('credited')])
    .orderBy('created_at', 'desc')
    .orderBy('id', 'desc')
    .execute();

const columnsOf = (credit: ImageCredit | null) => ({
  credit: credit?.text ?? null,
  credit_url: credit?.url ?? null,
});

/** Adds a picture whose files are written. */
export const addImage = async (
  trx: Transaction<DB>,
  { credit, ...image }: SiteImage,
): Promise<void> => {
  await trx
    .insertInto('app.content_images')
    .values({ ...image, ...columnsOf(credit) })
    .execute();
};

/** How wide a picture's widest file is; undefined when there's no such picture, or the actor may not see it. */
export const imageWidth = async (trx: Transaction<DB>, id: string): Promise<number | undefined> =>
  (
    await trx
      .selectFrom('app.content_images')
      .select('width')
      .where('id', '=', id)
      .executeTakeFirst()
  )?.width;

/** Says anew what is seen in a picture and, if it's given, whose it is; false when there's no such picture. */
export const describeImage = async (
  trx: Transaction<DB>,
  id: string,
  { alt, credit }: { alt: string; credit?: ImageCredit | null },
): Promise<boolean> =>
  (
    await trx
      .updateTable('app.content_images')
      .set({ alt, ...(credit === undefined ? {} : columnsOf(credit)) })
      .where('id', '=', id)
      .executeTakeFirst()
  ).numUpdatedRows > 0n;

/** Deletes a picture's row, which the database refuses while a page has it; false when there's no such picture. */
export const removeImage = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (await trx.deleteFrom('app.content_images').where('id', '=', id).executeTakeFirst())
    .numDeletedRows > 0n;

/** What the site shows with a picture in it, by the names of its reads: what to drop when its words change. */
export const shownWith = async (trx: Transaction<DB>, id: string): Promise<string[]> => {
  const named = `imagen:${id}`;
  const { rows: pages } = await sql<{ path: string; kind: SiteKind; covered: boolean }>`
    SELECT i.path, i.kind, r.cover_image IS NOT DISTINCT FROM ${id}::uuid AS covered FROM app.content_items i
      JOIN app.content_publications p ON p.item_id = i.id
      JOIN app.content_revisions r ON r.id = p.published_revision_id
     WHERE strpos(r.body, ${named}) > 0 OR r.cover_image = ${id}::uuid`.execute(trx);
  const { rows: home } = await sql<{ shown: boolean }>`
    SELECT EXISTS (SELECT 1 FROM app.site_home_publication p JOIN app.site_home_revisions r ON r.id = p.revision_id
                    WHERE strpos(r.document::text, ${named}) > 0) AS shown`.execute(trx);
  return [
    ...pages.map(({ path }) => siteTags.content(path)),
    // The cards that lead to a page have its cover, which the index says.
    ...new Set(
      // A translation's cover is its original's.
      pages.flatMap(({ kind, covered }) =>
        covered ? [siteTags.index(kind), siteTags.translations] : [],
      ),
    ),
    ...(home[0]?.shown === true ? [siteTags.home] : []),
  ];
};
