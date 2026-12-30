import type { NavigationProblem } from '@backoffice/domain/navigation';
import type { Translator } from '@backoffice/i18n/messages';

import { onboardingErrors } from '@/onboarding/text';

import type { ItemDraft, NavigationWarning, Place } from './navigation-draft';

import { linkTargetText } from './link-target-text';

/** Every word of Menú y pie's client components, built once by the server page (as contentText is). */
export const navigationText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const n = <K extends string>(key: K) => `content.navigation.${key}` as const;
  return {
    size: t(n('size')),
    computer: t(n('computer')),
    phone: t(n('phone')),
    visitor: t(n('visitor')),
    undo: t(n('undo')),
    undone: t(n('undone')),
    save: t(n('save')),
    saved: t(n('saved')),
    unsaved: t(n('state.unsaved')),
    leave: t('content.editor.leave'),
    published: t(n('published')),
    incomplete: t(n('incomplete')),
    site: {
      canvas: t(n('site.canvas')),
      page: t(n('site.page')),
      home: t(n('site.home')),
      menu: t(n('site.menu')),
      open: t(n('site.open')),
      icons: t(n('site.icons')),
    },
    kind: {
      link: t(n('kind.link')),
      group: t(n('kind.group')),
      column: t(n('kind.column')),
      icon: t(n('kind.icon')),
    },
    panelOf: raw(n('panelOf')),
    unnamed: t(n('unnamed')),
    tag: { incomplete: t(n('tag.incomplete')), hidden: t(n('tag.hidden')) },
    add: {
      menu: t(n('add.menu')),
      link: t(n('add.link')),
      linkHint: t(n('add.linkHint')),
      group: t(n('add.group')),
      groupHint: t(n('add.groupHint')),
      linkTo: raw(n('add.linkTo')),
      column: t(n('add.column')),
      icon: t(n('add.icon')),
      shortMenu: t(n('add.shortMenu')),
      shortLink: t(n('add.shortLink')),
      shortColumn: t(n('add.shortColumn')),
    },
    close: t(n('close')),
    label: t(n('label')),
    labelIconHint: t(n('labelIconHint')),
    linkTarget: linkTargetText(t),
    urlIconHint: t(n('urlIconHint')),
    text: t(n('text')),
    textHint: t(n('textHint')),
    highlighted: t(n('highlighted')),
    highlightedHint: t(n('highlightedHint')),
    within: t(n('within')),
    withinMenu: t(n('withinMenu')),
    withinGroup: raw(n('withinGroup')),
    withinColumn: raw(n('withinColumn')),
    move: t(n('move')),
    before: t(n('before')),
    after: t(n('after')),
    remove: t(n('remove')),
    movedTo: raw(n('movedTo')),
    movedInto: raw(n('movedInto')),
    removed: raw(n('removed')),
    added: raw(n('added')),
    hidden: { link: t(n('hidden.link')), group: t(n('hidden.group')) },
    problem: {
      label: t(n('problem.label')),
      target: t(n('problem.target')),
      empty: t(n('problem.empty')),
      tooMany: t(n('problem.tooMany')),
      shape: t(n('problem.shape')),
    } satisfies Record<NavigationProblem['kind'], string>,
    problemTargetIcon: t(n('problem.targetIcon')),
    warning: {
      long: t(n('warning.long')),
      legal: t(n('warning.legal')),
      privacy: t(n('warning.privacy')),
    } satisfies Record<NavigationWarning['kind'], string>,
    warningAdd: raw(n('warning.add')),
    warningColumn: t(n('warning.column')),
    icons: {
      search: t(n('icons.search')),
      searchHint: t(n('icons.searchHint')),
      style: t(n('icons.style')),
      all: t(n('icons.all')),
      brands: t(n('icons.brands')),
      solid: t(n('icons.solid')),
      regular: t(n('icons.regular')),
      outline: raw(n('icons.outline')),
      square: raw(n('icons.square')),
      choose: t(n('icons.choose')),
      count: raw(n('icons.count')),
      none: t(n('icons.none')),
      loading: t(n('icons.loading')),
      failed: t(n('icons.failed')),
      retry: t(n('icons.retry')),
    },
    empty: t(n('empty')),
    errors: {
      ...onboardingErrors(t),
      noPage: t(n('stale')),
      invalidNavigation: t('errors.invalid'),
    },
  };
};

export type NavigationText = ReturnType<typeof navigationText>;

/** What a thing is, by its place: a group of the menu's and a column of the footer's are the same thing within. */
export const kindOf = ({ item, list }: Place): keyof NavigationText['kind'] =>
  item.kind === 'group' && list === 'columns' ? 'column' : item.kind;

/** Whether it's one of a menu's group's links: the ones that may say what is there. */
export const isInMenuGroup = ({ at }: Pick<Place, 'at'>): boolean =>
  /^menu\.\d+\.links\./u.test(at);

/** What an item is called, where it has to be called something. */
export const nameOf = (item: ItemDraft, text: Pick<NavigationText, 'unnamed'>): string =>
  item.label.trim() || text.unnamed;

/** What an item lacks, a line for each thing. */
export const problemTexts = (
  item: ItemDraft,
  kinds: readonly NavigationProblem['kind'][],
  text: Pick<NavigationText, 'problem' | 'problemTargetIcon'>,
): string[] =>
  kinds.map((kind) =>
    kind === 'target' && item.kind === 'icon' ? text.problemTargetIcon : text.problem[kind],
  );
