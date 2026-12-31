import type { DB } from '@backoffice/db/generated/db';
import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { Transaction } from 'kysely';

import { sql } from 'kysely';

import type { Known } from './translate.js';

/** Longer isn't a name, but something said once. */
const A_NAME = 60;
/** More than the site has, and few enough to be read each time. */
const MOST = 300;

/** What the site says already in a language: its pages' titles, and its menus' and buttons' words. */
export const knownWords = async (
  trx: Transaction<DB>,
  language: TranslationLanguage,
): Promise<Known> => {
  const { rows } = await sql<{ spanish: string; said: string }>`
    SELECT DISTINCT ON (k.spanish) k.spanish, k.said
      FROM (SELECT o.title AS spanish, v.title AS said
              FROM app.content_items i
              JOIN LATERAL (SELECT r.title, r.translated_from FROM app.content_revisions r
                             WHERE r.item_id = i.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) v ON true
              JOIN app.content_revisions o ON o.id = v.translated_from
             WHERE i.language = ${language}
             UNION ALL
            SELECT t.spanish, t.text FROM app.site_texts t
             WHERE t.language = ${language} AND NOT t.published AND strpos(t.spanish, E'\n') = 0) k
     WHERE length(k.spanish) <= ${A_NAME} AND k.said <> k.spanish
     ORDER BY k.spanish, k.said
     LIMIT ${MOST}`.execute(trx);
  return rows.map(({ spanish, said }) => [spanish, said] as const);
};
