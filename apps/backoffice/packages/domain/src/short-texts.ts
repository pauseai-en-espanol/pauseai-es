import type { HomeBlock, HomeLink, ShownHomeBlock, ShownHomeLink } from './home.js';
import type { SiteLanguage } from './languages.js';

import { ORIGINAL_LANGUAGE } from './languages.js';

/**
 * The site's short texts in its other languages (ADR-0005 of the repository): what the menu, the footer, the home page,
 * the notices, the themes and the pictures say. They aren't copied for each language: a translation is kept by its words
 * in Spanish, and put in their place. Here is where each thing has its words, once, for the backoffice to ask for them
 * and for the site to say them.
 */

/** Gives the words to put in the place of some; never asked for none. */
export type Say = (spanish: string) => string;
/** A thing with other words in the place of its own. */
export type Sayer<T> = (thing: T, say: Say) => T;

/** A thing the site shows, which says so when its words are in Spanish and the page isn't. */
export type InItsLanguage<T> = T & { language?: SiteLanguage };

const orNone = (words: string, say: Say): string => (words === '' ? words : say(words));

interface Named {
  label: string;
  text?: string | undefined;
}
const sayLink = <L extends Named>(link: L, say: Say): L => ({
  ...link,
  label: orNone(link.label, say),
  ...(link.text === undefined ? {} : { text: orNone(link.text, say) }),
});

/** An entry of the menu, or a column of the footer: its name and, where it has some, its links'. */
export const sayEntry = <E extends Named & { links?: readonly Named[] }>(
  entry: E,
  say: Say,
): E => ({
  ...sayLink(entry, say),
  ...(entry.links && { links: entry.links.map((link) => sayLink(link, say)) }),
});

/** An icon's name, unless it's a brand's, which is the same in every language. */
export const sayIcon = <I extends { icon: string; label: string }>(icon: I, say: Say): I =>
  icon.icon.startsWith('brands/') ? icon : sayLink(icon, say);

/** One of the home page's blocks. A figure is the same in every language, and so is the name of a newspaper. */
export const sayBlock = <L extends HomeLink | ShownHomeLink>(
  block: HomeBlock<L>,
  say: Say,
): HomeBlock<L> => {
  const words = (some: string) => orNone(some, say);
  const link = <T extends L | null>(one: T): T => (one === null ? one : sayLink(one, say));
  switch (block.type) {
    case 'photos':
      return block;
    case 'hero':
      return {
        ...block,
        kicker: words(block.kicker),
        title: words(block.title),
        lead: words(block.lead),
        buttons: block.buttons.map((button) => sayLink(button, say)),
      };
    case 'cards':
      return {
        ...block,
        title: words(block.title),
        cards: block.cards.map((card) => ({
          kicker: words(card.kicker),
          title: words(card.title),
          text: words(card.text),
          link: link(card.link),
        })),
      };
    case 'news':
      return { ...block, title: words(block.title), link: link(block.link) };
    case 'events':
      return {
        ...block,
        title: words(block.title),
        empty: words(block.empty),
        link: link(block.link),
      };
    case 'quotes':
      return {
        ...block,
        title: words(block.title),
        quotes: block.quotes.map((quote) => ({
          ...quote,
          text: words(quote.text),
          who: words(quote.who),
          role: words(quote.role),
        })),
      };
    case 'stats':
      return {
        ...block,
        title: words(block.title),
        stats: block.stats.map((stat) => ({
          ...stat,
          text: words(stat.text),
          source: link(stat.source),
        })),
      };
    case 'press':
      return { ...block, title: words(block.title) };
    case 'letter':
      return {
        ...block,
        title: words(block.title),
        text: words(block.text),
        link: link(block.link),
      };
    case 'text':
      return { ...block, title: words(block.title), body: words(block.body) };
  }
};

/** A theme of a section's, on a page under it; null for one under none. */
export const sayTheme = <P extends { theme: string | null }>(page: P, say: Say): P => ({
  ...page,
  theme: page.theme === null ? null : orNone(page.theme, say),
});

/** What is seen in a picture. One that only decorates says nothing. */
export const sayImage = <I extends { alt: string }>(image: I, say: Say): I => ({
  ...image,
  alt: orNone(image.alt, say),
});

/** What a thing says, each text once, in its order. */
export const textsOf = <T>(thing: T, sayer: Sayer<T>): string[] => {
  const all = new Set<string>();
  sayer(thing, (words) => {
    all.add(words);
    return words;
  });
  return [...all];
};

/**
 * A thing in another language once all it says has been translated. Until then it stays whole in Spanish, and says so: a
 * card that is half in each is worse than one in the other language.
 */
export const inWords = <T extends object>(
  thing: T,
  sayer: Sayer<T>,
  translations: ReadonlyMap<string, string>,
): InItsLanguage<T> =>
  textsOf(thing, sayer).every((words) => translations.has(words))
    ? sayer(thing, (words) => translations.get(words) ?? words)
    : { ...thing, language: ORIGINAL_LANGUAGE };

/** What each feed is called over each of its news: the block's own words, though they are written in Fuentes. */
const feedNames = (
  block: HomeBlock | ShownHomeBlock,
  feeds: readonly { id: string; name: string }[],
): string[] =>
  block.type === 'news'
    ? feeds.filter(({ id }) => block.feeds.includes(id)).map(({ name }) => name)
    : [];

/** What one of the home page's blocks says, with the names of the feeds it has. */
export const textsOfBlock = (
  block: HomeBlock,
  feeds: readonly { id: string; name: string }[],
): string[] => [...new Set([...textsOf<HomeBlock>(block, sayBlock), ...feedNames(block, feeds)])];

/** The home page in another language, each of its blocks as `inWords` has it, and its feeds' names. */
export const homeInWords = <F extends { id: string; name: string }>(
  blocks: readonly ShownHomeBlock[],
  feeds: readonly F[],
  translations: ReadonlyMap<string, string>,
): { blocks: ShownHomeBlock[]; feeds: F[] } => ({
  blocks: blocks.map((block) =>
    feedNames(block, feeds).every((name) => translations.has(name))
      ? inWords<HomeBlock<ShownHomeLink>>(block, sayBlock, translations)
      : { ...block, language: ORIGINAL_LANGUAGE },
  ),
  feeds: feeds.map((feed) => ({ ...feed, name: translations.get(feed.name) ?? feed.name })),
});

/** Which part of the site a text is in. */
export const TEXT_PLACES = ['menu', 'footer', 'home', 'notices', 'themes', 'images'] as const;
export type TextPlace = (typeof TEXT_PLACES)[number];

const wordsIn = (text: string): Set<string> =>
  new Set(text.toLocaleLowerCase('es').match(/[\p{L}\p{N}]+/gu) ?? []);
/** Less in common, and it's another text. */
const ALIKE = 0.5;

/**
 * Of the texts that aren't on the site any more, the one this one was before it changed, going by the words they share:
 * its translation is most of this one's.
 */
export const earlierOf = (spanish: string, before: readonly string[]): string | undefined => {
  const now = wordsIn(spanish);
  const inCommon = (one: string): number => {
    const then = wordsIn(one);
    const shared = [...then].filter((word) => now.has(word)).length;
    return shared === 0 ? 0 : (2 * shared) / (then.size + now.size);
  };
  return before
    .map((one) => ({ one, alike: inCommon(one) }))
    .filter(({ alike }) => alike >= ALIKE)
    .sort((a, b) => b.alike - a.alike)[0]?.one;
};
