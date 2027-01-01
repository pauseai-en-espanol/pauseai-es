import type { DB } from '@backoffice/db/generated/db';
import type { Section, SectionPage, SectionTheme } from '@backoffice/domain/section-pages';
import type { Transaction } from 'kysely';

import { sectionShownIn } from '@backoffice/domain/content';
import { sql } from 'kysely';

/**
 * The sections as the staff app has them (content spec §3d): the pages that show those under them, with their themes,
 * and every page as its section shows it. Who may do what is the database's (migration section_themes): these queries run
 * in the actor's transaction.
 */

/** A page as its section shows it, and whether the site shows it: its latest version where it doesn't. */
export type SectionPageSummary = SectionPage & { published: boolean };

/** Every page in Spanish as its section shows it, by its address. */
export const listSectionPages = async (trx: Transaction<DB>): Promise<SectionPageSummary[]> => {
  const { rows } = await sql<SectionPageSummary>`
    SELECT i.path, r.title, r.description, t.name AS theme, t.position, r.claim, r.answer, r.keywords,
           btrim(r.body) <> '' AS "hasMore", p.published_revision_id IS NOT NULL AS published
      FROM app.content_items i
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v
         WHERE v.item_id = i.id AND (p.published_revision_id IS NULL OR v.id = p.published_revision_id)
         ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.section_themes t ON t.id = r.theme_id AND t.page_id = private.section_of(i)
     WHERE i.translation_of IS NULL
     ORDER BY i.path`.execute(trx);
  return rows;
};

/**
 * The sections there are, by their address: the pages in Spanish whose draft shows those under them, and any with themes
 * already, which are seen as questions while nothing says otherwise.
 */
export const listSections = async (trx: Transaction<DB>): Promise<Section[]> => {
  const { rows } = await sql<Omit<Section, 'view'> & { body: string }>`
    SELECT i.id, i.path, r.title, r.body,
           coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name) ORDER BY t.position, t.name)
                       FROM app.section_themes t WHERE t.page_id = i.id AND NOT t.removed), '[]'::jsonb) AS themes
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
     WHERE i.translation_of IS NULL
       AND (r.body LIKE '%::subpaginas%' OR r.body LIKE '%::dudas%'
            OR EXISTS (SELECT 1 FROM app.section_themes t WHERE t.page_id = i.id AND NOT t.removed))
     ORDER BY i.path`.execute(trx);
  return rows.flatMap(({ body, ...section }) => {
    const shown = sectionShownIn(body);
    return shown || section.themes.length > 0
      ? [{ ...section, view: shown?.view ?? 'questions' }]
      : [];
  });
};

/** A section's themes, in their order. */
const themesOf = async (trx: Transaction<DB>, pageId: string): Promise<SectionTheme[]> =>
  trx
    .selectFrom('app.section_themes')
    .select(['id', 'name'])
    .where('page_id', '=', pageId)
    .where('removed', '=', false)
    .orderBy('position')
    .orderBy('name')
    .execute();

/** A new theme of a section's, after those it has. */
export const addTheme = async (
  trx: Transaction<DB>,
  pageId: string,
  name: string,
): Promise<string> =>
  (
    await trx
      .insertInto('app.section_themes')
      .values({ page_id: pageId, name })
      .returning('id')
      .executeTakeFirstOrThrow()
  ).id;

/**
 * Gives a theme another name, in all its pages at once: the addresses of those the site shows, which say it. Undefined
 * when there's no such theme.
 */
export const renameTheme = async (
  trx: Transaction<DB>,
  id: string,
  name: string,
): Promise<string[] | undefined> => {
  const { numUpdatedRows } = await trx
    .updateTable('app.section_themes')
    .set({ name })
    .where('id', '=', id)
    .where('removed', '=', false)
    .executeTakeFirst();
  if (numUpdatedRows === 0n) {
    return undefined;
  }
  const shown = await trx
    .selectFrom('app.content_publications as p')
    .innerJoin('app.content_revisions as v', 'v.id', 'p.published_revision_id')
    .innerJoin('app.content_items as i', 'i.id', 'p.item_id')
    .select('i.path')
    .where('v.theme_id', '=', id)
    .execute();
  return shown.map(({ path }) => path);
};

/** Puts a section's themes in the order given; false when those aren't the ones it has, all of them. */
export const orderThemes = async (
  trx: Transaction<DB>,
  pageId: string,
  order: readonly string[],
): Promise<boolean> => {
  const there = (await themesOf(trx, pageId)).map(({ id }) => id);
  if (there.length !== order.length || !there.every((id) => order.includes(id))) {
    return false;
  }
  for (const [position, id] of order.entries()) {
    await trx.updateTable('app.section_themes').set({ position }).where('id', '=', id).execute();
  }
  return true;
};

/** Takes a theme off its section; the database refuses it while a page is under it. False when there's no such theme. */
export const removeTheme = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (
    await trx
      .updateTable('app.section_themes')
      .set({ removed: true })
      .where('id', '=', id)
      .where('removed', '=', false)
      .executeTakeFirst()
  ).numUpdatedRows > 0n;
