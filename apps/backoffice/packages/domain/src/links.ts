import type { Root } from 'mdast';

import { visit } from 'unist-util-visit';

import { parseContent, sectionsIn } from './content.js';

/**
 * The links from a page of the site to another, or to a part of one (content spec §4), and whether each leads where it
 * says. A link that doesn't stops nothing: what it leads to may be written, or published, later.
 */

/** Where a link leads within the site: a page's address, and the part of it, by its heading. */
export interface SiteLink {
  path: string;
  anchor: string | null;
}

/** A page or a doubt, as whoever writes another needs to know it to link to it. */
export interface LinkedPage {
  id: string;
  path: string;
  title: string;
  /** Whether the site shows it. */
  shown: boolean;
  /** The addresses of its parts: in its draft, and in what the site shows. */
  anchors: string[];
  shownAnchors: string[];
  /** The links it has, the same way. */
  links: SiteLink[];
  shownLinks: SiteLink[];
}

export interface LinkedSite {
  pages: LinkedPage[];
  /** The addresses the site had, each with where it leads now. */
  redirects: { from: string; to: string }[];
  /** The links to other sites that lead nowhere any more, as `outsideLinks` gives them. */
  gone: GoneLink[];
}

/** A link of the site's to another that is no longer there, and since when it has been known. */
export interface GoneLink {
  url: string;
  since: string;
}

/** An address of the site as a page has it. Its home page, its files and the rest aren't anyone's to write. */
const PAGE = /^(?:\/[a-z\d]+(?:-[a-z\d]+)*)+$/u;

const linkOf = (url: string, from: string): SiteLink | undefined => {
  if (!url.startsWith('#') && (!url.startsWith('/') || url.startsWith('//'))) {
    return undefined;
  }
  const [address = '', anchor = ''] = url.split('#', 2);
  const path = address === '' ? from : (address.split('?', 1)[0] ?? '').replace(/(?<=.)\/$/u, '');
  return PAGE.test(path) ? { path, anchor: anchor === '' ? null : decoded(anchor) } : undefined;
};

const decoded = (anchor: string): string => {
  try {
    return decodeURIComponent(anchor);
  } catch {
    return anchor;
  }
};

const isSame = (one: SiteLink, other: SiteLink): boolean =>
  one.path === other.path && one.anchor === other.anchor;

/** Where a text's links lead, as they are written, those of its pictures' captions too. */
const addressesIn = (text: Root): string[] => {
  const addresses: string[] = [];
  visit(text, (node) => {
    if (node.type === 'image') {
      addresses.push(...addressesIn(parseContent(node.title ?? '')));
    } else if (node.type === 'link' || node.type === 'definition') {
      addresses.push(node.url);
    }
  });
  return addresses;
};

const inTexts = (texts: readonly string[]): string[] =>
  texts.flatMap((text) => addressesIn(parseContent(text)));

const toSite = (addresses: readonly string[], from: string): SiteLink[] => {
  const links: SiteLink[] = [];
  for (const address of addresses) {
    const link = linkOf(address, from);
    if (link && !links.some((one) => isSame(one, link))) {
      links.push(link);
    }
  }
  return links;
};

/** The links to the site's pages in the texts of the one at `from`, once each, in order. */
export const siteLinks = (texts: readonly string[], from: string): SiteLink[] =>
  toSite(inTexts(texts), from);

/** The longest address of another site's that is looked at. */
const MAX_OUTSIDE = 2000;

/** Another site's page, as a browser writes its address, without the part of it a link leads to. */
const outsideOf = (address: string): string[] => {
  if (!/^https?:/iu.test(address) || !URL.canParse(address)) {
    return [];
  }
  const url = new URL(address);
  url.hash = '';
  return url.href.length <= MAX_OUTSIDE ? [url.href] : [];
};

const toOutside = (addresses: readonly string[]): string[] => [
  ...new Set(addresses.flatMap(outsideOf)),
];

/** The links to other sites in some texts, once each, in order. */
export const outsideLinks = (texts: readonly string[]): string[] => toOutside(inTexts(texts));

