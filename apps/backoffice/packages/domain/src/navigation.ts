import type { SiteLanguage } from './languages.js';

/**
 * What surrounds the site's pages (content spec §3b): the menu, the footer and its icons, one document written in the
 * backoffice, saved in versions and published. It names the site's pages by id; what the site gets has their addresses
 * instead (`resolveNavigation`), without the links to pages it doesn't show.
 */

/**
 * A link, to one of the site's pages (`page`, its id) or to another site (`url`): one of the two. `highlighted`, it
 * looks like a button; as many as wanted.
 */
export interface NavigationLink {
  label: string;
  page?: string;
  url?: string;
  highlighted?: boolean;
}

/** A group of the menu's: each of its links may say in a few words what is there (`text`), which goes under its name. */
export interface MenuGroup {
  label: string;
  links: (NavigationLink & { text?: string })[];
  highlighted?: boolean;
}

/** Links under a name, one level deep: a column of the footer. */
export interface NavigationGroup {
  label: string;
  links: NavigationLink[];
}

/** An entry of the menu; a group may be highlighted too, a column may not. */
export type MenuEntry = NavigationLink | MenuGroup;

/**
 * An icon of the footer's: a drawing of the catalogue's (`brands/whatsapp`, `solid/envelope`: Font Awesome's style and
 * name, @pauseai-es/site-ui), its name, which a screen reader says and a pointer shows, and where it leads: another
 * site, an email address or a telephone.
 */
export interface NavigationIcon {
  icon: string;
  label: string;
  url: string;
}

export interface SiteNavigation {
  menu: MenuEntry[];
  footer: { columns: NavigationGroup[] };
  icons: NavigationIcon[];
}

export const NAVIGATION_LIMITS = {
  entries: 10,
  links: 15,
  columns: 4,
  icons: 30,
  icon: 80,
  label: 60,
  text: 80,
  url: 500,
} as const;

/** Where in the document a problem is (`menu.2.links.0`), and what it is. */
export interface NavigationProblem {
  at: string;
  kind: 'shape' | 'label' | 'target' | 'empty' | 'tooMany';
}

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const HTTPS = /^https:\/\/[^\s/.]+\.\S+$/u;
const MAILTO = /^mailto:[^\s@?]+@[^\s@?.]+\.[^\s@?]+$/u;
const TEL = /^tel:\+?\d{3,15}$/u;
const ICON = /^(?:brands|solid|regular)\/[a-z0-9]+(?:-[a-z0-9]+)*$/u;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const onlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));

const isUrl = (value: unknown, ...patterns: RegExp[]): boolean =>
  typeof value === 'string' &&
  value.length <= NAVIGATION_LIMITS.url &&
  patterns.some((pattern) => pattern.test(value));

