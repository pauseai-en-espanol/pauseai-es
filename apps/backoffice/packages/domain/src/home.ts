import { contentProblems, usesBlock } from './content.js';
import { NEWS_ORDERS, type NewsOrder } from './feeds.js';
import { imageIdOf } from './images.js';

/**
 * The site's home page (content spec §3c): blocks one under another, one document written in the backoffice, saved in
 * versions and published. It names the site's pages and the feeds by id; what the site gets has the pages' addresses
 * instead (`resolveHome`), without the links to pages it doesn't show or the blocks that are hidden.
 */

/** A link, to one of the site's pages (`page`, its id) or to another site (`url`). */
export interface HomeLink {
  label: string;
  page?: string;
  url?: string;
}
/** A link as the site shows it. `null`, it leads nowhere: its words alone, where they are of use without it. */
export interface ShownHomeLink {
  label: string;
  href: string | null;
}

export const HOME_LOOKS = ['carousel', 'grid', 'list'] as const;
export type HomeLook = (typeof HOME_LOOKS)[number];

export interface CardsBlock<L = HomeLink> extends Hideable, InColumns {
  type: 'cards';
  title: string;
  cards: { kicker: string; title: string; text: string; link: L | null }[];
}

export interface EventsBlock<L = HomeLink> extends FromFeeds<L> {
  type: 'events';
  /** What it says with no event to come; empty, the block goes until there is one. */
  empty: string;
}

/** What the page opens with: always there, always the first, and one alone. */
export interface HeroBlock<L = HomeLink> extends OnPhotos {
  type: 'hero';
  kicker: string;
  title: string;
  lead: string;
  buttons: (L & { highlighted?: boolean })[];
}

/** An invitation to the newsletter, whose own site takes the address. */
export interface LetterBlock<L = HomeLink> extends Hideable {
  type: 'letter';
  title: string;
  text: string;
  link: L;
}

export interface NewsBlock<L = HomeLink> extends FromFeeds<L> {
  type: 'news';
  order: NewsOrder;
  date: boolean;
  summary: boolean;
}

/**
 * Photos as wide as the page behind the blocks that follow them with `onPhotos`, however many: one after another by
 * themselves, until whoever visits stops them. With none over them, photos alone.
 */
export interface PhotosBlock<L = HomeLink> {
  type: 'photos';
  photos: {
    /** A picture of the site's own, as a text names one (images.ts). */
    image: string;
    /** Whose it is: with where to find them, or only its words. */
    credit: L | null;
    /** The point of it that is always in sight, in hundredths from its left and from its top. */
    x: number;
    y: number;
  }[];
  /** How long each is in sight. */
  seconds: number;
  /** Out of the site: the blocks over them stay, without them. */
  hidden?: boolean;
}

export interface PressBlock extends Hideable {
  type: 'press';
  title: string;
  /** `image`, its logo, in the place of its name: a picture of the site's own, as a text names one (images.ts). */
  outlets: { name: string; url: string; image?: string }[];
}

export interface QuotesBlock extends Hideable, InColumns {
  type: 'quotes';
  title: string;
  /** `image`, a portrait of who says it: a picture of the site's own, as a text names one (images.ts). */
  quotes: { text: string; who: string; role: string; image?: string }[];
}

export interface StatsBlock<L = HomeLink> extends Hideable, InColumns {
  type: 'stats';
  title: string;
  /** `source`, who measured it and when: with where to read it, or only its words. */
  stats: { figure: string; text: string; source: L | null }[];
}

export interface TextBlock extends Hideable {
  type: 'text';
  title: string;
  /** Markdown, as a page's body (content.ts). */
  body: string;
}

interface FromFeeds<L> extends Hideable, InColumns {
  title: string;
  /** The feeds' ids. */
  feeds: string[];
  /** How many of their things. */
  count: number;
  look: HomeLook;
  photo: boolean;
  /** Whether it ends with a link to each feed's own page. */
  feedLinks: boolean;
  /** And another, wherever it leads. */
  link: L | null;
}

