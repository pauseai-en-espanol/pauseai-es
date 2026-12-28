import type { Doubt } from '@backoffice/domain/doubts';

import { THEME } from '@backoffice/domain/doubts';

/** A doubt's own fields as they're written (content spec §3d): text, empty where there's none. */
export type DoubtDraft = Record<keyof Doubt, string>;

export const draftOf = (doubt: Doubt | null): DoubtDraft => ({
  theme: doubt?.theme ?? '',
  claim: doubt?.claim ?? '',
  answer: doubt?.answer ?? '',
  sources: doubt?.sources ?? '',
  keywords: doubt?.keywords ?? '',
});

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** What would be saved of them. */
export const doubtOf = (draft: DoubtDraft): Doubt => ({
  theme: draft.theme.trim(),
  claim: optional(draft.claim),
  answer: draft.answer.trim(),
  sources: optional(draft.sources),
  keywords: optional(draft.keywords),
});

/** Whether both would save the same. */
export const isSameDoubt = (a: DoubtDraft, b: DoubtDraft): boolean =>
  JSON.stringify(doubtOf(a)) === JSON.stringify(doubtOf(b));

/** What a doubt still needs before it can be saved, the first of it; its question and its texts are checked apart. */
export const doubtMissing = (draft: DoubtDraft): 'answer' | 'theme' | 'themeForm' | undefined => {
  const { theme, answer } = doubtOf(draft);
  if (theme === '') {
    return 'theme';
  }
  if (!THEME.test(theme)) {
    return 'themeForm';
  }
  return answer === '' ? 'answer' : undefined;
};

/** How many words a text has: a short answer is about a hundred. */
export const wordCount = (text: string): number => text.match(/\S+/gu)?.length ?? 0;
