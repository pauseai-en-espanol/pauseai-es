import type { SiteLanguage } from '@backoffice/domain/languages';
import type { InItsLanguage, Sayer } from '@backoffice/domain/short-texts';

import { sectionsOf } from '@backoffice/domain/content';
import { languageOf, ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { siteLinks } from '@backoffice/domain/links';
import { inWords } from '@backoffice/domain/short-texts';

import { publishedContent, publishedIndex, siteTexts } from '@/backoffice/client';
import { type Words, wordsIn } from '@/i18n';
import { homeIn } from '@/languages';

import { asReadIn } from './in-language';

/** Where a link leads for whoever reads the site in a language; `language`, of the page it leads to, if it's the site's. */
type Lead = (href: string) => { href: string; language?: SiteLanguage };

/** How the site is read: in a language, with its words, and where its links lead. */
export interface Reading {
  language: SiteLanguage;
  t: Words;
  lead: Lead;
  /** What the backoffice's short texts are in it, by their words in Spanish; none in Spanish. */
  texts: ReadonlyMap<string, string>;
  /** Something the site shows, in the language, or in Spanish and saying so until all its words are translated. */
  say: <T extends object>(thing: T, sayer: Sayer<T>) => InItsLanguage<T>;
}

/** In Spanish every link leads where it says. */
export const IN_SPANISH: Reading = {
  language: ORIGINAL_LANGUAGE,
  t: wordsIn(ORIGINAL_LANGUAGE),
  lead: (href) => (href.startsWith('/') ? { href, language: languageOf(href) } : { href }),
  texts: new Map(),
  say: (thing) => thing,
};

/** An address on the site, and what follows it. */
const PARTS = /^([^#?]*)(\?[^#]*)?(?:#(.*))?$/u;

/**
 * The part of a translation a link to one of its original's leads to: the heading in the same place, since its address
 * is its words. None when they don't have as many.
 */
const anchorIn = async (
  original: string,
  translation: string,
  anchor: string,
): Promise<string | undefined> => {
  const [before, now] = (
    await Promise.all([publishedContent(original), publishedContent(translation)])
  ).map((content) => sectionsOf(content?.body ?? '').map((section) => section.anchor));
  return before?.length === now?.length ? now?.[before?.indexOf(anchor) ?? -1] : undefined;
};

/**
 * The site as it's read in a language. Its texts link to the Spanish addresses, which everyone who writes them knows:
 * each link leads to that page's translation, where there is one, and otherwise to the page in Spanish, which it says
 * (SiteLink). `texts`, those with links to a part of a page, whose address is another in each language.
 */
export const readingIn = async (
  language: SiteLanguage,
  texts: readonly string[] = [],
): Promise<Reading> => {
  if (language === ORIGINAL_LANGUAGE) {
    return IN_SPANISH;
  }
  const [pages, doubts, translations] = await Promise.all([
    publishedIndex('page'),
    publishedIndex('doubt'),
    siteTexts(language),
  ]);
  const read = new Map(
    asReadIn([...pages, ...doubts], language).map((one) => [one.original, one] as const),
  );
  const anchors = new Map<string, string | undefined>();
  await Promise.all(
    siteLinks(texts, homeIn(language)).map(async ({ path, anchor }) => {
      const to = read.get(path);
      if (anchor !== null && to?.language === language) {
        anchors.set(`${path}#${anchor}`, await anchorIn(path, to.path, anchor));
      }
    }),
  );
  return {
    language,
    t: wordsIn(language),
    texts: translations,
    say: (thing, sayer) => inWords(thing, sayer, translations),
    lead: (href) => {
      if (!href.startsWith('/')) {
        return { href };
      }
      const [, path = '', query = '', hash] = PARTS.exec(href) ?? [];
      if (path === '/') {
        return { href: `${homeIn(language)}${query}`, language };
      }
      const to = read.get(path);
      if (to?.language !== language) {
        return { href, language: languageOf(path) };
      }
      const anchor = hash === undefined ? undefined : anchors.get(`${path}#${decoded(hash)}`);
      return { href: `${to.path}${query}${anchor === undefined ? '' : `#${anchor}`}`, language };
    },
  };
};

const decoded = (hash: string): string => {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
};