interface OnPhotos {
  /** Over the photos before it: right after them, or after another that is. */
  onPhotos?: boolean;
}

interface Hideable extends OnPhotos {
  /** Out of the site, and kept with all it says. */
  hidden?: boolean;
}

interface InColumns {
  /** How many side by side on a computer: fewer where they don't fit, and one on a phone. */
  columns: number;
}

export type HomeBlock<L = HomeLink> =
  | HeroBlock<L>
  | PhotosBlock<L>
  | CardsBlock<L>
  | NewsBlock<L>
  | EventsBlock<L>
  | QuotesBlock
  | StatsBlock<L>
  | PressBlock
  | LetterBlock<L>
  | TextBlock;
export type HomeBlockType = HomeBlock['type'];
export type ShownHomeBlock = HomeBlock<ShownHomeLink>;

export interface ShownHome {
  blocks: ShownHomeBlock[];
}
export interface SiteHome {
  blocks: HomeBlock[];
}

export const HOME_LIMITS = {
  blocks: 20,
  /** The things of a block: cards, quotes, figures. */
  items: 12,
  buttons: 4,
  outlets: 20,
  feeds: 10,
  /** The things a block shows of its feeds. */
  count: 12,
  columns: 4,
  photos: 8,
  kicker: 60,
  label: 60,
  title: 120,
  text: 600,
  short: 160,
  figure: 20,
  body: 10_000,
  url: 500,
} as const;
/** The least and the most a photo is in sight, in seconds: less can't be looked at. */
export const PHOTO_SECONDS = { least: 4, most: 20 } as const;

/** Where in the document a problem is, down to the field (`blocks.2.cards.0.title`), and what it is. */
export interface HomeProblem {
  at: string;
  kind: 'shape' | 'required' | 'long' | 'target' | 'empty' | 'tooMany' | 'feeds' | 'markdown';
}

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const HTTPS = /^https:\/\/[^\s/.]+\.\S+$/u;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
/** Whether it's another site's address, as a link has it: whole, and `https`. */
export const isHomeUrl = (value: unknown): boolean =>
  typeof value === 'string' && value.length <= HOME_LIMITS.url && HTTPS.test(value);
const isBetween = (value: unknown, least: number, most: number): boolean =>
  Number.isInteger(value) && Number(value) >= least && Number(value) <= most;
const isString = (value: unknown): boolean => typeof value === 'string';
const isBoolean = (value: unknown): boolean => typeof value === 'boolean';
const isOneOf = (value: unknown, all: readonly unknown[]): boolean => all.includes(value);

type Report = (at: string, kind: HomeProblem['kind']) => void;
/** A field's rule: reports what is wrong with its value, which is at `at`. */
type Rule = (value: unknown, at: string, report: Report) => void;

const that =
  (isRight: (value: unknown) => boolean): Rule =>
  (value, at, report) => {
    if (!isRight(value)) {
      report(at, 'shape');
    }
  };
const text =
  (most: number, isRequired = false): Rule =>
  (value, at, report) => {
    if (typeof value !== 'string' || value.trim() !== value) {
      report(at, 'shape');
    } else if (isRequired && value === '') {
      report(at, 'required');
    } else if (value.length > most) {
      report(at, 'long');
    }
  };
/** A thing with these fields and no other; `optional` ones may be missing. */
const record =
  (fields: Readonly<Record<string, Rule>>, optional: Readonly<Record<string, Rule>> = {}): Rule =>
  (value, at, report) => {
    if (
      !isRecord(value) ||
      !Object.keys(value).every((key) => Object.hasOwn(fields, key) || Object.hasOwn(optional, key))
    ) {
      report(at, 'shape');
      return;
    }
    for (const [key, rule] of Object.entries(fields)) {
      rule(value[key], `${at}.${key}`, report);
    }
    for (const [key, rule] of Object.entries(optional)) {
      if (value[key] !== undefined) {
        rule(value[key], `${at}.${key}`, report);
      }
    }
  };
