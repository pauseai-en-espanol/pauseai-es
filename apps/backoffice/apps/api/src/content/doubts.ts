import type { DB } from '@backoffice/db/generated/db';
import type { DoubtPage, DoubtTheme, ShownDoubt } from '@backoffice/domain/doubts';
import type { Transaction } from 'kysely';

import { usesBlock } from '@backoffice/domain/content';
import { sql } from 'kysely';

/**
 * The doubts as the staff app has them (content spec §3d): each as the site shows it, the pages that show them, and
 * those pages' themes. Who may do what is the database's (migration doubt_themes): these queries run in the actor's
 * transaction.
 */

/** A doubt as the site's explorer has it, and whether the site shows it: its latest version where it doesn't. */
export type DoubtSummary = ShownDoubt & { themeId: string | null; published: boolean };

/** Every doubt in Spanish, by its address, with the page that shows it whether or not the site shows that one yet. */
export const listDoubts = async (trx: Transaction<DB>): Promise<DoubtSummary[]> => {
  const { rows } = await sql<DoubtSummary>`
    SELECT i.path, r.title, coalesce(t.name, r.theme) AS theme, r.theme_id AS "themeId", r.claim, r.answer, r.keywords,
           btrim(r.body) <> '' AS "hasMore", page.path AS page, coalesce(t.position, 0) AS position,
           p.published_revision_id IS NOT NULL AS published
      FROM app.content_items i
      LEFT JOIN app.content_publications p ON p.item_id = i.id
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v
         WHERE v.item_id = i.id AND (p.published_revision_id IS NULL OR v.id = p.published_revision_id)
         ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
      LEFT JOIN app.doubt_themes t ON t.id = r.theme_id
      LEFT JOIN app.content_items page ON page.id = t.page_id
     WHERE i.kind = 'doubt' AND i.translation_of IS NULL
     ORDER BY i.path`.execute(trx);
  return rows;
};

/** The pages in Spanish that show doubts, by their address: those with the block in their draft, and any with themes already. */
export const listDoubtPages = async (trx: Transaction<DB>): Promise<DoubtPage[]> => {
  const { rows } = await sql<DoubtPage & { body: string }>`
    SELECT i.id, i.path, r.title, r.body,
           coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name) ORDER BY t.position, t.name)
                       FROM app.doubt_themes t WHERE t.page_id = i.id AND NOT t.removed), '[]'::jsonb) AS themes
      FROM app.content_items i
      JOIN LATERAL (
        SELECT * FROM app.content_revisions v WHERE v.item_id = i.id ORDER BY v.created_at DESC, v.id DESC LIMIT 1
      ) r ON true
     WHERE i.kind = 'page' AND i.translation_of IS NULL
       AND (r.body LIKE '%::dudas%' OR EXISTS (SELECT 1 FROM app.doubt_themes t WHERE t.page_id = i.id AND NOT t.removed))
     ORDER BY i.path`.execute(trx);
  return rows
    .filter(({ body, themes }) => themes.length > 0 || usesBlock(body, 'dudas'))
    .map(({ id, path, title, themes }) => ({ id, path, title, themes }));
};

/** A page's themes, in their order. */
const themesOf = async (trx: Transaction<DB>, pageId: string): Promise<DoubtTheme[]> =>
  trx
    .selectFrom('app.doubt_themes')
    .select(['id', 'name'])
    .where('page_id', '=', pageId)
    .where('removed', '=', false)
    .orderBy('position')
    .orderBy('name')
    .execute();

/** Whether a doubt may be saved under it. */
export const isTheme = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (await trx
    .selectFrom('app.doubt_themes')
    .select('id')
    .where('id', '=', id)
    .where('removed', '=', false)
    .executeTakeFirst()) !== undefined;

/** A new theme of a page's, after those it has. */
export const addTheme = async (
  trx: Transaction<DB>,
  pageId: string,
  name: string,
): Promise<string> =>
  (
    await trx
      .insertInto('app.doubt_themes')
      .values({ page_id: pageId, name })
      .returning('id')
      .executeTakeFirstOrThrow()
  ).id;

/**
 * Gives a theme another name, in all its doubts at once: the addresses of those the site shows, which say it. Undefined
 * when there's no such theme.
 */
export const renameTheme = async (
  trx: Transaction<DB>,
  id: string,
  name: string,
): Promise<string[] | undefined> => {
  const { numUpdatedRows } = await trx
    .updateTable('app.doubt_themes')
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

/** Puts a page's themes in the order given; false when those aren't the ones it has, all of them. */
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
    await trx.updateTable('app.doubt_themes').set({ position }).where('id', '=', id).execute();
  }
  return true;
};

/** Takes a theme off its page; the database refuses it while a doubt is under it. False when there's no such theme. */
export const removeTheme = async (trx: Transaction<DB>, id: string): Promise<boolean> =>
  (
    await trx
      .updateTable('app.doubt_themes')
      .set({ removed: true })
      .where('id', '=', id)
      .where('removed', '=', false)
      .executeTakeFirst()
  ).numUpdatedRows > 0n;
