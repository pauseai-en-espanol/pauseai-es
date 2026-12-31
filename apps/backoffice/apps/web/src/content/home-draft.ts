import type { SiteFeed } from '@backoffice/domain/feeds';

import { isAddress } from '@backoffice/domain/addresses';
import { isCalendar } from '@backoffice/domain/feeds';
import {
  type CardsBlock,
  HOME_LIMITS,
  type HomeBlock,
  type HomeBlockType,
  type HomeLink,
  type HomeProblem,
  homeProblems,
  type PhotosBlock,
  resolveHome,
  type ShownHomeBlock,
  type ShownHomeLink,
  type SiteHome,
} from '@backoffice/domain/home';

import type { Feed } from './types';

import { type PageOption, publishedPaths } from './navigation-draft';

export type BlockDraft = { key: string } & HomeBlock<LinkDraft>;
/**
 * The home page while it's edited (content spec §3c): the document with a key for each block, which stays with it
 * wherever it goes, and every field as it is typed, a link that may be missing included. Its fields are told by their
 * place in the block, as `homeProblems` names them: `cards.0.title`.
 */
export interface HomeDraft {
  blocks: BlockDraft[];
}
/** The lists a block may have, by the field they are in. */
export type ItemsOf = 'buttons' | 'cards' | 'outlets' | 'photos' | 'quotes' | 'stats';
/** `target` is a page's id, `url` for another site's address, or nothing yet. */
export interface LinkDraft {
  label: string;
  target: string;
  url: string;
}
/** A place among the blocks: before the one there, on the photos that are there or not. */
export interface Spot {
  index: number;
  onPhotos: boolean;
}
/** The «+» of the page's drawing that is there, to find it again. */
export const plusId = ({ index, onPhotos }: Spot): string => `${onPhotos ? 'fotos-' : ''}${index}`;

const NO_LINK: LinkDraft = { label: '', target: '', url: '' };

const linkDraft = ({ label, page, url }: HomeLink): LinkDraft => ({
  label,
  target: page ?? (url === undefined ? '' : 'url'),
  url: url ?? '',
});
const linkOf = ({ label, target, url }: LinkDraft): HomeLink => ({
  label,
  ...(target === '' ? {} : target === 'url' ? { url } : { page: target }),
});

/** A block with its links as `one` makes them, and those it may go without as `orNone` does. */
const withEachLink = <A, B>(
  block: HomeBlock<A>,
  one: (link: A) => B,
  orNone: (link: A | null) => B | null,
): HomeBlock<B> => {
  switch (block.type) {
    case 'hero':
      return {
        ...block,
        buttons: block.buttons.map((button) => ({
          ...one(button),
          ...(button.highlighted === true ? { highlighted: true } : {}),
        })),
      };
    case 'photos':
      // Without whose each is, which the picture says (PLAN R122): one saved before may have it here.
      return { ...block, photos: block.photos.map(({ image, x, y }) => ({ image, x, y })) };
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
        stats: block.stats.map((stat) => ({ ...stat, source: orNone(stat.source) })),
      };
    case 'letter':
      return { ...block, link: one(block.link) };
    case 'quotes':
    case 'press':
    case 'text':
      return block;
  }
};

/** A document as the editor holds it. Its keys come from each block's place, the same on the server and the browser. */
export const draftOf = ({ blocks }: SiteHome): HomeDraft => ({
  blocks: blocks.map((block, index) => ({
    key: `bloque-${index}`,
    ...withEachLink(block, linkDraft, (link) => (link === null ? NO_LINK : linkDraft(link))),
  })),
});

/** What was typed, without the spaces around it. */
const trimmed = <T>(value: T): T => {
  const inside = (one: unknown): unknown =>
    typeof one === 'string'
      ? one.trim()
      : Array.isArray(one)
        ? one.map(inside)
        : typeof one === 'object' && one !== null
          ? Object.fromEntries(Object.entries(one).map(([key, part]) => [key, inside(part)]))
          : one;
  return inside(value) as T;
};

/** What the editor holds as the document to save, each thing in its place. A link without words is none. */
export const documentOf = ({ blocks }: HomeDraft): SiteHome => ({
  blocks: blocks.map(({ key: _, ...block }) => {
    const {
      hidden = false,
      onPhotos = false,
      ...rest
    } = trimmed(
      withEachLink(block, linkOf, (link) =>
        link === null || link.label.trim() === '' ? null : linkOf(link),
      ),
    ) as { hidden?: boolean; onPhotos?: boolean } & HomeBlock;
    return {
      ...rest,
      ...(onPhotos ? { onPhotos } : {}),
      ...(hidden ? { hidden } : {}),
    } as HomeBlock;
  }),
});

