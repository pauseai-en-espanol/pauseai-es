import type { DB } from '@backoffice/db/generated/db';
import type { HomeBlockType, SiteHome } from '@backoffice/domain/home';
import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { Transaction } from 'kysely';

import { contentProblems } from '@backoffice/domain/content';
import { imagesNamedIn } from '@backoffice/domain/images';
import {
  sayEntry,
  sayIcon,
  type TextPlace,
  textsOf,
  textsOfBlock,
} from '@backoffice/domain/short-texts';
import { sql } from 'kysely';

import type { versionedDocument } from './versions.js';

import { listDoubtPages } from './doubts.js';
import { home, listFeeds } from './home.js';
import { Refusal } from './requests.js';
import { listNotices, navigation } from './surroundings.js';

/**
 * The site's short texts in its other languages (ADR-0005 of the repository), as the staff app reads and writes them:
 * what the site says in Spanish now, or would once its drafts are published, and each text's translation. Who may do
 * what is the database's (migration site_texts): these queries run in the actor's transaction.
 */

/** Something of the site's that says a text or more: an entry of the menu, a block of the home page, a picture. */
export interface TextUnit {
  place: TextPlace;
  /** What a block of the home page is; null for the rest. */
  block: HomeBlockType | null;
  /** The picture a text says what is seen in, and how wide it is; null for the rest. */
  image: { id: string; width: number } | null;
  /** Whether the site has it now, or only a draft does. */
  onSite: boolean;
  /** What it says that nothing before it does: each text is translated once. */
  texts: string[];
}

export interface Translation {
  spanish: string;
  /** As it was last saved, and as the site says it; null for none. */
  draft: string | null;
  shown: string | null;
}

export interface ShortTexts {
  units: TextUnit[];
  /** Every one there is, also of a text the site doesn't have any more. */
  translations: Translation[];
}

/** A document's published version and its draft, once each. */
const versionsOf = async <T>(
  trx: Transaction<DB>,
  document: Pick<ReturnType<typeof versionedDocument<T>>, 'get' | 'list'>,
): Promise<{ onSite: boolean; document: T }[]> => {
  const { draft, revisions } = await document.list(trx);
  const shown = revisions.find((one) => one.shown);
  const published = shown && (await document.get(trx, shown.id));
  return [
    ...(published ? [{ onSite: true, document: published.document }] : []),
    ...(draft && draft.id !== shown?.id ? [{ onSite: false, document: draft.document }] : []),
  ];
};

const blocksOf = ({ blocks }: SiteHome) =>
  blocks.filter((block) => !('hidden' in block && block.hidden === true));

/** What is seen in these pictures and in those a page in this language has without saying it itself. */
const describedImages = async (
  trx: Transaction<DB>,
  language: TranslationLanguage,
  ofHome: readonly string[],
): Promise<{ id: string; alt: string; width: number }[]> => {
  const { rows } = await sql<{ id: string; alt: string; width: number }>`
    SELECT i.id, i.alt, i.width
      FROM app.content_images i
     WHERE i.alt <> ''
       AND (i.id = ANY (${[...ofHome]}::uuid[])
            OR EXISTS (SELECT 1 FROM app.content_items c
                         LEFT JOIN app.content_publications p ON p.item_id = c.id
                         JOIN app.content_revisions r ON r.item_id = c.id
                        WHERE c.language = ${language} AND strpos(r.body, '![](imagen:' || i.id) > 0
                          AND (r.id = p.published_revision_id
                               OR r.id = (SELECT v.id FROM app.content_revisions v WHERE v.item_id = c.id
                                           ORDER BY v.created_at DESC, v.id DESC LIMIT 1))))
     ORDER BY i.id`.execute(trx);
  return rows;
};

