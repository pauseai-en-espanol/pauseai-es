import type { PageCover } from '@backoffice/domain/images';

import { foldName } from '@backoffice/domain/identities';
import {
  MENU_ROOM,
  type MenuEntry,
  type MenuGroup,
  menuWidth,
  NAVIGATION_LIMITS,
  type NavigationGroup,
  type NavigationIcon,
  type NavigationLink,
  type NavigationProblem,
  navigationProblems,
  resolveNavigation,
  type SiteNavigation,
} from '@backoffice/domain/navigation';

import type { ContentKind } from './types';

/** A group of the menu's or, never highlighted, a column of the footer's. */
export interface GroupDraft {
  kind: 'group';
  key: string;
  label: string;
  highlighted: boolean;
  links: LinkDraft[];
}
export interface IconDraft {
  kind: 'icon';
  key: string;
  label: string;
  icon: string;
  url: string;
}
export type ItemDraft = LinkDraft | GroupDraft | IconDraft;
/**
 * The menu, the footer and its icons while they are edited (content spec §3b): the document with a key for each thing,
 * which stays with it wherever it goes, and every field as it is typed. A link's `target` is a page's id, `url` for
 * another site's address, or nothing yet. Its `text` stays with it wherever it goes, and is saved only where it's shown:
 * in a group of the menu's.
 */
export interface LinkDraft {
  kind: 'link';
  key: string;
  label: string;
  target: string;
  url: string;
  highlighted: boolean;
  text: string;
}
export interface NavigationDraft {
  menu: (LinkDraft | GroupDraft)[];
  columns: GroupDraft[];
  icons: IconDraft[];
}

/** What an icon is until another is chosen: the page brings its drawing. */
export const NEW_ICON = 'solid/link';

const SCHEME = /^(?:mailto|tel):/u;
const EMAIL = /^[^\s@:/]+@[^\s@:/]+$/u;
const TELEPHONE = /^\+?[\d\s().-]{3,}$/u;

/** An icon's address as someone writes it, and as it's saved: an email address and a telephone, without their scheme. */
const written = (url: string): string => url.replace(SCHEME, '');
const addressOf = (text: string): string => {
  const url = text.trim();
  return EMAIL.test(url)
    ? `mailto:${url}`
    : TELEPHONE.test(url)
      ? `tel:${url.replaceAll(/[^\d+]/gu, '')}`
      : url;
};

const linkDraft = (
  { label, page, url, highlighted = false, text = '' }: MenuGroup['links'][number],
  key: string,
): LinkDraft => ({
  kind: 'link',
  key,
  label,
  target: page ?? 'url',
  url: url ?? '',
  highlighted,
  text,
});
const groupDraft = ({ label, links, highlighted = false }: MenuGroup, key: string): GroupDraft => ({
  kind: 'group',
  key,
  label,
  highlighted,
  links: links.map((link, index) => linkDraft(link, `${key}-${index}`)),
});

/** A document as the editor holds it. Its keys come from each thing's place, the same on the server and the browser. */
export const draftOf = ({ menu, footer, icons }: SiteNavigation): NavigationDraft => ({
  menu: menu.map((entry, index) =>
    'links' in entry ? groupDraft(entry, `menu-${index}`) : linkDraft(entry, `menu-${index}`),
  ),
  columns: footer.columns.map((column, index) => groupDraft(column, `columna-${index}`)),
  icons: icons.map(({ icon, label, url }, index) => ({
    kind: 'icon',
    key: `icono-${index}`,
    label,
    icon,
    url: written(url),
  })),
});

const highlight = ({ highlighted }: { highlighted: boolean }) =>
  highlighted ? { highlighted: true } : {};
const linkOf = ({ label, target, url, highlighted }: LinkDraft): NavigationLink => ({
  label: label.trim(),
  ...(target === '' ? {} : target === 'url' ? { url: url.trim() } : { page: target }),
  ...highlight({ highlighted }),
});
const groupOf = ({ label, links }: GroupDraft): NavigationGroup => ({
  label: label.trim(),
  links: links.map(linkOf),
});
const menuGroupOf = (group: GroupDraft): MenuGroup => ({
  label: group.label.trim(),
  links: group.links.map((link) => {
    const text = link.text.trim();
    return { ...linkOf(link), ...(text === '' ? {} : { text }) };
  }),
  ...highlight(group),
});

/** What the editor holds as the document to save, each thing in its place: a problem's `at` names the draft's too. */
export const documentOf = ({ menu, columns, icons }: NavigationDraft): SiteNavigation => ({
  menu: menu.map((entry): MenuEntry =>
    entry.kind === 'group' ? menuGroupOf(entry) : linkOf(entry),
  ),
  footer: { columns: columns.map(groupOf) },
  icons: icons.map(({ icon, label, url }): NavigationIcon => ({
    icon,
    label: label.trim(),
    url: addressOf(url),
  })),
});

/** A list of the draft's: the menu, the footer's columns, its icons, or a group's links, by the group's key. */
export type List = 'menu' | 'columns' | 'icons' | (string & {});

