import type { PageTexts, SectionTheme } from '@backoffice/domain/section-pages';

import type { PageSays } from './types';

/** What a page says besides its title, its description and its body, as it's written (content spec §3d): empty for none. */
export type TextsDraft = Record<keyof PageTexts | 'themeId', string>;

/** What is there to write on. */
export const draftOf = (said: PageSays | null): TextsDraft => ({
  themeId: said?.themeId ?? '',
  claim: said?.claim ?? '',
  answer: said?.answer ?? '',
  sources: said?.sources ?? '',
  keywords: said?.keywords ?? '',
});

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** What would be saved of them in a section with these themes: under none when its own is gone, or is another section's. */
export const saidOf = (draft: TextsDraft, themes: readonly SectionTheme[]): PageSays => {
  const theme = themes.find(({ id }) => id === draft.themeId);
  return {
    theme: theme?.name ?? null,
    themeId: theme?.id ?? null,
    claim: optional(draft.claim),
    answer: optional(draft.answer),
    sources: optional(draft.sources),
    keywords: optional(draft.keywords),
  };
};

/** Whether both would save the same. */
export const isSameSaid = (a: PageSays, b: PageSays): boolean =>
  (['themeId', 'claim', 'answer', 'sources', 'keywords'] as const).every(
    (field) => a[field] === b[field],
  );

/** Whether it says any of them, its theme apart. */
export const saysMore = ({ claim, answer, sources, keywords }: PageSays): boolean =>
  [claim, answer, sources, keywords].some((one) => one !== null);

/** How many words a text has: a short answer is about a hundred. */
export const wordCount = (text: string): number => text.match(/\S+/gu)?.length ?? 0;
