import { byLetters, type ContentProblem, contentProblems, type SectionView } from './content.js';
import { isSought, type Sought, soughtIn, wordsOf } from './search.js';

/**
 * The pages of a section (content spec §3d): what a page may say besides its title, description and body, the themes its
 * section has for its pages, and how they go in it. What the site and the backoffice's editor share: what may be saved,
 * the order they go in, and the search.
 */

/** What any page may have besides its title, description and body: what it answers, and where that comes from. */
export interface PageTexts {
  /** The words it's usually said with, which a question turns into one. */
  claim: string | null;
  /** What it answers in short, in Markdown without blocks: about a hundred words. */
  answer: string | null;
  /** Where it all comes from, in Markdown without blocks. */
  sources: string | null;
  /** Words people look for it with that are nowhere else in it. */
  keywords: string | null;
}

/** Which of its section's themes a page is under; null for none. */
export interface UnderTheme {
  /** By the name it has now. */
  theme: string | null;
  themeId: string | null;
}

/** A page as its section shows it, whichever way it does. */
export interface SectionPage extends Omit<PageTexts, 'sources'> {
  path: string;
  title: string;
  description: string | null;
  theme: string | null;
  /** Its theme's place among the section's; null for a page under none. */
  position: number | null;
  /** Whether its page says more than the short answer. */
  hasMore: boolean;
}

/** A theme of a section's. */
export interface SectionTheme {
  id: string;
  name: string;
}

/** A page that shows those under it, how, and its themes in their order. */
export interface Section {
  id: string;
  path: string;
  title: string;
  view: SectionView;
  themes: SectionTheme[];
}

/** A theme's name: up to 60 letters, in a line. */
export const THEME = /^\S(?:.{0,58}\S)?$/u;

/** What stops a page's answer and sources from being saved, by the field they're in; none when they're fine. */
export const textProblems = ({
  answer,
  sources,
}: Pick<PageTexts, 'answer' | 'sources'>): Partial<
  Record<'answer' | 'sources', ContentProblem[]>
> => {
  const [inAnswer, inSources] = [answer, sources].map((text) => contentProblems(text ?? '', false));
  return {
    ...(inAnswer?.length ? { answer: inAnswer } : {}),
    ...(inSources?.length ? { sources: inSources } : {}),
  };
};

/**
 * A section's pages by theme: its themes in their order, and each one's pages in the order they come; those under none,
 * which are all where it has no themes, last.
 */
export const byTheme = <T extends Pick<SectionPage, 'position' | 'theme'>>(
  pages: readonly T[],
): { theme: string | null; pages: T[] }[] => {
  const places = new Map(pages.map(({ theme, position }) => [theme, position ?? Infinity]));
  return [...places]
    .sort(([a, first], [b, second]) =>
      a === null || b === null
        ? Number(a === null) - Number(b === null)
        : first - second || a.localeCompare(b, 'es'),
    )
    .map(([theme]) => ({ theme, pages: pages.filter((page) => page.theme === theme) }));
};

/** In every question: they tell none from another. */
const IN_THEM_ALL = ['ia', 'inteligencia', 'artificial'];

/**
 * The questions that have what is looked for, the closest first: those with all of its words, or, where there are none,
 * those with some. A word in the question, in how it's said, in its theme or among its search words counts for more
 * than one in its answer. Undefined while there's nothing to look for.
 */
export const searchQuestions = <
  T extends Pick<SectionPage, 'answer' | 'claim' | 'description' | 'keywords' | 'theme' | 'title'>,
>(
  questions: readonly T[],
  query: string,
): T[] | undefined => {
  const sought = soughtIn(query, 'es', IN_THEM_ALL);
  if (sought.length === 0) {
    return undefined;
  }
  const scored = questions.map((question) => {
    const near = wordsOf(
      [question.title, question.claim, question.theme, question.keywords].filter(Boolean).join(' '),
    );
    const far = wordsOf(question.answer ?? question.description ?? '');
    const has = (list: string[], word: Sought) => list.some((one) => isSought(one, word));
    const points = sought.map((word) => (has(near, word) ? 3 : has(far, word) ? 1 : 0));
    return {
      question,
      found: points.filter((point) => point > 0).length,
      score: points.reduce<number>((sum, point) => sum + point, 0),
    };
  });
  const most = scored.some(({ found }) => found === sought.length) ? sought.length : 1;
  return scored
    .filter(({ found }) => found >= most)
    .sort((a, b) => b.score - a.score || byLetters(a.question.title, b.question.title))
    .map(({ question }) => question);
};