/** What is wrong with a document, in its order; none when it is a `SiteNavigation`. */
export const navigationProblems = (document: unknown): NavigationProblem[] => {
  const problems: NavigationProblem[] = [];
  const report = (at: string, kind: NavigationProblem['kind']) => problems.push({ at, kind });

  const label = (value: unknown, at: string) => {
    if (
      typeof value !== 'string' ||
      value.trim() !== value ||
      value === '' ||
      value.length > NAVIGATION_LIMITS.label
    ) {
      report(at, 'label');
    }
  };
  const isHighlight = (value: unknown) => value === undefined || typeof value === 'boolean';
  /** None, or a few words: an empty one is left out. */
  const isText = (value: unknown) =>
    value === undefined ||
    (typeof value === 'string' &&
      value.trim() === value &&
      value !== '' &&
      value.length <= NAVIGATION_LIMITS.text);
  const link = (value: unknown, at: string, extra: readonly string[] = []) => {
    if (
      !isRecord(value) ||
      !onlyKeys(value, ['label', 'page', 'url', 'highlighted', ...extra]) ||
      !isHighlight(value.highlighted) ||
      !isText(value.text)
    ) {
      report(at, 'shape');
      return;
    }
    label(value.label, at);
    const page = typeof value.page === 'string' && UUID.test(value.page) && value.url === undefined;
    const url = isUrl(value.url, HTTPS) && value.page === undefined;
    if (!page && !url) {
      report(at, 'target');
    }
  };
  const group = (
    value: unknown,
    at: string,
    extra: readonly string[] = [],
    ofLinks: readonly string[] = [],
  ) => {
    if (
      !isRecord(value) ||
      !onlyKeys(value, ['label', 'links', ...extra]) ||
      !isHighlight(value.highlighted) ||
      !Array.isArray(value.links)
    ) {
      report(at, 'shape');
      return;
    }
    label(value.label, at);
    if (value.links.length === 0) {
      report(at, 'empty');
    }
    if (value.links.length > NAVIGATION_LIMITS.links) {
      report(at, 'tooMany');
    }
    value.links.forEach((one, index) => link(one, `${at}.links.${index}`, ofLinks));
  };

  if (
    !isRecord(document) ||
    !onlyKeys(document, ['menu', 'footer', 'icons']) ||
    !Array.isArray(document.menu) ||
    !isRecord(document.footer) ||
    !onlyKeys(document.footer, ['columns']) ||
    !Array.isArray(document.footer.columns) ||
    !Array.isArray(document.icons)
  ) {
    return [{ at: '', kind: 'shape' }];
  }

  if (document.menu.length > NAVIGATION_LIMITS.entries) {
    report('menu', 'tooMany');
  }
  document.menu.forEach((entry: unknown, index) => {
    if (isRecord(entry) && 'links' in entry) {
      group(entry, `menu.${index}`, ['highlighted'], ['text']);
    } else {
      link(entry, `menu.${index}`);
    }
  });

  if (document.footer.columns.length > NAVIGATION_LIMITS.columns) {
    report('footer.columns', 'tooMany');
  }
  document.footer.columns.forEach((column, index) => group(column, `footer.columns.${index}`));

  if (document.icons.length > NAVIGATION_LIMITS.icons) {
    report('icons', 'tooMany');
  }
  document.icons.forEach((icon: unknown, index) => {
    const at = `icons.${index}`;
    if (
      !isRecord(icon) ||
      !onlyKeys(icon, ['icon', 'label', 'url']) ||
      typeof icon.icon !== 'string' ||
      icon.icon.length > NAVIGATION_LIMITS.icon ||
      !ICON.test(icon.icon)
    ) {
      report(at, 'shape');
      return;
    }
    label(icon.label, at);
    if (!isUrl(icon.url, HTTPS, MAILTO, TEL)) {
      report(at, 'target');
    }
  });
  return problems;
};

/** How the versions saved until 2026-12-28 named the footer's icons, and the drawing each has. */
const CHANNEL_ICONS = {
  email: 'solid/envelope',
  whatsapp: 'brands/whatsapp',
  telegram: 'brands/telegram',
  discord: 'brands/discord',
  x: 'brands/x-twitter',
  bluesky: 'brands/bluesky',
  linkedin: 'brands/linkedin-in',
  tiktok: 'brands/tiktok',
  instagram: 'brands/instagram',
  youtube: 'brands/youtube',
  facebook: 'brands/facebook-f',
  substack: 'brands/substack',
  mastodon: 'brands/mastodon',
  spotify: 'brands/spotify',
} as const;
export type Channel = keyof typeof CHANNEL_ICONS;

export type StoredNavigation = SiteNavigation | EarlierNavigation;
/**
 * A version as it was saved until 2026-12-28 (PLAN R110): one highlighted entry of the menu, a button of the footer's
 * own, and channels, each at most once, with no name. Versions are never changed, so these are read for good.
 */
interface EarlierNavigation {
  menu: MenuEntry[];
  footer: { button: NavigationLink | null; columns: NavigationGroup[] };
  channels: { channel: Channel; url: string }[];
}

/**
 * A saved version as one is now, `nameOf` giving each channel's name. The footer's button becomes the first link of its
 * first column, highlighted; or a column of its own, where there was none.
 */
export const currentNavigation = (
  stored: StoredNavigation,
  nameOf: (channel: Channel) => string,
): SiteNavigation => {
  if ('icons' in stored) {
    return stored;
  }
  const { button, columns } = stored.footer;
  const [first = { label: button?.label ?? '', links: [] }, ...rest] = columns;
  return {
    menu: stored.menu,
    footer: {
      columns:
        button === null
          ? columns
          : [{ ...first, links: [{ ...button, highlighted: true }, ...first.links] }, ...rest],
    },
    icons: stored.channels.map(({ channel, url }) => ({
      icon: CHANNEL_ICONS[channel],
      label: nameOf(channel),
      url,
    })),
  };
};

