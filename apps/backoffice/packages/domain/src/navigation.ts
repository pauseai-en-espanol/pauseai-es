/**
 * What surrounds the site's pages (content spec §3b): the menu, the footer and the association's channels, one document
 * written in the backoffice, saved in versions and published. It names the site's pages by id; what the site gets has
 * their addresses instead (`resolveNavigation`), without the links to pages it doesn't show.
 */

/** A link, to one of the site's pages (`page`, its id) or to another site (`url`): one of the two. */
export interface NavigationLink {
  label: string;
  page?: string;
  url?: string;
}

/** Links under a name: a menu's group, or a column of the footer. One level deep. */
export interface NavigationGroup {
  label: string;
  links: NavigationLink[];
}

/** An entry of the menu; `highlighted`, the orange button: one at most. */
export type MenuEntry = (NavigationLink | NavigationGroup) & { highlighted?: boolean };

/** The channels the site has an icon for. A new one is a change to this list and to the site's icons. */
export const CHANNELS = [
  'email',
  'whatsapp',
  'telegram',
  'discord',
  'x',
  'bluesky',
  'linkedin',
  'tiktok',
  'instagram',
  'youtube',
  'facebook',
  'substack',
  'mastodon',
  'spotify',
] as const;
export type Channel = (typeof CHANNELS)[number];

export interface SiteNavigation {
  menu: MenuEntry[];
  footer: { button: NavigationLink | null; columns: NavigationGroup[] };
  channels: { channel: Channel; url: string }[];
}

export const NAVIGATION_LIMITS = {
  entries: 10,
  links: 15,
  columns: 4,
  label: 60,
  url: 500,
} as const;

/** Where in the document a problem is (`menu.2.links.0`), and what it is. */
export interface NavigationProblem {
  at: string;
  kind: 'shape' | 'label' | 'target' | 'empty' | 'tooMany' | 'highlighted' | 'repeated';
}

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const HTTPS = /^https:\/\/[^\s/.]+\.\S+$/u;
const MAILTO = /^mailto:[^\s@?]+@[^\s@?.]+\.[^\s@?]+$/u;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const onlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));