/** What a page or a doubt has that a link may lead to, and where its own lead. */
export interface Linked {
  /** The addresses of its parts, by its first text's headings. */
  anchors: string[];
  links: SiteLink[];
  /** Those to other sites. */
  outside: string[];
}

/** All of that at once, of the texts of the one at `from`: reading a text is what takes long, so each is read once. */
export const linkedIn = (texts: readonly string[], from: string): Linked => {
  const [first, ...others] = texts.map(parseContent);
  const addresses = [first, ...others].flatMap((text) => (text ? addressesIn(text) : []));
  return {
    anchors: first ? [...sectionsIn(first).values()].map(({ anchor }) => anchor) : [],
    links: toSite(addresses, from),
    outside: toOutside(addresses),
  };
};

/** Those of a document, the home page's or the menu's: each address it has, and its texts' own. */
export const outsideLinksIn = (document: unknown): string[] => {
  const texts: string[] = [];
  const read = (value: unknown): void => {
    if (typeof value === 'string') {
      // An address on its own is one whole, whatever Markdown would make of its marks.
      texts.push(/^https?:\S+$/iu.test(value) ? `<${value}>` : value);
    } else if (typeof value === 'object' && value !== null) {
      for (const one of Object.values(value)) {
        read(one);
      }
    }
  };
  read(document);
  return outsideLinks(texts);
};

/** The links to other sites in some texts that lead nowhere any more. */
export const goneIn = (
  texts: readonly string[],
  { gone }: Pick<LinkedSite, 'gone'>,
): GoneLink[] => {
  const links = gone.length === 0 ? [] : outsideLinks(texts);
  return gone.filter(({ url }) => links.includes(url));
};

/** Why a link of a page's doesn't lead where it says: there is no such page or part, or the site doesn't show it yet. */
export interface LinkProblem extends SiteLink {
  kind: 'noPage' | 'noSection' | 'notShown';
}

/** The page being written: its address, and what its text has now. */
export interface LinkingPage {
  path: string;
  anchors: readonly string[];
  links: readonly SiteLink[];
}

/** What is wrong with the links of the page being written. */
export const linkProblems = (page: LinkingPage, { pages, redirects }: LinkedSite): LinkProblem[] =>
  page.links.flatMap((link): LinkProblem[] => {
    const problem = (kind: LinkProblem['kind']) => [{ kind, ...link }];
    const path = redirects.find(({ from }) => from === link.path)?.to ?? link.path;
    const { anchor } = link;
    if (path === page.path) {
      return anchor === null || page.anchors.includes(anchor) ? [] : problem('noSection');
    }
    const to = pages.find((one) => one.path === path);
    if (!to) {
      return problem('noPage');
    }
    const isIn = (anchors: readonly string[]) => anchor === null || anchors.includes(anchor);
    if (!isIn(to.anchors) && !isIn(to.shownAnchors)) {
      return problem('noSection');
    }
    return to.shown && isIn(to.shownAnchors) ? [] : problem('notShown');
  });

/** A part of the page being written that another page links to, and that isn't in it. */
export interface LostSection {
  anchor: string;
  /** The page that links to it. */
  from: Pick<LinkedPage, 'id' | 'path' | 'title'>;
}

/** What other pages link to in the page being written and won't find: a heading that has gone, or has other words. */
export const lostSections = (
  page: Pick<LinkingPage, 'anchors' | 'path'>,
  { pages, redirects }: LinkedSite,
): LostSection[] => {
  const here = [
    page.path,
    ...redirects.filter(({ to }) => to === page.path).map(({ from }) => from),
  ];
  return pages
    .filter(({ path }) => path !== page.path)
    .flatMap(({ id, path, title, links, shownLinks }) =>
      [...links, ...shownLinks.filter((one) => !links.some((link) => isSame(link, one)))].flatMap(
        (link) =>
          link.anchor !== null && here.includes(link.path) && !page.anchors.includes(link.anchor)
            ? [{ anchor: link.anchor, from: { id, path, title } }]
            : [],
      ),
    );
};
