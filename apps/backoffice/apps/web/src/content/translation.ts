import type { TranslationLanguage } from '@backoffice/domain/languages';

import { stillInOriginal, translationPath } from '@backoffice/domain/languages';

import type { Revision } from './types';

import { type Change, contentChanges, type Written } from './compare';

/** What the editor of a translation has beside it (ADR-0005 of the repository). */
export interface Translation {
  language: TranslationLanguage;
  /** What it translates, as there is to translate now. */
  original: { id: string; path: string; current: Revision };
  /** The version it was made from; none for a new one. */
  madeFrom: Revision | null;
  /** The address of its section's own translation, which a new one's starts with. */
  section?: string | undefined;
  /** Whether «Traducir con IA» is there to be used (ADR-0009). */
  translates: boolean;
}

/** What isn't words: a translation has the original's, so nothing is left to translate when it changes. */
const NOT_WORDS: ReadonlySet<Change['what']> = new Set([
  'descriptionShown',
  'findable',
  'cover',
  'written',
  'translated',
  'theme',
]);

/** What changes in the words from one version to another, which is what its translations are behind of. */
export const wordChanges = (before: Written, after: Written): Change[] =>
  contentChanges(before, after).filter(({ what }) => !NOT_WORDS.has(what));

/** What a new translation starts with: the original, to be written over, so its blocks, pictures and links stay. */
export const startOf = ({ original: { current }, language, section }: Translation) => ({
  path: translationPath(language, section, current.title),
  draft: {
    ...current,
    cover: null,
    authorship: { ...current.authorship, translated: null },
    byAssistant: false,
  } satisfies Revision,
});

const textsOf = ({ claim, answer, body, sources }: Written): string =>
  [claim, answer, body, sources].filter(Boolean).join('\n');

/** The paragraphs of a translation nobody has translated yet. */
export const stillInSpanish = ({ original }: Translation, page: Written): string[] =>
  stillInOriginal(textsOf(original.current), textsOf(page));