/** A thing and where it is: `at` as the document's problems and the site's drawing name it (`menu.2.links.0`). */
export interface Place {
  item: ItemDraft;
  list: List;
  index: number;
  count: number;
  at: string;
}

const linksOf = ({ key, links }: GroupDraft, at: string): Place[] =>
  links.map((item, index) => ({
    item,
    list: key,
    index,
    count: links.length,
    at: `${at}.links.${index}`,
  }));

/** Everything in the draft, a group before its links. */
export const placesIn = ({ menu, columns, icons }: NavigationDraft): Place[] => {
  const top = (list: List, prefix: string, items: readonly ItemDraft[]) =>
    items.flatMap((item, index): Place[] => {
      const at = `${prefix}.${index}`;
      const place = { item, list, index, count: items.length, at };
      return item.kind === 'group' ? [place, ...linksOf(item, at)] : [place];
    });
  return [
    ...top('menu', 'menu', menu),
    ...top('columns', 'footer.columns', columns),
    ...top('icons', 'icons', icons),
  ];
};

export const placeOf = (draft: NavigationDraft, key: string): Place | undefined =>
  placesIn(draft).find(({ item }) => item.key === key);

/** The lists that aren't a group's. */
const isOwnList = (list: List): list is 'menu' | 'columns' | 'icons' =>
  list === 'menu' || list === 'columns' || list === 'icons';

const itemsOf = (draft: NavigationDraft, list: List): readonly ItemDraft[] => {
  if (isOwnList(list)) {
    return draft[list];
  }
  const group = placeOf(draft, list)?.item;
  return group?.kind === 'group' ? group.links : [];
};

/** The draft with other things in a list. Only `fits` lets a thing into one, so each list keeps its own kind. */
const withItems = (
  draft: NavigationDraft,
  list: List,
  items: readonly ItemDraft[],
): NavigationDraft => {
  if (isOwnList(list)) {
    return { ...draft, [list]: items };
  }
  const inGroup = <T extends ItemDraft>(item: T): T =>
    item.key === list ? { ...item, links: items } : item;
  return { ...draft, menu: draft.menu.map(inGroup), columns: draft.columns.map(inGroup) };
};

const LIMIT: Record<string, number> = {
  menu: NAVIGATION_LIMITS.entries,
  columns: NAVIGATION_LIMITS.columns,
  icons: NAVIGATION_LIMITS.icons,
};
/** Whether a list has room for one more. */
export const hasRoom = (draft: NavigationDraft, list: List): boolean =>
  itemsOf(draft, list).length < (LIMIT[list] ?? NAVIGATION_LIMITS.links);

/**
 * Whether a thing may go to a list: a link to the menu, to a group or to a column; a group, a column and an icon only
 * within their own list. And only if there's room.
 */
export const fits = (draft: NavigationDraft, key: string, list: List): boolean => {
  const from = placeOf(draft, key);
  if (from === undefined || from.list === list) {
    return from !== undefined;
  }
  return (
    from.item.kind === 'link' && list !== 'columns' && list !== 'icons' && hasRoom(draft, list)
  );
};

export const changed = (
  draft: NavigationDraft,
  key: string,
  part: Partial<LinkDraft> | Partial<GroupDraft> | Partial<IconDraft>,
): NavigationDraft => {
  const place = placeOf(draft, key);
  return place === undefined
    ? draft
    : withItems(
        draft,
        place.list,
        itemsOf(draft, place.list).map((item) =>
          item.key === key ? ({ ...item, ...part } as ItemDraft) : item,
        ),
      );
};

export const added = (draft: NavigationDraft, list: List, item: ItemDraft): NavigationDraft =>
  withItems(draft, list, [...itemsOf(draft, list), item]);

export const removed = (draft: NavigationDraft, key: string): NavigationDraft => {
  const place = placeOf(draft, key);
  return place === undefined
    ? draft
    : withItems(
        draft,
        place.list,
        itemsOf(draft, place.list).filter((item) => item.key !== key),
      );
};

/** The draft with a thing before the one at `index` of a list, or last; as it was if it can't go there. */
export const moved = (
  draft: NavigationDraft,
  key: string,
  list: List,
  index: number,
): NavigationDraft => {
  const from = placeOf(draft, key);
  if (from === undefined || !fits(draft, key, list)) {
    return draft;
  }
  const without = removed(draft, key);
  const items = [...itemsOf(without, list)];
  items.splice(from.list === list && from.index < index ? index - 1 : index, 0, from.item);
  return withItems(without, list, items);
};

/** Where a thing being dragged would go, and what shows it: a line before or after a thing, or the group it enters. */
export interface Drop {
  list: List;
  index: number;
  mark: { on: string; side: 'before' | 'after' | 'inside' };
}

/** How near a group's edge a link goes beside it in the menu; anywhere else, into it. */
const EDGE = 0.25;

/**
 * What dropping `key` on something means: on a list's «+» (`add`), last in it; on a group, a link goes into it, or
 * beside it near its edges; on anything else, before or after it, by which half. `ratio` is how far along the thing the
 * pointer is, from 0 to 1. Undefined where it can't go.
 */
