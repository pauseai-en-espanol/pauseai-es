import type { Database } from '@backoffice/db/client';
import type { SiteKind } from '@backoffice/domain/site';

import { sql } from 'kysely';

/**
 * The site's reads (content spec §6), as pauseai_backoffice_public through the three functions made for them: only what
 * is published, never a draft, a schedule or who wrote or published what. Days and instants as the API gives them
 * everywhere: `2026-12-08` and ISO 8601.
 */

/** A page or article as the site shows it. */
export interface PublishedContent {
  kind: SiteKind;
  path: string;
  title: string;
  description: string | null;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  publishedAt: string;
}

/** An entry of a kind's index: what the list, the sitemap and the feed need, without the body. */
export type IndexEntry = Omit<PublishedContent, 'body'>;

export interface Redirect {
  from: string;
  to: string;
}

const day = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);

/** The published page or article at an address, or undefined when there's none. */
export const publishedContent = async (
  db: Database,
  path: string,
): Promise<PublishedContent | undefined> => {
  const { rows } = await sql<PublishedContent>`
    SELECT c.kind, c.path, c.title, c.description, c.body, ${day('c.happened_on')} AS "happenedOn", c.byline,
           ${day('c.published_at')} AS "publishedAt"
      FROM private.published_content(${path}) AS c`.execute(db);
  return rows[0];
};

/**
 * Everything published of a kind, in the order the function gives: the latest first. The kind is passed untyped, for
 * Postgres to take as the function's: the public role can't name a type in `app`.
 */
export const publishedIndex = async (db: Database, kind: SiteKind): Promise<IndexEntry[]> => {
  const { rows } = await sql<IndexEntry>`
    SELECT c.kind, c.path, c.title, c.description, ${day('c.happened_on')} AS "happenedOn", c.byline,
           ${day('c.published_at')} AS "publishedAt"
      FROM private.published_index(${kind}) WITH ORDINALITY AS c
     ORDER BY c.ordinality`.execute(db);
  return rows;
};

/** Every redirect, by the address it starts from. */
export const contentRedirects = async (db: Database): Promise<Redirect[]> => {
  const { rows } = await sql<Redirect>`
    SELECT r.from_path AS "from", r.to_path AS "to"
      FROM private.content_redirects() WITH ORDINALITY AS r
     ORDER BY r.ordinality`.execute(db);
  return rows;
};
