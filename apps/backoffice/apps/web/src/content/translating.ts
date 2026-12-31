import type { TranslationLanguage } from '@backoffice/domain/languages';

import { isRecord, isString } from '@/shape';
import { read, send, type WriteAnswer } from '@/write';

/**
 * «Traducir con IA» from the browser (ADR-0009): it takes longer than a request may, so the API gives each an id at
 * once, and the browser asks for it until it's there. What comes back is for the fields, never saved on its own.
 */

/** What a page or a doubt says, by the editor's fields; empty for what it doesn't have. */
export const TEXT_FIELDS = [
  'title',
  'description',
  'claim',
  'answer',
  'body',
  'sources',
  'keywords',
] as const;
export type Texts = Record<(typeof TEXT_FIELDS)[number], string>;

export const isSameTexts = (a: Texts, b: Texts): boolean =>
  TEXT_FIELDS.every((field) => a[field] === b[field]);

/** `before` with what came back in its place; what isn't in it, as it was. */
export const withTranslated = (
  before: Texts,
  { texts, differs }: Record<string, unknown>,
): { texts: Texts; differs: boolean } | undefined =>
  isRecord(texts)
    ? {
        texts: Object.fromEntries(
          TEXT_FIELDS.map((field) => {
            const said = texts[field];
            return [field, isString(said) ? said : before[field]];
          }),
        ) as Texts,
        differs: differs === true,
      }
    : undefined;

/** Each short text's translation, by its words in Spanish. */
export const translatedTexts = ({ texts }: Record<string, unknown>): [string, string][] =>
  isRecord(texts)
    ? Object.entries(texts).flatMap(([spanish, said]): [string, string][] =>
        isString(said) ? [[spanish, said]] : [],
      )
    : [];

const EVERY = 2000;
/** Longer than the longest takes. */
const NO_LONGER_THAN = 900_000;
/** In a row that didn't get through: a phone that lost its signal for a moment is no reason to lose a translation. */
const MOST_LOST = 5;

const NONE: WriteAnswer = { ok: false, status: 0, error: 'gone', body: {} };

/** What came of one the API has started, answered like a write: its `body` is the translation. */
export const waitFor = async (
  started: WriteAnswer,
  isWanted: () => boolean,
  { ask = read, every = EVERY }: { ask?: typeof read; every?: number } = {},
): Promise<WriteAnswer> => {
  const { id } = started.body;
  if (!started.ok || !isString(id)) {
    return started.ok ? NONE : started;
  }
  const until = Date.now() + NO_LONGER_THAN;
  let lost = 0;
  while (isWanted() && Date.now() < until) {
    await new Promise((resolve) => setTimeout(resolve, every));
    const answer = await ask(`/api/translating/${encodeURIComponent(id)}`);
    const { state, result } = answer.body;
    if (answer.ok && state === 'done') {
      return { ...answer, body: isRecord(result) ? result : {} };
    }
    if (answer.ok && state === 'failed') {
      return { ...answer, ok: false };
    }
    if (answer.status === 404) {
      return NONE;
    }
    lost = answer.ok ? 0 : lost + 1;
    if (lost > MOST_LOST) {
      return answer;
    }
  }
  return NONE;
};

export const askForPage = async (
  page: {
    language: TranslationLanguage;
    originalId: string;
    originalRevisionId: string;
    update?: { madeFromId: string; translation: Texts };
  },
  isWanted: () => boolean,
): Promise<WriteAnswer> => waitFor(await send('POST', '/api/translating/pages', page), isWanted);

export const askForTexts = async (
  language: TranslationLanguage,
  texts: readonly string[],
  isWanted: () => boolean,
): Promise<WriteAnswer> =>
  waitFor(await send('POST', '/api/translating/texts', { language, texts }), isWanted);