const list =
  (rule: Rule, most: number, least = 1): Rule =>
  (value, at, report) => {
    if (!Array.isArray(value)) {
      report(at, 'shape');
      return;
    }
    if (value.length < least) {
      report(at, 'empty');
    }
    if (value.length > most) {
      report(at, 'tooMany');
    }
    value.forEach((one, index) => rule(one, `${at}.${index}`, report));
  };

/** A link's words and where it leads: a page, another site or, only where `needsTarget` doesn't, nowhere. */
const link =
  (labelMost: number, { needsTarget = true, extra = {} as Record<string, Rule> } = {}): Rule =>
  (value, at, report) => {
    record(
      { label: text(labelMost, true) },
      { page: that(isString), url: that(isString), ...extra },
    )(value, at, report);
    if (!isRecord(value)) {
      return;
    }
    const { page, url } = value;
    const isNowhere = page === undefined && url === undefined;
    const isPage = typeof page === 'string' && UUID.test(page) && url === undefined;
    if (!isPage && !(page === undefined && isHomeUrl(url)) && (needsTarget || !isNowhere)) {
      report(`${at}.target`, 'target');
    }
  };
/** A picture of the site's own; none is no field. */
const image: Rule = (value, at, report) => {
  if (typeof value !== 'string' || imageIdOf(value) === undefined) {
    report(at, 'shape');
  }
};
/** The same where there has to be one: none chosen yet is one to choose. */
const imageThere: Rule = (value, at, report) => {
  if (value === undefined || value === '') {
    report(at, 'required');
  } else {
    image(value, at, report);
  }
};
const orNull =
  (rule: Rule): Rule =>
  (value, at, report) => {
    if (value !== null) {
      rule(value, at, report);
    }
  };

const { kicker, label, title, short } = HOME_LIMITS;
const isType: Rule = () => undefined;
const columns = that((value) => isBetween(value, 1, HOME_LIMITS.columns));
const items = (rule: Rule): Rule => list(rule, HOME_LIMITS.items);
const feeds: Rule = (value, at, report) => {
  if (!Array.isArray(value) || !value.every((id) => typeof id === 'string' && UUID.test(id))) {
    report(at, 'shape');
  } else if (value.length === 0) {
    report(at, 'feeds');
  } else if (value.length > HOME_LIMITS.feeds || new Set(value).size !== value.length) {
    report(at, 'tooMany');
  }
};
const fromFeeds = {
  type: isType,
  title: text(title),
  feeds,
  count: that((value) => isBetween(value, 1, HOME_LIMITS.count)),
  look: that((value) => isOneOf(value, HOME_LOOKS)),
  columns,
  photo: that(isBoolean),
  feedLinks: that(isBoolean),
  link: orNull(link(label)),
};
const body: Rule = (value, at, report) => {
  if (typeof value !== 'string') {
    report(at, 'shape');
  } else if (value.trim() === '') {
    report(at, 'required');
  } else if (value.length > HOME_LIMITS.body) {
    report(at, 'long');
  } else if (contentProblems(value).length > 0 || usesBlock(value, 'subpaginas')) {
    // The home page has no pages right under it to show: every one of the first level's would be.
    report(at, 'markdown');
  }
};

