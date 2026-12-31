/**
 * How a text of the site's was made (content spec §3e, PLAN R136): how it was written and, where it's a translation, how
 * it was translated. Each version says its own, and the site shows it with the text.
 */

/** How a text was written, from people alone to AI alone. */
export const WRITTEN_BY = ['people', 'people_with_ai', 'ai_reviewed', 'ai'] as const;
export type WrittenBy = (typeof WRITTEN_BY)[number];

/** How a text was translated: with no «with help», since whoever translates it answers for it or the AI did it. */
export const TRANSLATED_BY = ['people', 'ai_reviewed', 'ai'] as const;
export type TranslatedBy = (typeof TRANSLATED_BY)[number];

export interface Authorship {
  /** Null where nobody has said it. */
  written: WrittenBy | null;
  /** Null for what isn't a translation. */
  translated: TranslatedBy | null;
}

export const NOT_SAID: Authorship = { written: null, translated: null };

/** What is left of what people did in a text, once the assistant has changed it. */
const AFTER_IT: Partial<Record<WrittenBy, WrittenBy>> = {
  people: 'people_with_ai',
  ai_reviewed: 'ai',
};

/**
 * What a version of the writing assistant's says (ADR-0008), after one that said `before`: never that people wrote it
 * or read it through, which only one of them can say. In a translation, the AI's part is the translating.
 */
export const byAssistant = ({ written, translated }: Authorship): Authorship =>
  translated !== null
    ? { written, translated: 'ai' }
    : { written: written && (AFTER_IT[written] ?? written), translated };
