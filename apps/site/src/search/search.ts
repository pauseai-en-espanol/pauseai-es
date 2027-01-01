import type { SectionView } from '@backoffice/domain/content';
import type { SiteLanguage } from '@backoffice/domain/languages';
import type { ShownNavigation } from '@backoffice/domain/navigation';

import { sectionShownIn, textParts } from '@backoffice/domain/content';
import { ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { soughtIn, wordsAsWritten } from '@backoffice/domain/search';
import { sayEntry, sayIcon, sayTheme } from '@backoffice/domain/short-texts';
import { isOwn } from '@pauseai-es/site-ui/links';

import {
  type ListedPage,
  publishedPage,
  publishedPages,
  siteLanguages,
  siteNavigation,
} from '@/backoffice/client';
import { asReadIn } from '@/content/in-language';
import { type Reading, readingIn } from '@/content/reading';
import { pagesUnder, type ReadPage, sectionOf } from '@/content/section';

import { learn, withFamilies } from './dictionary';
import { find, type Hit, marked, type Part, partOf, type Piece, type Thing } from './find';

/**
 * The search of the whole site (content spec §6): its pages, by what they say, and the links to other sites its menu and
 * footer have. It's done here, over the texts this process has already read to show them, so it goes on while the
 * backoffice doesn't answer. What is looked for is told to nobody and kept nowhere.
 */

/** A link to another site, as the menu or the footer has it. */
export interface OutsideLink {
  label: string;
  href: string;
  text?: string | undefined;
  /** The language its words are in, where it isn't the reader's. */
  language?: SiteLanguage | undefined;
}

/** What was found in a section, among the pages in none, or among the links to other sites. */
export type Group =
  | { kind: 'section'; key: string; section: ReadPage; view: SectionView; hits: Hit<ReadPage>[] }
  | { kind: 'pages'; key: 'paginas'; hits: Hit<ReadPage>[] }
  | { kind: 'links'; key: 'enlaces'; hits: Hit<OutsideLink>[] };

export interface Found {
  /** Each section's, in the order of the best of each. */
  groups: Group[];
  total: number;
  /** A text in a language, with what is looked for marked in it. */
  mark: (text: string, language: SiteLanguage) => Piece[];
}

/** What is looked at of what somebody types: more words than anyone looks for. */
export const LONGEST_QUERY = 100;
const MOST_WORDS = 8;

/** A version of a page, ready to be looked through: it's read once. */
interface Version {
  parts: readonly Part[];
  /** How it shows the pages under it; undefined for one that isn't a section. */
  view: SectionView | undefined;
  /** Whether the dictionary has been asked about its words. */
  isLearned: boolean;
}

/** One store for the whole process: Next.js gives a page and a route each a copy of this module. */
const versions = (): Map<string, Version> => {
  const store = globalThis as { siteSearched?: Map<string, Version> };
  return (store.siteSearched ??= new Map());
};
const keyOf = ({ path, publishedAt }: Pick<ListedPage, 'path' | 'publishedAt'>): string =>
  `${path} ${publishedAt}`;
const NOTHING: Version = { parts: [], view: undefined, isLearned: true };

const versionOf = async (page: ListedPage): Promise<Version> => {
  const there = versions().get(keyOf(page));
  if (there) {
    return there;
  }
  const full = await publishedPage(page.path);
  if (!full) {
    return NOTHING;
  }
  const version: Version = {
    // The short answer is before the page's first heading.
    parts: [...textParts(full.answer ?? ''), ...textParts(full.body)].map(partOf),
    view: sectionShownIn(full.body)?.view,
    isLearned: false,
  };
  versions().set(keyOf(full), version);
  // Reading them all takes a second or two: whoever asks for a page meanwhile goes first.
  await new Promise((resolve) => setImmediate(resolve));
  return version;
};

const wordsIn = (texts: readonly (string | null | undefined)[]): string[] =>
  texts.flatMap((text) => wordsAsWritten(text ?? '').map((word) => word.toLowerCase()));

/** The links of everything around the pages, in the words of whoever reads. */
const linksOf = (
  { menu, footer, icons }: ShownNavigation,
  { say }: Pick<Reading, 'say'>,
): OutsideLink[] => [
  ...[...menu, ...footer.columns].flatMap((entry) => {
    const { language, ...said } = say(entry, sayEntry);
    return ('links' in said ? said.links : [said]).map((link) => ({ ...link, language }));
  }),
  ...icons.map((icon) => {
    const { label, url, language } = say(icon, sayIcon);
    return { label, href: url, language };
  }),
];

/** Everything there is to find for whoever reads the site in a language. */
const thingsIn = async (language: SiteLanguage) => {
  const [listed, navigation, reading] = await Promise.all([
    publishedPages(),
    siteNavigation(),
    readingIn(language),
  ]);
  const pages = asReadIn(listed, language);
  const links = linksOf(navigation, reading);
  const read = new Map<string, Version>();
  for (const page of pages) {
    read.set(page.original, await versionOf(page));
  }
  const called = (original: string): (string | undefined)[] =>
    links.filter(({ href }) => href === original).flatMap(({ label, text }) => [label, text]);
  const ofPages = pages
    .filter(({ findable }) => findable)
    .map((page): Thing<ReadPage> => {
      const { title, description, claim, keywords, theme } = page;
      const said = reading.say<{ theme: string | null }>({ theme }, sayTheme);
      return {
        of: page,
        language: page.language,
        title,
        about: claim ?? description,
        near: [claim && description, said.theme, keywords, ...called(page.original)],
        parts: read.get(page.original)?.parts ?? [],
      };
    });
  const outside = links.filter(({ href }) => !isOwn(href));
  // Once each, as the first place that has it says it, and found by what any other calls it.
  const ofLinks = outside
    .filter(({ href }, index) => outside.findIndex((one) => one.href === href) === index)
    .map((link): Thing<OutsideLink> => ({
      of: link,
      language: link.language ?? language,
      title: link.label,
      about: link.text ?? null,
      near: called(link.href),
      parts: [],
    }));
  return { pages, read, ofPages, ofLinks };
};
type Things = Awaited<ReturnType<typeof thingsIn>>;

/** Asks the dictionary about the words it hasn't been asked about, in the language each is in. */
const learnWords = async ({ read, ofPages, ofLinks }: Things): Promise<void> => {
  const words = new Map<SiteLanguage, string[]>();
  for (const { language, title, about, near } of [...ofPages, ...ofLinks]) {
    words.set(language, [...(words.get(language) ?? []), ...wordsIn([title, about, ...near])]);
  }
  const fresh = ofPages.flatMap(({ of: { original, language } }) => {
    const version = read.get(original);
    return version && !version.isLearned ? [{ version, language }] : [];
  });
  for (const { version, language } of fresh) {
    words.get(language)?.push(...wordsIn(version.parts.map(({ text }) => text)));
  }
  for (const [language, those] of words) {
    if (await learn(language, those)) {
      for (const one of fresh) {
        one.version.isLearned ||= one.language === language;
      }
    }
  }
};

const prepare = async (): Promise<void> => {
  for (const language of [ORIGINAL_LANGUAGE, ...(await siteLanguages())] as const) {
    await learnWords(await thingsIn(language));
  }
  const now = new Set((await publishedPages()).map(keyOf));
  for (const key of versions().keys()) {
    if (!now.has(key)) {
      versions().delete(key);
    }
  }
};

/**
 * Reads everything there is to find, for the first search not to wait for it, and forgets what is no longer there. The
 * site is there without it.
 */
export const prepareSearch = async (): Promise<void> => {
  try {
    await prepare();
  } catch (error) {
    console.error(`The first search will take longer: ${String(error)}`);
  }
};

const inGroups = ({ pages, read }: Things, hits: readonly Hit<ReadPage>[]): Group[] => {
  const groups = new Map<string, Group & { hits: Hit<ReadPage>[] }>();
  for (const hit of hits) {
    const section = sectionOf(hit.of.original, pages);
    const view = section && read.get(section.original)?.view;
    const key = view ? section.original : '';
    const group = groups.get(key);
    if (group) {
      group.hits.push(hit);
    } else {
      groups.set(
        key,
        view
          ? { kind: 'section', key: section.original.slice(1), section, view, hits: [hit] }
          : { kind: 'pages', key: 'paginas', hits: [hit] },
      );
    }
  }
  return [...groups.values()];
};

/**
 * What the site has of what is looked for, for whoever reads it in a language; undefined while there's nothing to look
 * for, as with a letter alone. `size`, about how many letters are shown of what each says.
 */
export const searchSite = async (
  query: string,
  language: SiteLanguage,
  size: number,
): Promise<Found | undefined> => {
  const sought = soughtIn(query.slice(0, LONGEST_QUERY), language).slice(0, MOST_WORDS);
  if (sought.every(({ start }) => start.length < 2)) {
    return undefined;
  }
  const things = await thingsIn(language);
  await learnWords(things);
  const [own, original] = await Promise.all([
    withFamilies(language, sought),
    language === ORIGINAL_LANGUAGE ? [] : withFamilies(ORIGINAL_LANGUAGE, sought),
  ]);
  const looked = (one: SiteLanguage) => (one === language ? own : original);
  const all: readonly Thing<OutsideLink | ReadPage>[] = [...things.ofPages, ...things.ofLinks];
  const hits = find(all, looked, size);
  const isPage = (hit: Hit<OutsideLink | ReadPage>): hit is Hit<ReadPage> => 'original' in hit.of;
  const isLink = (hit: Hit<OutsideLink | ReadPage>): hit is Hit<OutsideLink> => !isPage(hit);
  const groups = inGroups(things, hits.filter(isPage));
  const links = hits.filter(isLink);
  if (links.length > 0) {
    groups.push({ kind: 'links', key: 'enlaces', hits: links });
  }
  const placeOf = (group: Group): number =>
    Math.min(...group.hits.map((hit) => hits.indexOf(hit as (typeof hits)[number])));
  return {
    groups: groups.toSorted((a, b) => placeOf(a) - placeOf(b)),
    total: hits.length,
    mark: (text, one) => marked(text, looked(one)),
  };
};

/** The sections there are, for whoever found nothing. */
export const sectionsIn = async (language: SiteLanguage): Promise<ReadPage[]> => {
  const { pages, read } = await thingsIn(language);
  return pages.filter(
    ({ original }) =>
      read.get(original)?.view !== undefined && pagesUnder(original, pages).length > 0,
  );
};
