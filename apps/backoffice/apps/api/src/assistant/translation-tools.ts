import type { DB } from '@backoffice/db/generated/db';
import type { McpServer } from '@modelcontextprotocol/server';
import type { Transaction } from 'kysely';

import { contentProblems, partsChanged } from '@backoffice/domain/content';
import { TRANSLATION_LANGUAGES, type TranslationLanguage } from '@backoffice/domain/languages';
import { textProblems } from '@backoffice/domain/section-pages';
import { z } from 'zod';

import {
  CONTENT_PATH,
  type ContentItem,
  createTranslation,
  getContent,
  getRevision,
  type Revision,
  type RevisionToSave,
  saveRevision,
} from '../content/content.js';
import { Refusal } from '../content/requests.js';
import { listShortTexts, saveShortTexts } from '../content/short-texts.js';
import { languageNotes } from '../translating/guide.js';
import { knownWords } from '../translating/known.js';
import { type Act, data, onTheSite, text, ToolRefusal } from './answers.js';
import { describeProblems } from './problems.js';

/**
 * The writing assistant's tools for the site's other languages (ADR-0008, amended 2026-12-31; ADR-0005 of the
 * repository, point 5): a page's translation, read beside its Spanish and saved as a draft, and the site's
 * short texts. Nothing here publishes, and the database's policies say so too.
 */

const LANGUAGE = z
  .enum(TRANSLATION_LANGUAGES)
  .describe('"ca", Catalan and Valencian in one text; "gl", Galician; "eu", Basque.');
const ORIGINAL = z
  .string()
  .max(200)
  .regex(new RegExp(CONTENT_PATH, 'u'))
  .describe('The address of the page in Spanish, as list_pages gives it.');

const NEXT_DRAFT = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

/** What there is to translate, as what the site shows of it or, while it shows none, its draft. */
const originalAt = async (
  trx: Transaction<DB>,
  path: string,
): Promise<{ item: ContentItem; current: Revision }> => {
  const row = await trx
    .selectFrom('app.content_items')
    .select('id')
    .where('path', '=', path)
    .executeTakeFirst();
  const item = row && (await getContent(trx, row.id));
  if (!item || item.original !== null) {
    throw new ToolRefusal(
      `There is nothing in Spanish at ${path}. list_pages shows what there is, by its address in Spanish.`,
    );
  }
  const shown = item.publishedRevisionId;
  const current = shown === null ? item.draft : await getRevision(trx, item.id, shown);
  return { item, current: current ?? item.draft };
};

const translationOf = async (
  trx: Transaction<DB>,
  { translations }: ContentItem,
  language: TranslationLanguage,
): Promise<ContentItem | undefined> => {
  const there = translations.find((one) => one.language === language);
  return there && (await getContent(trx, there.id));
};

/** What a page says besides its body that is words, by the tools' names for it. */
const WORDS = ['description', 'claim', 'answer', 'sources', 'keywords'] as const;

/** Those it has. */
const wordsOf = (version: Revision) => ({
  title: version.title,
  ...Object.fromEntries(
    WORDS.flatMap((field) => (version[field] === null ? [] : [[field, version[field]]])),
  ),
});

const part = (name: string, body: string): string => `<${name}>\n${body}\n</${name}>`;

const given = (value: string | undefined): string | null =>
  value === undefined || value === '' ? null : value;

