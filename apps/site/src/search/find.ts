import type { Section, TextPart } from '@backoffice/domain/content';
import type { SiteLanguage } from '@backoffice/domain/languages';

import { byLetters } from '@backoffice/domain/content';
import { isSought, type Sought, wordPieces, wordsOf } from '@backoffice/domain/search';

/**
 * Which of what the site has is what somebody looks for, and in what order (content spec §6). A word is found by the
 * word itself, by how it starts (@backoffice/domain/search), and, for less, by another of its family, as the database's
 * dictionary has them (dictionary.ts).
 */

/** A word looked for, and those of its family in a language, as they are compared. */
export type LookedFor = Sought & { related: ReadonlySet<string> };

/** A piece of a text, with its words and its heading's ready to be compared. */
export interface Part extends TextPart {
  words: readonly string[];
  heading: readonly string[];
}

/** Something that may be looked for: a page, or a link to another site. */
export interface Thing<T> {
  of: T;
  language: SiteLanguage;
  title: string;
  /** What it says in a line. */
  about: string | null;
  /** What else is said of it: how it's usually said, its theme, its search words, what the menu calls it. */
  near: readonly (string | null | undefined)[];
  parts: readonly Part[];
}

/** A piece of a text, and whether it is a word looked for. */
export interface Piece {
  text: string;
  isHit: boolean;
}

export interface Hit<T> {
  of: T;
  title: Piece[];
  /** What it says around what is looked for; null where only its title, or what is said of it, has it. */
  text: Piece[] | null;
  /** The part of it that is from, where it's from one with a heading. */
  section: Section | null;
}

export const partOf = ({ text, section }: TextPart): Part => ({
  text,
  section,
  words: wordsOf(text),
  heading: wordsOf(section?.title ?? ''),
});

/** What another word of the family counts for, beside the word itself. */
const RELATED = 0.4;
const TITLE = 12;
const NEAR = 5;
const TEXT = 1.6;
/** In a heading, beside in what is under it. */
const HEADING = 0.6;

const strength = (word: string, looked: LookedFor): number =>
  isSought(word, looked) ? 1 : looked.related.has(word) ? RELATED : 0;
const strongest = (words: readonly string[], looked: LookedFor): number => {
  let most = 0;
  for (const word of words) {
    most = Math.max(most, strength(word, looked));
    if (most === 1) {
      break;
    }
  }
  return most;
};

/** A text with what is looked for marked in it. */
export const marked = (text: string, looked: readonly LookedFor[]): Piece[] => {
  const pieces: Piece[] = [];
  for (const { text: piece, word } of wordPieces(text)) {
    const isHit = word !== null && looked.some((one) => strength(word, one) > 0);
    const last = pieces.at(-1);
    if (last?.isHit === false && !isHit) {
      last.text += piece;
    } else {
      pieces.push({ text: piece, isHit });
    }
  }
  return pieces;
};

/** Some of a text, of about `size` letters: what is around the first word looked for, from a word to another. */
export const excerpt = (text: string, looked: readonly LookedFor[], size: number): Piece[] => {
  const whole = marked(text, looked);
  const length = whole.reduce((sum, piece) => sum + piece.text.length, 0);
  if (length <= size) {
    return whole;
  }
  const all = whole.map((piece) => piece.text).join('');
  const hit = whole.findIndex((piece) => piece.isHit);
  const at = whole.slice(0, Math.max(0, hit)).reduce((sum, piece) => sum + piece.text.length, 0);
  let start = Math.max(0, at - Math.floor(size / 3));
  if (start > 0) {
    // Never past what is looked for, in a text with no spaces.
    const space = all.indexOf(' ', start) + 1;
    start = space === 0 || space > at ? at : space;
  }
  let end = Math.min(length, start + size);
  if (end < length) {
    const space = all.lastIndexOf(' ', end);
    end = space > at ? space : end;
  }
  return [
    ...(start > 0 ? [{ text: '… ', isHit: false }] : []),
    ...marked(all.slice(start, end), looked),
    ...(end < length ? [{ text: '…', isHit: false }] : []),
  ];
};

/** The part that says most of what is looked for, the first of them; none where no part says any. */
const bestPart = (parts: readonly Part[], looked: readonly LookedFor[]): Part | undefined => {
  let best: Part | undefined;
  let most = 0;
  for (const part of parts) {
    const says = looked.reduce(
      (sum, one) =>
        sum + Math.max(strongest(part.words, one), HEADING * strongest(part.heading, one)),
      0,
    );
    if (says > most) {
      [best, most] = [part, says];
    }
  }
  return best;
};

const score = (
  { title, about, near, parts }: Thing<unknown>,
  looked: readonly LookedFor[],
): { found: number; score: number } => {
  const inTitle = wordsOf(title);
  const beside = wordsOf([about, ...near].filter(Boolean).join(' '));
  let [found, sum] = [0, 0];
  for (const one of looked) {
    const over = parts.reduce((most, { heading }) => Math.max(most, strongest(heading, one)), 0);
    const points = Math.max(
      TITLE * strongest(inTitle, one),
      NEAR * Math.max(strongest(beside, one), over),
    );
    let times = 0;
    for (const { words } of parts) {
      for (const word of words) {
        times += strength(word, one);
      }
    }
    found += points + times > 0 ? 1 : 0;
    sum += points + TEXT * Math.log2(1 + times);
  }
  return { found, score: sum };
};

/**
 * What is looked for, the closest first: what has all of its words or, where nothing does, what has some. `looked`, what
 * is looked for in each language, since each has its own families of words; `size`, how long what is shown of each is.
 */
export const find = <T>(
  things: readonly Thing<T>[],
  looked: (language: SiteLanguage) => readonly LookedFor[],
  size: number,
): Hit<T>[] => {
  const scored = things
    .map((thing) => ({ thing, words: looked(thing.language) }))
    .map(({ thing, words }) => ({ thing, words, ...score(thing, words) }))
    .filter(({ found }) => found > 0);
  const isWhole = scored.some(({ found, words }) => found === words.length);
  return scored
    .filter(({ found, words }) => !isWhole || found === words.length)
    .toSorted((a, b) => b.score - a.score || byLetters(a.thing.title, b.thing.title))
    .map(({ thing: { of, title, about, parts }, words }) => {
      const part = bestPart(parts, words);
      const isAbout =
        part === undefined && words.some((one) => strongest(wordsOf(about ?? ''), one) > 0);
      const text = part?.text ?? (isAbout ? about : null);
      return {
        of,
        title: marked(title, words),
        text: text === null ? null : excerpt(text, words, size),
        section: part?.section ?? null,
      };
    });
};