type Fields = Record<string, unknown>;

/** What a block, or anything, has at a place of its own (`cards.0.title`). */
export const valueAt = (whole: unknown, at: string): unknown =>
  at
    .split('.')
    .reduce<unknown>(
      (value, key) =>
        typeof value === 'object' && value !== null ? (value as Fields)[key] : undefined,
      whole,
    );

/** The text there, where a text is what there is. */
export const textAt = (whole: unknown, at: string): string => {
  const value = valueAt(whole, at);
  return typeof value === 'string' ? value : '';
};

/** A field's id, by its place in the block: the page's words lead to it. */
export const fieldId = (at: string): string => `campo-${at.replaceAll('.', '-')}`;

/** The same with another value there. */
export const withValueAt = <T>(whole: T, at: string, value: unknown): T => {
  const [key = '', ...rest] = at.split('.');
  const next =
    rest.length === 0
      ? value
      : withValueAt((whole as Record<string, unknown>)[key], rest.join('.'), value);
  return (
    Array.isArray(whole)
      ? whole.map((one: unknown, index) => (String(index) === key ? next : one))
      : { ...whole, [key]: next }
  ) as T;
};

export const placeOf = (draft: HomeDraft, key: string): number =>
  draft.blocks.findIndex((block) => block.key === key);

export const changed = (draft: HomeDraft, key: string, at: string, value: unknown): HomeDraft => ({
  blocks: draft.blocks.map((block) => (block.key === key ? withValueAt(block, at, value) : block)),
});

/** The page's title, the first of them, stays where it is, and nothing goes before it. */
export const isFixed = ({ type }: { type: HomeBlockType }): boolean => type === 'hero';

const within = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));

/** Whether a block is over the photos before it. */
export const isOnPhotos = (block: BlockDraft | undefined): boolean =>
  block !== undefined && block.type !== 'photos' && block.onPhotos === true;
/** Whether the block after this one may be over photos. */
const hasPhotos = (block: BlockDraft | undefined): boolean =>
  block?.type === 'photos' || isOnPhotos(block);
const put = (block: BlockDraft, onPhotos: boolean): BlockDraft =>
  block.type === 'photos' || isOnPhotos(block) === onPhotos ? block : { ...block, onPhotos };

/** Where what goes with the block at `at` ends: with photos, everything over them. */
const endOf = (blocks: readonly BlockDraft[], at: number): number => {
  let end = at + 1;
  while (blocks[at]?.type === 'photos' && isOnPhotos(blocks[end])) {
    end += 1;
  }
  return end;
};
/** Where the photos a block is over are, or itself. */
const startOf = (blocks: readonly BlockDraft[], at: number): number => {
  let start = at;
  while (isOnPhotos(blocks[start])) {
    start -= 1;
  }
  return start;
};
const heroAt = (blocks: readonly BlockDraft[]): number =>
  blocks.findIndex(({ type }) => type === 'hero');

/** Whether the block goes anywhere else: not the page's title, nor the photos behind it. */
export const isMovable = ({ blocks }: HomeDraft, key: string): boolean => {
  const at = blocks.findIndex((block) => block.key === key);
  return at !== -1 && !blocks.slice(at, endOf(blocks, at)).some(isFixed);
};

/** The blocks with these among them there: never before the title, nor breaking photos off from what is over them. */
const inserted = (
  blocks: readonly BlockDraft[],
  group: readonly BlockDraft[],
  { index, onPhotos }: Spot,
): BlockDraft[] => {
  let at = within(index, heroAt(blocks) + 1, blocks.length);
  const isGroup = group[0]?.type === 'photos';
  while (isGroup && isOnPhotos(blocks[at])) {
    at += 1;
  }
  const isOver = isOnPhotos(blocks[at]) || (onPhotos && hasPhotos(blocks[at - 1]));
  return [
    ...blocks.slice(0, at),
    ...(isGroup ? group : group.map((block) => put(block, isOver))),
    ...blocks.slice(at),
  ];
};

