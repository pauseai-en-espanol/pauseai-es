import type { SiteLanguage } from '@backoffice/domain/languages';

import { plainWord, type Sought } from '@backoffice/domain/search';

import { wordStems } from '@/backoffice/client';

import type { LookedFor } from './find';

/**
 * Which words are of a family in each language: those the database's dictionary brings down to the same (content spec
 * §6). The backoffice is asked about each word of the site's once, and about those looked for, which aren't kept. While
 * it doesn't answer, a word is found by itself and by how it starts.
 */

interface Families {
  /** What each word of the site's comes down to, by how it's compared. */
  stems: Map<string, Set<string>>;
  /** The site's words that come down to each. */
  words: Map<string, Set<string>>;
  /** Those asked about, as they are written. */
  asked: Set<string>;
  /** When it last didn't answer. */
  failedAt: number;
}

/** As many as the backoffice takes at once. */
const AT_ONCE = 1_500;
/** A word longer than any, such as an address: it's its own family. */
const LONGEST = 60;
const RETRY_MS = 30_000;
const DIGIT = /\d/u;

/** One store for the whole process: Next.js gives a page and a route each a copy of this module. */
const familiesOf = (language: SiteLanguage): Families => {
  const store = globalThis as { siteWords?: Map<SiteLanguage, Families> };
  const all = (store.siteWords ??= new Map());
  const there = all.get(language);
  if (there) {
    return there;
  }
  const none = { stems: new Map(), words: new Map(), asked: new Set<string>(), failedAt: 0 };
  all.set(language, none);
  return none;
};

/** So short an end of so long a word says little of it: `militar` isn't of `mil`. */
const isFamily = (stem: string, word: string): boolean => stem.length >= 4 || word.length < 7;

const add = (to: Map<string, Set<string>>, key: string, value: string): void => {
  const there = to.get(key);
  if (there) {
    there.add(value);
  } else {
    to.set(key, new Set([value]));
  }
};

const stemsOf = async (
  language: SiteLanguage,
  words: readonly string[],
): Promise<[word: string, stem: string][]> => {
  const stems = await wordStems(language, words);
  return words.flatMap((word, index) => {
    const stem = plainWord(stems[index] ?? '');
    return stem !== '' && isFamily(stem, word) ? [[word, stem]] : [];
  });
};

const canBeAsked = (word: string): boolean => word.length <= LONGEST && !DIGIT.test(word);

/** Asks about the site's words it hasn't yet, as they are written and in small letters; whether they are all known. */
export const learn = async (
  language: SiteLanguage,
  written: Iterable<string>,
): Promise<boolean> => {
  const families = familiesOf(language);
  const fresh = [...new Set(written)].filter(
    (word) => canBeAsked(word) && !families.asked.has(word),
  );
  if (fresh.length === 0) {
    return true;
  }
  if (Date.now() - families.failedAt < RETRY_MS) {
    return false;
  }
  try {
    for (let from = 0; from < fresh.length; from += AT_ONCE) {
      const words = fresh.slice(from, from + AT_ONCE);
      for (const [word, stem] of await stemsOf(language, words)) {
        add(families.stems, plainWord(word), stem);
        add(families.words, stem, plainWord(word));
      }
      for (const word of words) {
        families.asked.add(word);
      }
    }
    return true;
  } catch (error) {
    families.failedAt = Date.now();
    console.error(`Searching without the dictionary: ${String(error)}`);
    return false;
  }
};

/** What is looked for, with the site's words of each one's family. */
export const withFamilies = async (
  language: SiteLanguage,
  sought: readonly Sought[],
): Promise<LookedFor[]> => {
  const families = familiesOf(language);
  const asked =
    Date.now() - families.failedAt < RETRY_MS
      ? []
      : await stemsOf(language, sought.map(({ typed }) => typed).filter(canBeAsked)).catch(
          (): [string, string][] => {
            families.failedAt = Date.now();
            return [];
          },
        );
  return sought.map((one) => {
    const stems = new Set([
      ...asked.flatMap(([word, stem]) => (word === one.typed ? [stem] : [])),
      // However it's typed: `regulacion` is of the family `regulación` is.
      ...(families.stems.get(plainWord(one.typed)) ?? []),
    ]);
    return {
      ...one,
      related: new Set([...stems].flatMap((stem) => [...(families.words.get(stem) ?? [])])),
    };
  });
};
