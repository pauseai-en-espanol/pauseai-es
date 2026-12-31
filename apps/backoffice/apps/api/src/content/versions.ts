import type { DB } from '@backoffice/db/generated/db';
import type { Transaction } from 'kysely';

import { sql } from 'kysely';

/**
 * A document of the site's that is written in versions, one of them published: the menu with the footer (content spec
 * §3b) and the home page (§3c). Each has a table of versions, never changed, and one that says which the site shows.
 * Who may do what is the database's: these queries run in the actor's transaction.
 */

export interface Version<T> {
  id: string;
  document: T;
  savedAt: string;
  savedBy: string | null;
  /** Whether their writing assistant saved it (ADR-0008). */
  byAssistant: boolean;
}

export interface Versions<T> {
  /** The latest saved; null before the first. */
  draft: Version<T> | null;
  publishedAt: string | null;
  /** Every version, the latest first, without its document. */
  revisions: (Omit<Version<T>, 'document'> & { shown: boolean })[];
}

const instant = (column: string) => sql.raw(`to_json(${column})#>>'{}'`);
/** Who saved a version, `v`, and which way, `s` being the team. */
const saver = sql`s.display_name AS "savedBy", v.channel IS NOT DISTINCT FROM 'assistant' AS "byAssistant"`;

/** `current` gives a version as one is now, from as it was saved: they stay as they were for good. */
export const versionedDocument = <T, Stored = T>(
  name: 'home' | 'navigation',
  current: (stored: Stored) => T,
) => {
  const revisions = sql.table(`app.site_${name}_revisions`);
  const publication = sql.table(`app.site_${name}_publication`);

  /** One version in full, or undefined when there's none. */
  const get = async (trx: Transaction<DB>, id: string): Promise<undefined | Version<T>> => {
    const { rows } = await sql<Omit<Version<T>, 'document'> & { document: Stored }>`
      SELECT v.id, v.document, ${instant('v.created_at')} AS "savedAt", ${saver}
        FROM ${revisions} v
        LEFT JOIN app.staff s ON s.user_id = v.created_by
       WHERE v.id = ${id}`.execute(trx);
    const [found] = rows;
    return found && { ...found, document: current(found.document) };
  };

  return {
    get,

    /** The draft in full, when the site was given what it shows, and every version. */
    list: async (trx: Transaction<DB>): Promise<Versions<T>> => {
      const { rows: all } = await sql<Versions<T>['revisions'][number]>`
        SELECT v.id, ${instant('v.created_at')} AS "savedAt", ${saver},
               p.revision_id IS NOT NULL AS shown
          FROM ${revisions} v
          LEFT JOIN app.staff s ON s.user_id = v.created_by
          LEFT JOIN ${publication} p ON p.revision_id = v.id
         ORDER BY v.created_at DESC, v.id DESC`.execute(trx);
      const { rows: published } = await sql<{ at: string }>`
        SELECT ${instant('p.updated_at')} AS at FROM ${publication} p`.execute(trx);
      const latest = all[0];
      return {
        draft: latest ? ((await get(trx, latest.id)) ?? null) : null,
        publishedAt: published[0]?.at ?? null,
        revisions: all,
      };
    },

    /** Saves a version, which becomes the draft: its id. */
    save: async (trx: Transaction<DB>, document: T): Promise<string> => {
      const { rows } = await sql<{ id: string }>`
        INSERT INTO ${revisions} (document) VALUES (${JSON.stringify(document)}) RETURNING id`.execute(
        trx,
      );
      const [saved] = rows;
      if (saved === undefined) {
        throw new Error(`No version of the ${name} was saved`);
      }
      return saved.id;
    },

    /** Makes the site show a version, the draft or an earlier one; false when there's no such version. */
    publish: async (trx: Transaction<DB>, revisionId: string): Promise<boolean> => {
      if (!(await get(trx, revisionId))) {
        return false;
      }
      await sql`
        INSERT INTO ${publication} (revision_id) VALUES (${revisionId})
        ON CONFLICT (singleton) DO UPDATE SET revision_id = excluded.revision_id`.execute(trx);
      return true;
    },
  };
};