/** The draft with a block in another place, told by the order without it; photos go with what is over them. */
export const moved = (draft: HomeDraft, key: string, spot: Spot): HomeDraft => {
  if (!isMovable(draft, key)) {
    return draft;
  }
  const { blocks } = draft;
  const at = placeOf(draft, key);
  const end = endOf(blocks, at);
  return {
    blocks: inserted([...blocks.slice(0, at), ...blocks.slice(end)], blocks.slice(at, end), spot),
  };
};

/**
 * Where one step up or down takes a block, as `moved` has it; nothing where there's none. A step takes it onto the
 * photos beside it, and off them at their ends.
 */
export const stepOf = (draft: HomeDraft, key: string, by: -1 | 1): Spot | undefined => {
  if (!isMovable(draft, key)) {
    return undefined;
  }
  const { blocks } = draft;
  const at = placeOf(draft, key);
  const isOver = isOnPhotos(blocks[at]);
  const isGroup = blocks[at]?.type === 'photos';
  const beside = by === -1 ? at - 1 : endOf(blocks, at);
  const next = blocks[beside];
  // Out of the photos, in the same place.
  if (isOver && by === 1 && !isOnPhotos(next)) {
    return { index: at, onPhotos: false };
  }
  const isUnderTitle = by === -1 && beside === heroAt(blocks) && (isOver || !hasPhotos(next));
  if (next === undefined || isUnderTitle) {
    return undefined;
  }
  if (isGroup) {
    const index = by === -1 ? startOf(blocks, beside) : at + endOf(blocks, beside) - beside;
    return by === -1 && index <= heroAt(blocks) ? undefined : { index, onPhotos: false };
  }
  if (by === -1) {
    // Onto the photos above, after all that is over them; or, off them, above.
    return !isOver && hasPhotos(next)
      ? { index: at, onPhotos: true }
      : { index: beside, onPhotos: isOver && next.type !== 'photos' };
  }
  return { index: at + 1, onPhotos: isOver || next.type === 'photos' };
};

/** Which blocks photos may be behind: those around them, up to the next photos and what is over those. */
export const coverable = ({ blocks }: HomeDraft, key: string): BlockDraft[] => {
  const at = blocks.findIndex((block) => block.key === key);
  let from = at;
  while (from > 0 && !hasPhotos(blocks[from - 1])) {
    from -= 1;
  }
  const next = blocks.findIndex(({ type }, index) => index > at && type === 'photos');
  return [...blocks.slice(from, at), ...blocks.slice(at + 1, next === -1 ? undefined : next)];
};

/** The draft with those photos behind the blocks from one to another, and no other; behind none without them. */
export const covering = (
  draft: HomeDraft,
  key: string,
  ends?: { from: string; to: string },
): HomeDraft => {
  const { blocks } = draft;
  const at = placeOf(draft, key);
  const photos = blocks[at];
  if (photos?.type !== 'photos') {
    return draft;
  }
  const those = coverable(draft, key).map((block) => block.key);
  const from = ends === undefined ? -1 : those.indexOf(ends.from);
  // Up to one above where they begin, that one alone.
  const to = ends === undefined ? -1 : Math.max(from, those.indexOf(ends.to));
  const others = blocks
    .filter((block) => block !== photos)
    .map((block) => {
      const place = those.indexOf(block.key);
      return place === -1 ? block : put(block, from !== -1 && place >= from && place <= to);
    });
  const first = others.findIndex((block) => block.key === those[from]);
  const index = first === -1 ? Math.max(at, heroAt(others) + 1) : first;
  return { blocks: [...others.slice(0, index), photos, ...others.slice(index)] };
};

/** The draft with one more block. New photos go behind the block above, or the one below when that has some. */
export const added = (draft: HomeDraft, block: BlockDraft, spot: Spot): HomeDraft => {
  const { blocks } = draft;
  const next = { blocks: inserted(blocks, [block], spot) };
  if (block.type !== 'photos') {
    return next;
  }
  const at = placeOf(next, block.key);
  const [above, below] = [next.blocks[at - 1], next.blocks[at + 1]];
  const over =
    above !== undefined && !hasPhotos(above)
      ? above
      : below !== undefined && below.type !== 'photos'
        ? below
        : undefined;
  return over === undefined ? next : covering(next, block.key, { from: over.key, to: over.key });
};

