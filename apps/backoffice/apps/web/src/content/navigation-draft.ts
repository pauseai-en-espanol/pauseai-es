import type {
  Channel,
  MenuEntry,
  NavigationGroup,
  NavigationLink,
  SiteNavigation,
} from '@backoffice/domain/navigation';

export interface ChannelDraft {
  key: string;
  channel: Channel;
  url: string;
}
export type EntryDraft = (LinkDraft & { kind: 'link' }) | (GroupDraft & { kind: 'group' });
export interface GroupDraft {
  key: string;
  label: string;
  links: LinkDraft[];
}
/**
 * The menu, footer and channels while they are edited (content spec §3b): the document with a key for each thing in a
 * list, which stays with it as it moves, and every field as it is typed. A link's `target` is a page's id, `url` for
 * another site's address, or nothing yet.
 */
export interface LinkDraft {
  key: string;
  label: string;
  target: string;
  url: string;
}
export interface NavigationDraft {
  menu: EntryDraft[];
  /** The key of the entry shown as the orange button; empty when none is. */
  highlighted: string;
  button: LinkDraft | null;
  columns: GroupDraft[];
  channels: ChannelDraft[];
}

const MAILTO = 'mailto:';

const linkDraft = ({ label, page, url }: NavigationLink, key: string): LinkDraft => ({
  key,
  label,
  target: page ?? 'url',
  url: url ?? '',
});
const groupDraft = ({ label, links }: NavigationGroup, key: string): GroupDraft => ({
  key,
  label,
  links: links.map((link, index) => linkDraft(link, `${key}-${index}`)),
});

/** A document as the editor holds it. Its keys come from each thing's place, the same on the server and the browser. */
export const draftOf = ({ menu, footer, channels }: SiteNavigation): NavigationDraft => {
  const highlighted = menu.findIndex((entry) => entry.highlighted === true);
  return {
    menu: menu.map((entry, index) =>
      'links' in entry
        ? { kind: 'group', ...groupDraft(entry, `menu-${index}`) }
        : { kind: 'link', ...linkDraft(entry, `menu-${index}`) },
    ),
    highlighted: highlighted === -1 ? '' : `menu-${highlighted}`,
    button: footer.button === null ? null : linkDraft(footer.button, 'boton'),
    columns: footer.columns.map((column, index) => groupDraft(column, `columna-${index}`)),
    channels: channels.map(({ channel, url }, index) => ({
      key: `canal-${index}`,
      channel,
      url: channel === 'email' && url.startsWith(MAILTO) ? url.slice(MAILTO.length) : url,
    })),
  };
};

const linkOf = ({ label, target, url }: LinkDraft): NavigationLink => ({
  label: label.trim(),
  ...(target === '' ? {} : target === 'url' ? { url: url.trim() } : { page: target }),
});
const groupOf = ({ label, links }: GroupDraft): NavigationGroup => ({
  label: label.trim(),
  links: links.map(linkOf),
});

/** What the editor holds as the document to save, each thing in its place: a problem's `at` names the draft's too. */
export const documentOf = (draft: NavigationDraft): SiteNavigation => ({
  menu: draft.menu.map((entry): MenuEntry => ({
    ...(entry.kind === 'group' ? groupOf(entry) : linkOf(entry)),
    ...(entry.key === draft.highlighted ? { highlighted: true } : {}),
  })),
  footer: {
    button: draft.button === null ? null : linkOf(draft.button),
    columns: draft.columns.map(groupOf),
  },
  channels: draft.channels.map(({ channel, url }) => ({
    channel,
    url: channel === 'email' ? `${MAILTO}${url.trim()}` : url.trim(),
  })),
});

/** `list` with the thing at `index` one place up (-1) or down (1); as it was at either end. */
export const moved = <T>(list: readonly T[], index: number, by: -1 | 1): T[] => {
  const next = [...list];
  const [one] = next.splice(index, 1);
  const to = index + by;
  if (one === undefined || to < 0 || to > next.length) {
    return [...list];
  }
  next.splice(to, 0, one);
  return next;
};

/** A page a link may lead to, as the editor offers it. */
export interface PageOption {
  id: string;
  title: string;
  path: string;
  published: boolean;
}

export type NavigationWarning =
  { kind: 'unpublished'; label: string; path: string } | { kind: 'long' | 'legal' | 'privacy' };

/**
 * About how wide a menu is, in the site's own letters: each name's characters at 7.6px on average, with 24px around it
 * and 4px between two (apps/site Header.tsx, whose links are 0.9rem and bold). What is left beside the logo on a
 * laptop's 1024px is 690px.
 */
const LETTER = 7.6;
const AROUND = 28;
const ROOM = 690;

const linksOf = ({ menu, footer }: SiteNavigation): NavigationLink[] => [
  ...menu.flatMap((entry) => ('links' in entry ? entry.links : [entry])),
  ...(footer.button === null ? [] : [footer.button]),
  ...footer.columns.flatMap((column) => column.links),
];

/**
 * What to look at before publishing, none of it a reason to refuse: links the site won't show, as their page isn't
 * published; a menu too long for one line on a laptop; and a footer without the legal notice or the privacy policy,
 * which the site must have (LSSI, article 10; GDPR, article 13), told by the page's address.
 */
export const navigationWarnings = (
  document: SiteNavigation,
  pages: readonly PageOption[],
): NavigationWarning[] => {
  const byId = new Map(pages.map((page) => [page.id, page]));
  const pageOf = ({ page }: NavigationLink) => (page === undefined ? undefined : byId.get(page));
  const warnings: NavigationWarning[] = linksOf(document).flatMap((link) => {
    const page = pageOf(link);
    return page && !page.published
      ? [{ kind: 'unpublished', label: link.label, path: page.path }]
      : [];
  });
  const width = document.menu.reduce((sum, { label }) => sum + label.length * LETTER + AROUND, 0);
  if (width > ROOM) {
    warnings.push({ kind: 'long' });
  }
  const inFooter = document.footer.columns
    .flatMap((column) => column.links)
    .map((link) => pageOf(link)?.path ?? '');
  if (!inFooter.some((path) => /legal/u.test(path))) {
    warnings.push({ kind: 'legal' });
  }
  if (!inFooter.some((path) => /priva/u.test(path))) {
    warnings.push({ kind: 'privacy' });
  }
  return warnings;
};
