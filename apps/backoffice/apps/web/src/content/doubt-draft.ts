import type { Doubt, DoubtPage, DoubtTheme } from '@backoffice/domain/doubts';

/** A doubt's own fields as they're written (content spec §3d): text, empty where there's none. */
export type DoubtDraft = Record<keyof Doubt, string>;

/** The page a theme is of, and the theme; none for one that is gone. */
export const themeIn = (
  pages: readonly DoubtPage[],
  id: string | null,
): { page: DoubtPage; theme: DoubtTheme } | undefined => {
  for (const page of pages) {
    const theme = page.themes.find((one) => one.id === id);
    if (theme) {
      return { page, theme };
    }
  }
  return undefined;
};

/** What is there to write on: under no theme when its own is gone, for another to be chosen. */
export const draftOf = (doubt: Doubt | null, pages: readonly DoubtPage[]): DoubtDraft => {
  const theme = themeIn(pages, doubt?.themeId ?? null)?.theme;
  return {
    theme: theme?.name ?? '',
    themeId: theme?.id ?? '',
    claim: doubt?.claim ?? '',
    answer: doubt?.answer ?? '',
    sources: doubt?.sources ?? '',
    keywords: doubt?.keywords ?? '',
  };
};

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** What would be saved of them. */
export const doubtOf = (draft: DoubtDraft): Doubt => ({
  theme: draft.theme,
  themeId: optional(draft.themeId),
  claim: optional(draft.claim),
  answer: draft.answer.trim(),
  sources: optional(draft.sources),
  keywords: optional(draft.keywords),
});

/** Whether both would save the same. */
export const isSameDoubt = (a: DoubtDraft, b: DoubtDraft): boolean =>
  JSON.stringify(doubtOf(a)) === JSON.stringify(doubtOf(b));

/** What a doubt still needs before it can be saved, the first of it; its question and its texts are checked apart. */
export const doubtMissing = (draft: DoubtDraft): 'answer' | 'theme' | undefined => {
  const { themeId, answer } = doubtOf(draft);
  return themeId === null ? 'theme' : answer === '' ? 'answer' : undefined;
};

/** How many words a text has: a short answer is about a hundred. */
export const wordCount = (text: string): number => text.match(/\S+/gu)?.length ?? 0;