const onPhotos = { onPhotos: that(isBoolean) };
const hideable = { hidden: that(isBoolean), ...onPhotos };
const percentage = that((value) => isBetween(value, 0, 100));
const BLOCKS: Readonly<Record<HomeBlockType, Rule>> = {
  hero: record(
    {
      type: isType,
      kicker: text(kicker),
      title: text(title, true),
      lead: text(HOME_LIMITS.text),
      buttons: list(
        link(label, { extra: { highlighted: that(isBoolean) } }),
        HOME_LIMITS.buttons,
        0,
      ),
    },
    onPhotos,
  ),
  photos: record(
    {
      type: isType,
      photos: list(
        record({
          image: imageThere,
          credit: orNull(link(short, { needsTarget: false })),
          x: percentage,
          y: percentage,
        }),
        HOME_LIMITS.photos,
      ),
      seconds: that((value) => isBetween(value, PHOTO_SECONDS.least, PHOTO_SECONDS.most)),
    },
    { hidden: that(isBoolean) },
  ),
  cards: record(
    {
      type: isType,
      title: text(title),
      columns,
      cards: items(
        record({
          kicker: text(kicker),
          title: text(title, true),
          text: text(HOME_LIMITS.text),
          link: orNull(link(label)),
        }),
      ),
    },
    hideable,
  ),
  news: record(
    {
      ...fromFeeds,
      order: that((value) => isOneOf(value, NEWS_ORDERS)),
      date: that(isBoolean),
      summary: that(isBoolean),
    },
    hideable,
  ),
  events: record({ ...fromFeeds, empty: text(short) }, hideable),
  quotes: record(
    {
      type: isType,
      title: text(title),
      columns,
      quotes: items(
        record(
          { text: text(HOME_LIMITS.text, true), who: text(short, true), role: text(short) },
          { image },
        ),
      ),
    },
    hideable,
  ),
  stats: record(
    {
      type: isType,
      title: text(title),
      columns,
      stats: items(
        record({
          figure: text(HOME_LIMITS.figure, true),
          text: text(HOME_LIMITS.text, true),
          source: orNull(link(short, { needsTarget: false })),
        }),
      ),
    },
    hideable,
  ),
  press: record(
    {
      type: isType,
      title: text(title),
      outlets: list(
        record(
          {
            name: text(label, true),
            url: (value, at, report) => {
              if (!isHomeUrl(value)) {
                report(at, 'target');
              }
            },
          },
          { image },
        ),
        HOME_LIMITS.outlets,
      ),
    },
    hideable,
  ),
  letter: record(
    {
      type: isType,
      title: text(title, true),
      text: text(HOME_LIMITS.text),
      link: link(label),
    },
    hideable,
  ),
  text: record({ type: isType, title: text(title), body }, hideable),
};
export const HOME_BLOCK_TYPES = Object.keys(BLOCKS) as HomeBlockType[];

const isOver = (block: unknown): boolean => isRecord(block) && block.onPhotos === true;
/** Whether a block that goes after this one may be over the photos: they are it, or it's over them. */
const hasPhotos = (block: unknown): boolean =>
  isRecord(block) && (block.type === 'photos' || isOver(block));

/** What is wrong with a document, in its order; none when it is a `SiteHome`. */
export const homeProblems = (document: unknown): HomeProblem[] => {
  const problems: HomeProblem[] = [];
  const report: Report = (at, kind) => problems.push({ at, kind });
  if (
    !isRecord(document) ||
    Object.keys(document).some((key) => key !== 'blocks') ||
    !Array.isArray(document.blocks)
  ) {
    return [{ at: '', kind: 'shape' }];
  }
  if (document.blocks.length > HOME_LIMITS.blocks) {
    report('blocks', 'tooMany');
  }
  if (document.blocks.length === 0) {
    report('blocks', 'empty');
  }
  const all: unknown[] = document.blocks;
  // The page's title is the first block's, but for the photos behind it, and there's one.
  const first = isRecord(all[0]) && all[0].type === 'photos' && isOver(all[1]) ? 1 : 0;
  all.forEach((block, index) => {
    const at = `blocks.${index}`;
    const type = isRecord(block) && typeof block.type === 'string' ? block.type : '';
    if (
      !Object.hasOwn(BLOCKS, type) ||
      (index >= first && (type === 'hero') !== (index === first))
    ) {
      report(at, 'shape');
      return;
    }
    BLOCKS[type as HomeBlockType](block, at, report);
    if (type !== 'photos' && isOver(block) && !hasPhotos(all[index - 1])) {
      report(`${at}.onPhotos`, 'shape');
    }
  });
  return problems;
};

/** The feeds a document names, hidden blocks' too. */
export const feedsOf = ({ blocks }: SiteHome): string[] => [
  ...new Set(blocks.flatMap((block) => ('feeds' in block ? block.feeds : []))),
];