const CHANNEL_OF = new Map<string, Channel>(
  (Object.keys(CHANNEL_ICONS) as Channel[]).map((channel) => [CHANNEL_ICONS[channel], channel]),
);

/** The icons that were channels, as those, once each: for a site that hasn't been released with the icons yet. */
export const channelsOf = (icons: readonly NavigationIcon[]): EarlierNavigation['channels'] => {
  const channels = new Map<Channel, string>();
  for (const { icon, url } of icons) {
    const channel = CHANNEL_OF.get(icon);
    if (channel !== undefined && !channels.has(channel) && !TEL.test(url)) {
      channels.set(channel, url);
    }
  }
  return [...channels].map(([channel, url]) => ({ channel, url }));
};

export interface ShownColumn {
  label: string;
  links: ShownLink[];
  /** The language its words are in, where the page is in another (short-texts.ts). */
  language?: SiteLanguage;
}
export type ShownEntry = ShownLink | ShownGroup;
export type ShownGroup = ShownColumn & { highlighted: boolean };
export type ShownIcon = NavigationIcon & { language?: SiteLanguage };
/** A link as the site shows it: an address of its own (`/pausa`) or another site's. */
export interface ShownLink {
  label: string;
  href: string;
  highlighted: boolean;
  /** What is there, in a few words: a menu's group's links may say it. */
  text?: string | undefined;
  /** As a group's. */
  language?: SiteLanguage;
}
/** Whether a link leaves the site, which it says beside its name. */
export const isOutside = ({ href }: Pick<ShownLink, 'href'>): boolean =>
  href.startsWith('https://');
export interface ShownNavigation {
  menu: ShownEntry[];
  footer: { columns: ShownColumn[] };
  icons: ShownIcon[];
}

/**
 * The document as the site shows it: each page's address in the place of its id, from `pages`, the published ones'. A
 * link to a page that isn't there goes, and so does a group left with none: nothing leads to a page that doesn't exist.
 */
export const resolveNavigation = (
  { menu, footer, icons }: SiteNavigation,
  pages: Readonly<Record<string, string>>,
): ShownNavigation => {
  const link = ({
    label,
    page,
    url,
    highlighted = false,
    text,
  }: MenuGroup['links'][number]): ShownLink[] => {
    const href = page === undefined ? url : Object.hasOwn(pages, page) ? pages[page] : undefined;
    return href === undefined
      ? []
      : [{ label, href, highlighted, ...(text === undefined ? {} : { text }) }];
  };
  const column = ({ label, links }: NavigationGroup | MenuGroup): ShownColumn[] => {
    const shown = links.flatMap(link);
    return shown.length === 0 ? [] : [{ label, links: shown }];
  };
  return {
    menu: menu.flatMap((entry): ShownEntry[] =>
      'links' in entry
        ? column(entry).map((shown) => ({ ...shown, highlighted: entry.highlighted === true }))
        : link(entry),
    ),
    footer: { columns: footer.columns.flatMap(column) },
    icons,
  };
};

/** Nothing around the pages: what the site has until a version is published, and what the editor starts from then. */
export const EMPTY_NAVIGATION: SiteNavigation = { menu: [], footer: { columns: [] }, icons: [] };

/**
 * About how wide a menu is on the site, in pixels: each name's letters (0.9rem and bold), with the space around it and
 * between two, and the arrow of a group and of a link to another site (packages/site-ui, Header.tsx). The site shows in
 * one line a menu that fits beside its logo, and the editor warns of one that doesn't.
 */
const LETTER = 8.6;
const AROUND = 30;
const ARROW = 17;
export const menuWidth = (menu: readonly (MenuEntry | ShownEntry)[]): number =>
  menu.reduce((sum, entry) => {
    const hasArrow =
      'links' in entry || ('href' in entry ? isOutside(entry) : entry.url !== undefined);
    return sum + entry.label.length * LETTER + AROUND + (hasArrow ? ARROW : 0);
  }, 0);
/** The room between the site's logo and its search's button, on a laptop's 1024px and at the site's full width. */
export const MENU_ROOM = { laptop: 638, full: 774 } as const;
