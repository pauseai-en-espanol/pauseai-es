import { type ContentProblem, contentProblems } from './content.js';

/**
 * The doubts the site answers (content spec §3d): a question, how it's usually said, and a short answer, each under one
 * of the themes of the page that shows it. What the site's explorer and the backoffice's editor share: what may be saved,
 * the order they go in, and the search.
 */

/** What a version of a doubt has besides a page's title, the question, and body, the long answer, which may be empty. */
export interface Doubt {
  /** Its theme, by the name it has now. */
  theme: string;
  /** Which one it is; null for a version from before the themes were a page's, under none of them. */
  themeId: string | null;
  /** The words it's usually said with, which the question turns into one. */
  claim: string | null;
  /** The short answer, in Markdown without blocks: about a hundred words. */
  answer: string;
  /** Where it all comes from, in Markdown without blocks. */
  sources: string | null;
  /** Words people look for it with that are nowhere else in it. */
  keywords: string | null;
}

/** A doubt in the explorer. */
export interface ShownDoubt extends Omit<Doubt, 'sources' | 'themeId'> {
  path: string;
  title: string;
  /** The page that shows it, its theme's, by its address; null where the site doesn't show that one. */
  page: string | null;
  /** Its theme's place among the page's. */
  position: number;
  /** Whether its page says more than the short answer. */
  hasMore: boolean;
}

/** A theme of a page's, for the doubts it shows. */
export interface DoubtTheme {
  id: string;
  name: string;
}

/** A page that shows doubts, and its themes in their order (content spec §3d). */
export interface DoubtPage {
  id: string;
  path: string;
  title: string;
  themes: DoubtTheme[];
}

/** A theme's name: up to 60 letters, in a line. */
export const THEME = /^\S(?:.{0,58}\S)?$/u;

/** What stops a doubt's own texts from being saved, by the field they're in; none when they're fine. */
export const doubtProblems = ({
  answer,
  sources,
}: Pick<Doubt, 'answer' | 'sources'>): Partial<Record<'answer' | 'sources', ContentProblem[]>> => {
  const [inAnswer, inSources] = [answer, sources ?? ''].map((text) => contentProblems(text, false));
  return {
    ...(inAnswer?.length ? { answer: inAnswer } : {}),
    ...(inSources?.length ? { sources: inSources } : {}),
  };
};

/** By their letters: a question's opening mark isn't one. */
const byLetters = (a: string, b: string): number =>
  a.localeCompare(b, 'es', { ignorePunctuation: true });

/** The doubts by theme: a page's themes in their order, and each one's doubts by their question. */
export const byTheme = <T extends { theme: string; position: number; title: string }>(
  doubts: readonly T[],
): { theme: string; doubts: T[] }[] => {
  const places = new Map(doubts.map(({ theme, position }) => [theme, position]));
  return [...places]
    .sort(([a, first], [b, second]) => first - second || byLetters(a, b))
    .map(([theme]) => ({
      theme,
      doubts: doubts
        .filter((doubt) => doubt.theme === theme)
        .sort((a, b) => byLetters(a.title, b.title)),
    }));
};

/** The words of a text, as a search compares them: without accents, marks or capitals. */
const wordsOf = (text: string): string[] =>
  text
    .normalize('NFD')
    .replaceAll(/\p{M}/gu, '')
    .toLowerCase()
    .match(/[a-z\d]+/gu) ?? [];

/** Words that say nothing of what is looked for. */
const EMPTY_WORDS = new Set(
  wordsOf(
    'a al como con cual de del el en es esta este esto hay ia inteligencia artificial la las lo los mas me mi muy no o para pero por porque que se si sin son su sus te tu un una uno y ya',
  ),
);

/** A word looked for, without what makes it a plural: it's found by how it starts. */
const stem = (word: string): string =>
  word.length > 4 && word.endsWith('es')
    ? word.slice(0, -2)
    : word.length > 3 && word.endsWith('s')
      ? word.slice(0, -1)
      : word;

/**
 * The doubts that have what is looked for, the closest first: those with all of its words, or, where there are none,
 * those with some. A word in the question, in how it's said, in its theme or among its search words counts for more
 * than one in its answer. Undefined while there's nothing to look for.
 */
export const searchDoubts = <
  T extends Pick<ShownDoubt, 'answer' | 'claim' | 'keywords' | 'theme' | 'title'>,
>(
  doubts: readonly T[],
  query: string,
): T[] | undefined => {
  const words = wordsOf(query);
  const telling = words.filter((word) => !EMPTY_WORDS.has(word));
  const sought = [...new Set((telling.length > 0 ? telling : words).map((word) => stem(word)))];
  if (sought.length === 0) {
    return undefined;
  }
  const scored = doubts.map((doubt) => {
    const near = wordsOf(
      [doubt.title, doubt.claim, doubt.theme, doubt.keywords].filter(Boolean).join(' '),
    );
    const far = wordsOf(doubt.answer);
    const has = (list: string[], word: string) => list.some((one) => one.startsWith(word));
    const points = sought.map((word) => (has(near, word) ? 3 : has(far, word) ? 1 : 0));
    return {
      doubt,
      found: points.filter((point) => point > 0).length,
      score: points.reduce<number>((sum, point) => sum + point, 0),
    };
  });
  const most = scored.some(({ found }) => found === sought.length) ? sought.length : 1;
  return scored
    .filter(({ found }) => found >= most)
    .sort((a, b) => b.score - a.score || byLetters(a.doubt.title, b.doubt.title))
    .map(({ doubt }) => doubt);
};