/**
 * A block with its links as they are shown, `shown` giving each one's; one it says nothing of goes. Nothing when the
 * block is only good for its link, and it goes.
 */
export const withLinks = (
  block: HomeBlock,
  shown: (link: HomeLink) => ShownHomeLink | null,
): ShownHomeBlock | null => {
  const orNone = (one: HomeLink | null) => (one === null ? null : shown(one));
  // Where a figure comes from, and whose a photo is, is said whether or not it can be followed.
  const said = (one: HomeLink | null) => one && (shown(one) ?? { label: one.label, href: null });
  switch (block.type) {
    case 'hero':
      return {
        ...block,
        buttons: block.buttons.flatMap(({ highlighted = false, ...one }) => {
          const button = shown(one);
          return button === null ? [] : [{ ...button, highlighted }];
        }),
      };
    case 'photos':
      return {
        ...block,
        photos: block.photos.map((photo) => ({ ...photo, credit: said(photo.credit) })),
      };
    case 'cards':
      return {
        ...block,
        cards: block.cards.map((card) => ({ ...card, link: orNone(card.link) })),
      };
    case 'news':
      return { ...block, link: orNone(block.link) };
    case 'events':
      return { ...block, link: orNone(block.link) };
    case 'stats':
      return {
        ...block,
        stats: block.stats.map((stat) => ({ ...stat, source: said(stat.source) })),
      };
    case 'letter': {
      const link = shown(block.link);
      return link === null ? null : { ...block, link };
    }
    case 'quotes':
    case 'press':
    case 'text':
      return block;
  }
};

/** Some photos and the blocks over them, each with its place in the page; or, without photos, a block alone. */
export interface HomeBand<P, B> {
  photos: { block: P; index: number } | undefined;
  blocks: { block: B; index: number }[];
}
/** The page's blocks, those over the same photos together. */
export const homeBands = <B extends { type: HomeBlockType; onPhotos?: boolean }>(
  blocks: readonly B[],
): HomeBand<Extract<B, { type: 'photos' }>, Exclude<B, { type: 'photos' }>>[] => {
  type Photos = Extract<B, { type: 'photos' }>;
  type Plain = Exclude<B, { type: 'photos' }>;
  const bands: HomeBand<Photos, Plain>[] = [];
  blocks.forEach((block, index) => {
    const last = bands.at(-1);
    if (block.type === 'photos') {
      bands.push({ photos: { block: block as Photos, index }, blocks: [] });
    } else if (block.onPhotos === true && last?.photos !== undefined) {
      last.blocks.push({ block: block as Plain, index });
    } else {
      bands.push({ photos: undefined, blocks: [{ block: block as Plain, index }] });
    }
  });
  return bands;
};

/**
 * The document as the site shows it: each page's address in the place of its id, from `pages`, the published ones', and
 * no hidden block. A link to a page that isn't there goes: nothing leads to a page that doesn't exist.
 */
export const resolveHome = (
  { blocks }: SiteHome,
  pages: Readonly<Record<string, string>>,
): ShownHome => {
  const shownOf = (block: HomeBlock): ShownHomeBlock[] => {
    if ('hidden' in block && block.hidden === true) {
      return [];
    }
    const shown = withLinks(block, ({ label: words, page, url }) => {
      const href = page === undefined ? url : Object.hasOwn(pages, page) ? pages[page] : undefined;
      return href === undefined ? null : { label: words, href };
    });
    return shown === null ? [] : [shown];
  };
  return {
    blocks: homeBands(blocks).flatMap(({ photos, blocks: over }) => {
      const behind = photos === undefined ? [] : shownOf(photos.block);
      return [
        ...behind,
        ...over.flatMap(({ block }) => {
          const { onPhotos: _, ...rest } = block;
          return shownOf(behind.length === 0 ? rest : block);
        }),
      ];
    }),
  };
};

/** Before a version is published: the page's title, for the site to have one. */
export const emptyHome = (name: string): SiteHome => ({
  blocks: [{ type: 'hero', kicker: '', title: name, lead: '', buttons: [] }],
});
