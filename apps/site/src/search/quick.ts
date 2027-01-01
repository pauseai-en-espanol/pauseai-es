import type { SiteLanguage } from '@backoffice/domain/languages';

import type { Words } from '@/i18n';

import type { Hit, Piece } from './find';

import { type Found, type Group, type OutsideLink, searchSite } from './search';

/** What is said of each thing found while somebody types, in letters. */
const SIZE = 110;
/** How many of each section's: the results' page has them all. */
const MOST = 3;

interface QuickHit {
  href: string;
  title: Piece[];
  text: Piece[];
  /** The language it's in, where it isn't the reader's. */
  language?: SiteLanguage | undefined;
  /** Whether it's on another site. */
  isOutside: boolean;
}

/** What is found while somebody types, as the header shows it. */
export interface Quick {
  total: number;
  groups: { key: string; title: string; language?: SiteLanguage | undefined; hits: QuickHit[] }[];
}

/** What a group of results is called: its section, or what they are; and the language that is in, if it's another. */
export const titleOf = (
  group: Group,
  language: SiteLanguage,
  t: Words,
): { title: string; language?: SiteLanguage } =>
  group.kind === 'section'
    ? {
        title: group.section.title,
        ...(group.section.language !== language && { language: group.section.language }),
      }
    : { title: t(group.kind === 'pages' ? 'search.pages' : 'search.links') };

const plain = (text: string | null | undefined): Piece[] => (text ? [{ text, isHit: false }] : []);

const linkHit = ({ of, title }: Hit<OutsideLink>): QuickHit => ({
  href: of.href,
  title,
  text: plain(of.text),
  language: of.language,
  isOutside: true,
});

const inBrief = (found: Found, language: SiteLanguage, t: Words): Quick => ({
  total: found.total,
  groups: found.groups.map((group) => ({
    key: group.key,
    ...titleOf(group, language, t),
    hits:
      group.kind === 'links'
        ? group.hits.slice(0, MOST).map(linkHit)
        : group.hits.slice(0, MOST).map(({ of: page, title, text }) => ({
            href: page.path,
            title,
            text: text ?? plain(page.claim ?? page.description),
            isOutside: false,
            ...(page.language !== language && { language: page.language }),
          })),
  })),
});

export const quickSearch = async (
  query: string,
  language: SiteLanguage,
  t: Words,
): Promise<Quick | undefined> => {
  const found = await searchSite(query, language, SIZE);
  return found && inBrief(found, language, t);
};