export const dropOn = (
  draft: NavigationDraft,
  key: string,
  on: { item: string } | { add: List },
  ratio: number,
): Drop | undefined => {
  const dragged = placeOf(draft, key);
  if (dragged === undefined) {
    return undefined;
  }
  if ('add' in on) {
    return fits(draft, key, on.add)
      ? {
          list: on.add,
          index: itemsOf(draft, on.add).length,
          mark: { on: `+${on.add}`, side: 'before' },
        }
      : undefined;
  }
  const over = placeOf(draft, on.item);
  if (over === undefined || over.item.key === key) {
    return undefined;
  }
  const beside = fits(draft, key, over.list);
  if (dragged.item.kind === 'link' && over.item.kind === 'group') {
    const isEdge = beside && (ratio < EDGE || ratio > 1 - EDGE);
    if (!isEdge) {
      return fits(draft, key, over.item.key)
        ? {
            list: over.item.key,
            index: over.item.links.length,
            mark: { on: over.item.key, side: 'inside' },
          }
        : undefined;
    }
  }
  const isBefore = ratio < 0.5;
  return beside
    ? {
        list: over.list,
        index: over.index + (isBefore ? 0 : 1),
        mark: { on: over.item.key, side: isBefore ? 'before' : 'after' },
      }
    : undefined;
};

/** What stops the draft from being saved, by the key of the thing it is about. */
export const problemsIn = (
  draft: NavigationDraft,
): ReadonlyMap<string, readonly NavigationProblem['kind'][]> => {
  const problems = navigationProblems(documentOf(draft));
  return new Map(
    placesIn(draft).flatMap(({ item, at }) => {
      const kinds = problems.filter((problem) => problem.at === at).map(({ kind }) => kind);
      return kinds.length === 0 ? [] : [[item.key, kinds] as const];
    }),
  );
};

/** A page a link may lead to, as the editor offers it. */
export interface PageOption {
  id: string;
  title: string;
  path: string;
  published: boolean;
}

/** Whether a page is one of those looked for: it has every word typed, in its title or its address, accents or not. */
export const pageMatches = ({ title, path }: PageOption, query: string): boolean => {
  const said = foldName(`${title} ${path}`);
  return foldName(query)
    .split(' ')
    .every((word) => said.includes(word));
};

/** The same with its description, which its card has in its section's page. */
export interface PageCard extends PageOption {
  kind: ContentKind;
  description: string | null;
  cover: PageCover | null;
}

/** The pages the site shows, as `resolveNavigation` takes them. */
export const publishedPaths = (pages: readonly PageOption[]): Record<string, string> =>
  Object.fromEntries(pages.filter((page) => page.published).map(({ id, path }) => [id, path]));

/**
 * The things the site won't show as they are: a link to a page that isn't published, and a group with nothing but
 * those (`resolveNavigation`'s rule).
 */
export const hiddenIn = (
  draft: NavigationDraft,
  pages: readonly PageOption[],
): ReadonlySet<string> => {
  const isHidden = (item: ItemDraft): boolean =>
    item.kind === 'link'
      ? pages.some((page) => page.id === item.target && !page.published)
      : item.kind === 'group' && item.links.length > 0 && item.links.every(isHidden);
  return new Set(placesIn(draft).flatMap(({ item }) => (isHidden(item) ? [item.key] : [])));
};

/** Everything a document's links and icons lead to on the site, in order: what each is called, and its address. */
export const navigationTargets = (
  document: SiteNavigation,
  pages: readonly PageOption[],
): { label: string; href: string }[] => {
  const { menu, footer, icons } = resolveNavigation(document, publishedPaths(pages));
  return [
    ...[...menu, ...footer.columns].flatMap((entry) => ('links' in entry ? entry.links : [entry])),
    ...icons.map(({ label, url }) => ({ label, href: written(url) })),
  ].map(({ label, href }) => ({ label, href }));
};

export interface NavigationWarning {
  kind: 'long' | 'legal' | 'privacy';
  /** The page the footer lacks a link to, if the site has it. */
  page?: PageOption | undefined;
}

/**
 * What to look at before publishing, none of it a reason to refuse: a menu too long for one line on a laptop; and a
 * footer without the legal notice or the privacy policy, which the site must have (LSSI, article 10; GDPR, article
 * 13), told by the page's address.
 */
export const navigationWarnings = (
  document: SiteNavigation,
  pages: readonly PageOption[],
): NavigationWarning[] => {
  const inFooter = new Set(
    document.footer.columns.flatMap((column) => column.links.map(({ page }) => page)),
  );
  const lacking = (kind: 'legal' | 'privacy', path: RegExp): NavigationWarning[] => {
    const those = pages.filter((page) => path.test(page.path));
    return those.some((page) => inFooter.has(page.id)) ? [] : [{ kind, page: those[0] }];
  };
  return [
    ...(menuWidth(document.menu) > MENU_ROOM.laptop ? [{ kind: 'long' as const }] : []),
    ...lacking('legal', /legal/u),
    ...lacking('privacy', /priva/u),
  ];
};