/** The draft without a block. What was over photos stays, without them. */
export const removed = (draft: HomeDraft, key: string): HomeDraft => {
  const { blocks } = draft;
  const at = placeOf(draft, key);
  const end = endOf(blocks, at);
  return {
    blocks: blocks.flatMap((block, index) =>
      index === at && !isFixed(block)
        ? []
        : [index > at && index < end && blocks[at]?.type === 'photos' ? put(block, false) : block],
    ),
  };
};

/** Where a block being dragged over another would go, by which half of it the pointer is on: its place, and that side. */
export const dropOn = (
  draft: HomeDraft,
  key: string,
  over: string,
  ratio: number,
): ({ side: 'after' | 'before' } & Spot) | undefined => {
  const { blocks } = draft;
  const from = placeOf(draft, key);
  const to = placeOf(draft, over);
  const target = blocks[to];
  if (from === -1 || target === undefined || !isMovable(draft, key)) {
    return undefined;
  }
  const end = endOf(blocks, from);
  if (to >= from && to < end) {
    return undefined;
  }
  const side = ratio < 0.5 ? 'before' : 'after';
  const gap = side === 'before' ? to : to + 1;
  // Photos go before or after other photos and all that is over them, never among it.
  const isAmong = blocks[from]?.type === 'photos' && isOnPhotos(blocks[gap]);
  if (gap <= heroAt(blocks) || isAmong) {
    return undefined;
  }
  return {
    index: gap > from ? gap - (end - from) : gap,
    onPhotos:
      blocks[from]?.type !== 'photos' &&
      (isOnPhotos(target) || (target.type === 'photos' && side === 'after')),
    side,
  };
};

export const itemsOf = (block: BlockDraft, list: ItemsOf): readonly unknown[] => {
  const items = valueAt(block, list);
  return Array.isArray(items) ? items : [];
};
export const roomFor = (list: ItemsOf): number =>
  list === 'buttons'
    ? HOME_LIMITS.buttons
    : list === 'outlets'
      ? HOME_LIMITS.outlets
      : list === 'photos'
        ? HOME_LIMITS.photos
        : HOME_LIMITS.items;

/** What each list's new thing is: everything to be written. */
export const newItem = (list: ItemsOf): unknown =>
  ({
    buttons: NO_LINK,
    cards: { kicker: '', title: '', text: '', link: NO_LINK },
    quotes: { text: '', who: '', role: '' },
    stats: { figure: '', text: '', source: NO_LINK },
    outlets: { name: '', url: '' },
    photos: { image: '', x: 50, y: 50 },
  })[list];

/** What a block says before anyone writes in it. */
export type FirstWords = Record<'events' | 'letter' | 'letterLink' | 'news' | 'press', string>;

/** A new block: one of feeds, with all there are of its kind, shows something from the start. */
export const newBlock = (
  type: Exclude<HomeBlockType, 'hero'>,
  key: string,
  feeds: readonly SiteFeed[],
  words: FirstWords,
): BlockDraft => {
  const those = (isOne: (feed: SiteFeed) => boolean) =>
    feeds
      .filter(isOne)
      .map(({ id }) => id)
      .slice(0, HOME_LIMITS.feeds);
  const fromFeeds = { columns: 3, photo: true, link: NO_LINK };
  switch (type) {
    case 'photos':
      return {
        key,
        type,
        photos: [newItem('photos')] as PhotosBlock['photos'],
        seconds: 7,
      };
    case 'cards':
      return {
        key,
        type,
        title: '',
        columns: 3,
        cards: [newItem('cards')] as CardsBlock<LinkDraft>['cards'],
      };
    case 'news':
      return {
        key,
        type,
        title: words.news,
        feeds: those(({ kind }) => !isCalendar(kind)),
        count: 6,
        look: 'carousel',
        ...fromFeeds,
        feedLinks: true,
        order: 'turns',
        date: true,
        summary: false,
      };
    case 'events':
      return {
        key,
        type,
        title: words.events,
        feeds: those(({ kind }) => isCalendar(kind)),
        count: 3,
        look: 'list',
        ...fromFeeds,
        feedLinks: true,
        empty: '',
      };
    case 'quotes':
      return { key, type, title: '', columns: 1, quotes: [{ text: '', who: '', role: '' }] };
    case 'stats':
      return {
        key,
        type,
        title: '',
        people: true,
        columns: 2,
        stats: [{ figure: '', text: '', source: NO_LINK }],
      };
    case 'press':
      return { key, type, title: words.press, outlets: [{ name: '', url: '' }] };
    case 'letter': {
      const letter = feeds.find(({ kind }) => kind === 'substack');
      return {
        key,
        type,
        title: words.letter,
        text: '',
        link: {
          label: words.letterLink,
          target: 'url',
          url: letter === undefined ? '' : `${letter.url}/subscribe`,
        },
      };
    }
    case 'text':
      return { key, type, title: '', body: '' };
  }
};

