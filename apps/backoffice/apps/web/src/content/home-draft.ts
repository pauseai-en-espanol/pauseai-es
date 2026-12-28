import type { SiteFeed } from '@backoffice/domain/feeds';

import { isCalendar } from '@backoffice/domain/feeds';
import {
  type CardsBlock,
  HOME_LIMITS,
  type HomeBlock,
  type HomeBlockType,
  type HomeLink,
  type HomeProblem,
  homeProblems,
  isHomeUrl,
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
export type ItemsOf = 'buttons' | 'cards' | 'outlets' | 'quotes' | 'stats';
/** `target` is a page's id, `url` for another site's address, or nothing yet. */
export interface LinkDraft {
  label: string;
  target: string;
  url: string;
}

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
    const { hidden = false, ...rest } = trimmed(
      withEachLink(block, linkOf, (link) =>
        link === null || link.label.trim() === '' ? null : linkOf(link),
      ),
    ) as { hidden?: boolean } & HomeBlock;
    return (hidden ? { ...rest, hidden } : rest) as HomeBlock;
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

/** The draft with the block at `index` of its order. */
export const moved = (draft: HomeDraft, key: string, index: number): HomeDraft => {
  const block = draft.blocks[placeOf(draft, key)];
  if (block === undefined || isFixed(block)) {
    return draft;
  }
  const others = draft.blocks.filter((one) => one !== block);
  const at = within(index, 1, others.length);
  return { blocks: [...others.slice(0, at), block, ...others.slice(at)] };
};

export const added = (draft: HomeDraft, block: BlockDraft, index: number): HomeDraft => {
  const at = within(index, 1, draft.blocks.length);
  return { blocks: [...draft.blocks.slice(0, at), block, ...draft.blocks.slice(at)] };
};

export const removed = (draft: HomeDraft, key: string): HomeDraft => ({
  blocks: draft.blocks.filter((block) => block.key !== key || isFixed(block)),
});

/** Where a block being dragged over another would go, by which half of it the pointer is on: its index, and that side. */
export const dropOn = (
  draft: HomeDraft,
  key: string,
  over: string,
  ratio: number,
): { index: number; side: 'after' | 'before' } | undefined => {
  const from = placeOf(draft, key);
  const to = placeOf(draft, over);
  if (from === -1 || to === -1 || from === to) {
    return undefined;
  }
  const side = ratio < 0.5 ? 'before' : 'after';
  const gap = side === 'before' ? to : to + 1;
  return gap === 0 ? undefined : { index: gap > from ? gap - 1 : gap, side };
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
      : HOME_LIMITS.items;

/** What each list's new thing is: everything to be written. */
export const newItem = (list: ItemsOf): unknown =>
  ({
    buttons: NO_LINK,
    cards: { kicker: '', title: '', text: '', link: NO_LINK },
    quotes: { text: '', who: '', role: '' },
    stats: { figure: '', text: '', source: NO_LINK },
    outlets: { name: '', url: '' },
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
    return isHomeUrl(url.trim()) ? 'ready' : 'nowhere';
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
  const blocks = draft.blocks.filter((block) => isFixed(block) || !problems.has(block.key));
  return resolveHome(documentOf({ blocks }), publishedPaths(pages)).blocks;
};

/** What a block is told by in a list besides its kind: its title, or what it holds. */
export const summaryOf = (block: BlockDraft): string => {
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
