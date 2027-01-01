import type { Database } from '@backoffice/db/client';
import type { PageCover } from '@backoffice/domain/images';

import { imagesNamedIn } from '@backoffice/domain/images';
import { sql } from 'kysely';

import { COVER, pictured, publishedImages } from './site.js';

/**
 * What the site read while its content was of three kinds (PLAN R144), for the one of then, which is there for some
 * minutes after this API is: a page with a theme is a doubt. The next release drops it, and what it reads from.
 */

export const KINDS_BEFORE = ['page', 'article', 'doubt'] as const;
export type KindBefore = (typeof KINDS_BEFORE)[number];

type Row = Record<string, unknown> & { cover: PageCover | null };

const text = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);

export const contentBefore = async (
  db: Database,
  path: string,
): Promise<Record<string, unknown> | undefined> => {
  const { rows } = await sql<Row & { body: string }>`
    SELECT c.kind, c.path, c.title, c.description, c.description_shown AS "descriptionShown", c.body,
           NULL AS "happenedOn", NULL AS byline, c.language, c.original_path AS "originalPath", c.is_behind AS "isBehind",
           ${text('c.published_at')} AS "publishedAt", ${COVER},
           jsonb_build_object('written', c.written_by, 'translated', c.translated_by) AS authorship,
           CASE WHEN c.theme IS NOT NULL
                THEN jsonb_build_object('theme', c.theme, 'claim', c.claim, 'answer', c.answer, 'sources', c.sources)
           END AS doubt
      FROM private.published_content(${path}) AS c`.execute(db);
  const [found] = rows;
  if (found === undefined) {
    return undefined;
  }
  const named = imagesNamedIn(found.body);
  const images = await publishedImages(db, found.cover ? [...named, found.cover.id] : named);
  return {
    ...found,
    cover: pictured(found.cover, images),
    images: images.filter(({ id }) => named.includes(id)),
  };
};

export const indexBefore = async (
  db: Database,
  kind: KindBefore,
): Promise<Record<string, unknown>[]> => {
  const { rows } = await sql<Row>`
    SELECT c.kind, c.path, c.title, c.description, NULL AS "happenedOn", NULL AS byline,
           ${text('c.published_at')} AS "publishedAt", c.language, c.original_path AS "originalPath", ${COVER}
      FROM private.published_index(${kind}) WITH ORDINALITY AS c
     ORDER BY c.ordinality`.execute(db);
  const images = await publishedImages(
    db,
    rows.flatMap(({ cover }) => (cover ? [cover.id] : [])),
  );
  return rows.map((row) => ({ ...row, cover: pictured(row.cover, images) }));
};

export const doubtsBefore = async (db: Database): Promise<Record<string, unknown>[]> =>
  (
    await sql<Record<string, unknown>>`
      SELECT d.path, d.title, d.theme, d.claim, d.answer, d.keywords, d.has_more AS "hasMore",
             d.page, d.position, d.language, d.original_path AS "originalPath"
        FROM private.published_doubts() AS d`.execute(db)
  ).rows;