/** A block's things moved, one taken out or one more at the end. */
export const withItems = (
  block: BlockDraft,
  list: ItemsOf,
  change: { add: true } | { remove: number } | { move: number; to: number },
): BlockDraft => {
  const items = itemsOf(block, list);
  if ('add' in change) {
    return withValueAt(block, list, [...items, newItem(list)]);
  }
  if ('remove' in change) {
    return withValueAt(
      block,
      list,
      items.filter((_, index) => index !== change.remove),
    );
  }
  const others = items.filter((_, index) => index !== change.move);
  return withValueAt(block, list, [
    ...others.slice(0, change.to),
    items[change.move],
    ...others.slice(change.to),
  ]);
};

/** What there is to know of a link as it is: it leads somewhere, to a page the site doesn't show, or nowhere yet. */
export const linkState = (
  { target, url }: LinkDraft,
  pages: readonly PageOption[],
): 'nowhere' | 'ready' | 'unpublished' => {
  if (target === 'url') {
    return isAddress(url.trim()) ? 'ready' : 'nowhere';
  }
  const page = pages.find(({ id }) => id === target);
  return page === undefined ? 'nowhere' : page.published ? 'ready' : 'unpublished';
};

/** A block as the site's drawing takes it, finished or not: every link that has words, with an address or without. */
export const asShown = (block: BlockDraft, pages: readonly PageOption[]): ShownHomeBlock => {
  const shown = (link: LinkDraft): ShownHomeLink => ({
    label: link.label,
    href:
      linkState(link, pages) === 'nowhere'
        ? null
        : link.target === 'url'
          ? link.url.trim()
          : (pages.find(({ id }) => id === link.target)?.path ?? null),
  });
  const { key: _, ...rest } = block;
  return withEachLink(rest, shown, (link) =>
    link === null || link.label.trim() === '' ? null : shown(link),
  );
};

/** What stops the draft from being saved, by the block it's in: each one's place there, in the order of the page. */
export const problemsIn = (draft: HomeDraft): ReadonlyMap<string, readonly HomeProblem[]> => {
  const found = new Map<string, HomeProblem[]>();
  for (const { at, kind } of homeProblems(documentOf(draft))) {
    const [, index = '', ...rest] = at.split('.');
    const key = draft.blocks[Number(index)]?.key;
    if (key !== undefined) {
      found.set(key, [...(found.get(key) ?? []), { at: rest.join('.'), kind }]);
    }
  }
  return found;
};

/** What a visitor would find: blocks that can't be saved as they are left out, as is what the site doesn't show. */
export const asVisited = (draft: HomeDraft, pages: readonly PageOption[]): ShownHomeBlock[] => {
  const problems = problemsIn(draft);
  const blocks = draft.blocks.flatMap((block) =>
    isFixed(block) || !problems.has(block.key)
      ? [block]
      : // What is over photos that can't be saved yet is seen without them.
        block.type === 'photos'
        ? [{ ...block, hidden: true }]
        : [],
  );
  return resolveHome(documentOf({ blocks }), publishedPaths(pages)).blocks;
};

/** What a block is told by in a list besides its kind: its title, or what it holds. */
export const summaryOf = (block: BlockDraft): string => {
  if (block.type === 'photos') {
    return '';
  }
  if (block.title.trim() !== '') {
    return block.title.trim();
  }
  const words =
    block.type === 'cards'
      ? block.cards.map(({ title }) => title)
      : block.type === 'stats'
        ? block.stats.map(({ figure }) => figure)
        : block.type === 'quotes'
          ? block.quotes.map(({ who }) => who)
          : block.type === 'press'
            ? block.outlets.map(({ name }) => name)
            : [];
  return words.filter((one) => one.trim() !== '').join(', ');
};

/** The feeds as the site gets them: without what is kept off it. */
export const siteFeeds = (feeds: readonly Feed[]): SiteFeed[] =>
  feeds.map(({ id, kind, name, url, items }) => ({
    id,
    kind,
    name,
    url,
    items: items.filter(({ hidden }) => !hidden),
  }));