/** What the site says in Spanish besides its pages, and each text's translation to a language. */
export const listShortTexts = async (
  trx: Transaction<DB>,
  language: TranslationLanguage,
): Promise<ShortTexts> => {
  const units: TextUnit[] = [];
  const asked = new Set<string>();
  const add = (
    place: TextPlace,
    texts: readonly string[],
    of: Partial<Pick<TextUnit, 'block' | 'image' | 'onSite'>> = {},
  ) => {
    const left = texts.filter((text) => !asked.has(text));
    if (left.length > 0) {
      left.forEach((text) => asked.add(text));
      units.push({ place, block: null, image: null, onSite: true, ...of, texts: left });
    }
  };

  for (const { document, onSite } of await versionsOf(trx, navigation)) {
    document.menu.forEach((entry) => add('menu', textsOf(entry, sayEntry), { onSite }));
    document.footer.columns.forEach((column) =>
      add('footer', textsOf(column, sayEntry), { onSite }),
    );
    document.icons.forEach((icon) => add('footer', textsOf(icon, sayIcon), { onSite }));
  }
  const feeds = await listFeeds(trx);
  const homes = await versionsOf(trx, home);
  for (const { document, onSite } of homes) {
    blocksOf(document).forEach((block) =>
      add('home', textsOfBlock(block, feeds), { block: block.type, onSite }),
    );
  }
  for (const { text, state } of await listNotices(trx)) {
    if (state !== 'ended') {
      add('notices', [text], { onSite: state === 'shown' });
    }
  }
  for (const { themes } of await listDoubtPages(trx)) {
    themes.forEach(({ name }) => add('themes', [name]));
  }
  // Only the photos of the home page say what is seen in them: a portrait's name and a newspaper's are beside them.
  const photos = homes.flatMap(({ document }) =>
    blocksOf(document).filter(({ type }) => type === 'photos'),
  );
  const images = await describedImages(trx, language, imagesNamedIn(JSON.stringify(photos)));
  images.forEach(({ id, alt, width }) => add('images', [alt], { image: { id, width } }));

  const { rows: translations } = await sql<Translation>`
    SELECT t.spanish, max(t.text) FILTER (WHERE NOT t.published) AS draft,
           max(t.text) FILTER (WHERE t.published) AS shown
      FROM app.site_texts t
     WHERE t.language = ${language}
     GROUP BY t.spanish
     ORDER BY min(t.id::text)`.execute(trx);
  return { units, translations };
};

export interface TextInput {
  spanish: string;
  /** Its translation; empty, none. */
  text: string;
  /** What it was when it was read; empty, none. */
  was: string;
}

/** Those the home page has as Markdown: a translation has to be as good as the original. */
const markdownTexts = async (trx: Transaction<DB>): Promise<Set<string>> =>
  new Set(
    (await versionsOf(trx, home)).flatMap(({ document }) =>
      document.blocks.flatMap((block) => (block.type === 'text' ? [block.body] : [])),
    ),
  );

/**
 * Saves some texts' translations, and makes them the site's if `isPublished`. Refused whole when someone has changed
 * one since it was read, so nobody's words are lost, or when one isn't the Markdown its original is.
 */
export const saveShortTexts = async (
  trx: Transaction<DB>,
  language: TranslationLanguage,
  texts: readonly TextInput[],
  isPublished: boolean,
): Promise<void> => {
  const bodies = await markdownTexts(trx);
  const wrong = texts.find(
    ({ spanish, text }) => bodies.has(spanish) && contentProblems(text).length > 0,
  );
  if (wrong) {
    throw new Refusal(400, 'markdown', { spanish: wrong.spanish });
  }
  const given = sql`jsonb_to_recordset(${JSON.stringify(texts)}::jsonb) AS g(spanish text, text text, was text)`;
  const { rows: changed } = await sql`
    SELECT 1 FROM ${given}
      LEFT JOIN app.site_texts t
        ON t.language = ${language} AND NOT t.published AND md5(t.spanish) = md5(g.spanish)
     WHERE coalesce(t.text, '') NOT IN (g.was, g.text) LIMIT 1`.execute(trx);
  if (changed.length > 0) {
    throw new Refusal(409, 'changed');
  }
  for (const published of isPublished ? [false, true] : [false]) {
    await sql`
      DELETE FROM app.site_texts t USING ${given}
       WHERE t.language = ${language} AND t.published = ${published} AND md5(t.spanish) = md5(g.spanish)
         AND g.text = ''`.execute(trx);
    await sql`
      INSERT INTO app.site_texts AS t (language, published, spanish, text)
      SELECT ${language}, ${published}, g.spanish, g.text FROM ${given} WHERE g.text <> ''
      ON CONFLICT (language, published, md5(spanish)) DO UPDATE SET text = excluded.text
       WHERE t.text <> excluded.text`.execute(trx);
  }
};