const isUrl = (value: unknown, pattern: RegExp): boolean =>
  typeof value === 'string' && value.length <= NAVIGATION_LIMITS.url && pattern.test(value);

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
  const link = (value: unknown, at: string, extra: readonly string[] = []) => {
    if (!isRecord(value) || !onlyKeys(value, ['label', 'page', 'url', ...extra])) {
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
  const group = (value: unknown, at: string, extra: readonly string[] = []) => {
    if (
      !isRecord(value) ||
      !onlyKeys(value, ['label', 'links', ...extra]) ||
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
    value.links.forEach((one, index) => link(one, `${at}.links.${index}`));
  };

  if (
    !isRecord(document) ||
    !onlyKeys(document, ['menu', 'footer', 'channels']) ||
    !Array.isArray(document.menu) ||
    !isRecord(document.footer) ||
    !onlyKeys(document.footer, ['button', 'columns']) ||
    document.footer.button === undefined ||
    !Array.isArray(document.footer.columns) ||
    !Array.isArray(document.channels)
  ) {
    return [{ at: '', kind: 'shape' }];
  }

  if (document.menu.length > NAVIGATION_LIMITS.entries) {
    report('menu', 'tooMany');
  }
  let highlighted = 0;
  document.menu.forEach((entry: unknown, index) => {
    const at = `menu.${index}`;
    if (isRecord(entry) && entry.highlighted !== undefined) {
      if (typeof entry.highlighted !== 'boolean') {
        report(at, 'shape');
      } else if (entry.highlighted && ++highlighted > 1) {
        report(at, 'highlighted');
      }
    }
    if (isRecord(entry) && 'links' in entry) {
      group(entry, at, ['highlighted']);
    } else {
      link(entry, at, ['highlighted']);
    }
  });

  if (document.footer.button !== null) {
    link(document.footer.button, 'footer.button');
  }
  if (document.footer.columns.length > NAVIGATION_LIMITS.columns) {
    report('footer.columns', 'tooMany');
  }
  document.footer.columns.forEach((column, index) => group(column, `footer.columns.${index}`));

  const seen = new Set<unknown>();
  document.channels.forEach((channel: unknown, index) => {
    const at = `channels.${index}`;
    if (
      !isRecord(channel) ||
      !onlyKeys(channel, ['channel', 'url']) ||
      !(CHANNELS as readonly unknown[]).includes(channel.channel)
    ) {
      report(at, 'shape');
      return;
    }
    if (!isUrl(channel.url, channel.channel === 'email' ? MAILTO : HTTPS)) {
      report(at, 'target');
    }
    if (seen.has(channel.channel)) {
      report(at, 'repeated');
    }
    seen.add(channel.channel);
  });
  return problems;
};

export type ShownEntry = (ShownLink | ShownGroup) & { highlighted: boolean };
export interface ShownGroup {
  label: string;
  links: ShownLink[];
}
/** A link as the site shows it: an address of its own (`/pausa`) or another site's. */
export interface ShownLink {
  label: string;
  href: string;
}
export interface ShownNavigation {
  menu: ShownEntry[];
  footer: { button: ShownLink | null; columns: ShownGroup[] };
  channels: { channel: Channel; url: string }[];
}

/**
 * The document as the site shows it: each page's address in the place of its id, from `pages`, the published ones'. A
 * link to a page that isn't there goes, and so does a group left with none: nothing leads to a page that doesn't exist.
 */
export const resolveNavigation = (
  { menu, footer, channels }: SiteNavigation,
  pages: Readonly<Record<string, string>>,
): ShownNavigation => {
  const link = ({ label, page, url }: NavigationLink): ShownLink[] => {
    const href = page === undefined ? url : Object.hasOwn(pages, page) ? pages[page] : undefined;
    return href === undefined ? [] : [{ label, href }];
  };
  const group = ({ label, links }: NavigationGroup): ShownGroup[] => {
    const shown = links.flatMap(link);
    return shown.length === 0 ? [] : [{ label, links: shown }];
  };
  return {
    menu: menu.flatMap((entry): ShownEntry[] =>
      ('links' in entry ? group(entry) : link(entry)).map((shown) => ({
        ...shown,
        highlighted: entry.highlighted === true,
      })),
    ),
    footer: {
      button: footer.button === null ? null : (link(footer.button)[0] ?? null),
      columns: footer.columns.flatMap(group),
    },
    channels,
  };
};

/**
 * What the site shows until a version is published, and what the editor starts from: the current site's, without its
 * links to pages, which are the editor's to add as they are written.
 */
export const DEFAULT_NAVIGATION: SiteNavigation = {
  menu: [
    { label: 'Noticias', url: 'https://pauseaispanish.substack.com' },
    {
      label: 'Más info',
      links: [
        { label: 'Presentaciones', url: 'https://pauseai.es/presentaciones/' },
        { label: 'Podcast', url: 'https://www.youtube.com/@pauseai-es' },
      ],
    },
    {
      label: 'Actúa',
      highlighted: true,
      links: [
        { label: 'Eventos', url: 'https://lu.ma/pauseai-es' },
        { label: '¡Haz tu camiseta!', url: 'https://merchandise.pauseai.es/' },
        { label: 'Dona', url: 'https://pauseai.info/donate' },
      ],
    },
  ],
  footer: {
    button: null,
    columns: [
      {
        label: 'Actúa',
        links: [
          { label: 'Dona', url: 'https://pauseai.info/donate' },
          { label: '¡Haz tu camiseta!', url: 'https://merchandise.pauseai.es/' },
        ],
      },
    ],
  },
  channels: [
    { channel: 'email', url: 'mailto:contacto@pauseai.es' },
    { channel: 'whatsapp', url: 'https://chat.whatsapp.com/KEgD22LEo6xEVvjH4fD8br' },
    { channel: 'discord', url: 'https://discord.gg/2XXWXvErfA' },
    { channel: 'x', url: 'https://x.com/pauseai_es' },
    { channel: 'linkedin', url: 'https://www.linkedin.com/company/pauseai-en-espa%C3%B1ol/' },
    { channel: 'tiktok', url: 'https://www.tiktok.com/@pauseai_es' },
    { channel: 'instagram', url: 'https://www.instagram.com/pauseai_es/' },
    { channel: 'youtube', url: 'https://www.youtube.com/@pauseai-es' },
    { channel: 'substack', url: 'https://pauseaispanish.substack.com/' },
    { channel: 'mastodon', url: 'https://mastodon.social/@pauseai_es' },
    { channel: 'spotify', url: 'https://open.spotify.com/show/59tP3Q3B4MS70s58IKnvVe' },
  ],
};

/**
 * About how wide a menu is on the site, in pixels: each name's letters (0.9rem and bold), with the space around it and
 * between two (apps/site, Header.tsx). The site shows in one line a menu that fits beside its logo, and the editor
 * warns of one that doesn't.
 */
const LETTER = 8.6;
const AROUND = 30;
export const menuWidth = (menu: readonly { label: string }[]): number =>
  menu.reduce((sum, { label }) => sum + label.length * LETTER + AROUND, 0);
/** The room beside the site's logo, on a laptop's 1024px and at the site's full width. */
export const MENU_ROOM = { laptop: 690, full: 880 } as const;