export const registerTranslationTools = (
  server: McpServer,
  act: Act,
  staffOrigin: string,
): void => {
  server.registerTool(
    'read_translation',
    {
      description:
        'Reads a page in Spanish beside its translation to a language, to translate it or bring it up to ' +
        'date with save_translation: its words in Spanish as they are to be translated ("spanish", and its whole body ' +
        'after), its translation if there is one, whether that says what the Spanish says now ("up_to_date") and, ' +
        'where it doesn’t, the Spanish it was made from, to see what changed. "language_notes" says how the site is ' +
        'written in that language, and "said_already" how it says its titles and menu there: say them the same way.',
      inputSchema: z.object({ path: ORIGINAL, language: LANGUAGE }),
      annotations: READ_ONLY,
    },
    async ({ path, language }) =>
      act(async (trx) => {
        const { item, current } = await originalAt(trx, path);
        const translation = await translationOf(trx, item, language);
        const { draft, original, publishedRevisionId } = translation ?? {};
        const isBehind = original?.isBehind === true;
        return text(
          data({
            path,
            language,
            original_revision: current.id,
            spanish: wordsOf(current),
            translation:
              translation && draft
                ? {
                    address: translation.path,
                    ...wordsOf(draft),
                    translated_by: draft.authorship.translated,
                    draft_revision: draft.id,
                    on_the_site: onTheSite(
                      publishedRevisionId !== null,
                      publishedRevisionId === draft.id,
                    ),
                    up_to_date: !isBehind,
                  }
                : null,
            ...(isBehind && original
              ? { spanish_it_was_made_from: wordsOf(original.madeFrom) }
              : {}),
            language_notes: languageNotes(language),
            said_already: Object.fromEntries(await knownWords(trx, language)),
          }),
          part('body_in_spanish', current.body),
          ...(draft ? [part('body_translated', draft.body)] : []),
          ...(isBehind && original
            ? [part('body_in_spanish_it_was_made_from', original.madeFrom.body)]
            : []),
        );
      }),
  );

  server.registerTool(
    'save_translation',
    {
      description:
        'Saves a page’s translation as a draft: a new one, or the next version of the one there is, made ' +
        'from the Spanish read_translation gave you. Visitors don’t see it until a person publishes it. It replaces ' +
        'all of its words, so send all that "spanish" has. Say what the Spanish says, no more and no less. The body keeps every ' +
        'heading at its level, every link, image and block, and their addresses in Spanish as they are: the site leads ' +
        'each reader to the translation where there is one. In a block, only titulo, fuente and descripcion are ' +
        'translated. To bring one up to date, change only what changed in Spanish: the rest may be people’s own words. ' +
        'Returns the address where the person reads and publishes it: give it to them; and in "differs" what isn’t as ' +
        'in Spanish, for you to put right. Its cover, its theme and how it was written are the original’s, and it’s ' +
        'marked as translated by AI until a person says they have read it through.',
      inputSchema: z.object({
        path: ORIGINAL,
        language: LANGUAGE,
        address: z
          .string()
          .max(200)
          .regex(new RegExp(CONTENT_PATH, 'u'))
          .optional()
          .describe(
            'For a new one, its own address: the language’s, and its title in that language, as in "/ca/proposta" or ' +
              '"/eu/arriskuak/enplegua", under its section’s own translation if it has one. Leave it out for one there ' +
              'is: you can’t change it.',
          ),
        title: z.string().trim().min(1).max(200).describe('Its title.'),
        description: z.string().trim().max(300).optional().describe('If it has one in Spanish.'),
        claim: z
          .string()
          .trim()
          .max(200)
          .optional()
          .describe('How what it answers is usually said, if it has it in Spanish.'),
        answer: z
          .string()
          .trim()
          .max(3000)
          .optional()
          .describe('Its short answer, if it has one in Spanish.'),
        sources: z
          .string()
          .trim()
          .max(5000)
          .optional()
          .describe('If it has them: the titles of works stay in their language.'),
        keywords: z
          .string()
          .trim()
          .max(300)
          .optional()
          .describe('If it has them: the words people would look for it with in that language.'),
        body: z.string().max(200_000).describe('The whole body. Empty if it is in Spanish.'),
        original_revision: z
          .uuid()
          .describe('The original_revision read_translation gave you: what you translated.'),
        base_revision: z
          .uuid()
          .nullable()
          .describe(
            'The translation’s draft_revision read_translation gave you, so nobody’s later changes are lost. null only ' +
              'when it gave you no translation.',
          ),
      }),
      annotations: NEXT_DRAFT,
    },
    async ({ path, language, address, base_revision: base, original_revision: made, ...words }) =>
      act(async (trx) => {
        const { item, current } = await originalAt(trx, path);
        const refuse = (why: string): never => {
          throw new ToolRefusal(`Nothing was saved: ${why}`);
        };
        if (current.id !== made) {
          refuse(
            `what ${path} says in Spanish isn’t what you read, or has changed since. Read it again with ` +
              'read_translation.',
          );
        }
        const texts = {
          description: given(words.description),
          claim: given(words.claim),
          answer: given(words.answer),
          sources: given(words.sources),
          keywords: given(words.keywords),
        };
        // The words it's looked for with are each language's own.
        const same = WORDS.filter((field) => field !== 'keywords');
        const lacks = same.filter((field) => current[field] !== null && texts[field] === null);
        const extra = same.filter((field) => current[field] === null && texts[field] !== null);
        if (lacks.length > 0) {
          refuse(`it has no ${lacks.join(', ')}, and the Spanish does. Send all of its words.`);
        }
        if (extra.length > 0) {
          refuse(`the Spanish has no ${extra.join(', ')}. Leave that out.`);
        }
        const wrong = Object.entries({
          ...textProblems(texts),
          body: contentProblems(words.body),
        }).filter(([, problems]) => problems.length > 0);
        if (wrong.length > 0) {
          throw new ToolRefusal(
            `Nothing was saved. Fix this and save again:\n${wrong
              .map(([field, problems]) => `In ${field}:\n${describeProblems(problems)}`)
              .join('\n')}`,
          );
        }
        const translation = await translationOf(trx, item, language);
        if ((translation?.draft.id ?? null) !== base) {
          refuse(
            translation
              ? 'the translation has a newer draft than the one you read. Read it again with read_translation and ' +
                  'apply your changes to it.'
              : 'there is no translation yet. To add it, send base_revision as null.',
          );
        }
        if (translation && translation.draft.byline !== null) {
          refuse(
            'it is signed, and a draft from here would lose the byline. Give the person your text.',
          );
        }
        if (translation && address !== undefined && address !== translation.path) {
          refuse(
            `it is at ${translation.path}, and you can’t change that: a person does. Leave "address" out.`,
          );
        }
        if (!translation && !address?.startsWith(`/${language}/`)) {
          refuse(`a new translation needs its address, which starts with /${language}/.`);
        }
        const revision: RevisionToSave & { translatedFrom: string } = {
          title: words.title,
          ...texts,
          descriptionShown: current.descriptionShown,
          findable: current.findable,
          body: words.body,
          happenedOn: null,
          byline: null,
          cover: null,
          authorship: { written: current.authorship.written, translated: 'ai' },
          themeId: null,
          translatedFrom: current.id,
        };
        const kept = translation
          ? { id: translation.id, revisionId: await saveRevision(trx, translation.id, revision) }
          : await createTranslation(trx, item.id, language, address ?? '', revision);
        const differs = [
          ['body', current.body, words.body],
          ['answer', current.answer, words.answer],
          ['sources', current.sources, words.sources],
        ].flatMap(([field, before, now]) => {
          const { missing, added } = partsChanged(before ?? '', now ?? '');
          return [
            ...missing.map((one) => `${field}: this is missing: ${one}`),
            ...added.map((one) => `${field}: this isn’t in the Spanish: ${one}`),
          ];
        });
        return text(
          data({
            saved: true,
            draft_revision: kept?.revisionId,
            address: translation?.path ?? address,
            review_at: `${staffOrigin}/contenido/${kept?.id ?? ''}`,
            ...(differs.length === 0 ? {} : { differs }),
          }),
        );
      }),
  );

  server.registerTool(
    'read_texts',
    {
      description:
        'Lists what the site says besides its pages, with its translation to a language: the menu, the footer, the ' +
        'home page, the sections’ themes and what is seen in the images. Each has its words in Spanish, where it ' +
        'is, its translation as it was last saved ("draft", null for none) and whether visitors see that already. ' +
        'Notices and the names of the feeds aren’t here: a person translates them.',
      inputSchema: z.object({ language: LANGUAGE }),
      annotations: READ_ONLY,
    },
    async ({ language }) =>
      act(async (trx) => {
        const { units, translations } = await listShortTexts(trx, language);
        const known = new Map(translations.map((one) => [one.spanish, one]));
        return text(
          data({
            language_notes: languageNotes(language),
            texts: units.flatMap(({ place, block, texts }) =>
              texts.map((spanish) => {
                const { draft = null, shown = null } = known.get(spanish) ?? {};
                return {
                  spanish,
                  where: block === null ? place : `${place}, ${block}`,
                  draft,
                  published: draft !== null && draft === shown,
                };
              }),
            ),
          }),
        );
      }),
  );

  server.registerTool(
    'save_texts',
    {
      description:
        'Saves translations of the site’s short texts as drafts, only those you send: visitors don’t see them until a ' +
        'person publishes them. Those of a menu, a button or a heading have the room they have in Spanish: say them in ' +
        'about as many letters. A text in Markdown keeps its links and their addresses. Returns the address where the ' +
        'person reads and publishes them: give it to them.',
      inputSchema: z.object({
        language: LANGUAGE,
        texts: z
          .array(
            z.object({
              spanish: z.string().min(1).max(10_000).describe('Exactly as read_texts gives it.'),
              text: z.string().trim().min(1).max(10_000).describe('Its translation.'),
              was: z
                .string()
                .max(10_000)
                .nullable()
                .describe(
                  'Its "draft" as read_texts gave it, null for none, so nobody’s later words are lost.',
                ),
            }),
          )
          .min(1)
          .max(500),
      }),
      annotations: NEXT_DRAFT,
    },
    async ({ language, texts }) =>
      act(async (trx) => {
        const { units } = await listShortTexts(trx, language);
        const there = new Set(units.flatMap((unit) => unit.texts));
        const lost = texts.find(({ spanish }) => !there.has(spanish));
        if (lost) {
          throw new ToolRefusal(
            `Nothing was saved: the site doesn’t say "${lost.spanish.slice(0, 80)}". Send each as read_texts gives it.`,
          );
        }
        try {
          await saveShortTexts(
            trx,
            language,
            texts.map(({ was, ...one }) => ({ ...one, was: was ?? '' })),
            false,
          );
        } catch (error) {
          if (error instanceof Refusal && error.message === 'changed') {
            throw new ToolRefusal(
              'Nothing was saved: someone has changed one of these since you read them. Read them again with read_texts.',
            );
          }
          if (error instanceof Refusal && error.message === 'markdown') {
            throw new ToolRefusal(
              'Nothing was saved: one of the home page’s texts isn’t right as Markdown: check its links, and that it has ' +
                'no HTML.',
            );
          }
          throw error;
        }
        return text(
          data({
            saved: texts.length,
            review_at: `${staffOrigin}/contenido/idiomas/${language}`,
          }),
        );
      }),
  );
};
