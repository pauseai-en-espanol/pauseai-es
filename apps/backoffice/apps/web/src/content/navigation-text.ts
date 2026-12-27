import type { Translator } from '@backoffice/i18n/messages';

import {
  CHANNELS,
  type NavigationProblem,
  type SiteNavigation,
} from '@backoffice/domain/navigation';

import { fill } from '@/fill';
import { onboardingErrors } from '@/onboarding/text';

import type { NavigationWarning } from './navigation-draft';

/** Every word of Menú y pie's client components, built once by the server page (as contentText is). */
export const navigationText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const n = <K extends string>(key: K) => `content.navigation.${key}` as const;
  return {
    menu: t(n('menu')),
    menuHint: t(n('menuHint')),
    footer: t(n('footer')),
    channels: t(n('channels')),
    channelsHint: t(n('channelsHint')),
    label: t(n('label')),
    target: t(n('target')),
    choose: t(n('choose')),
    otherSite: t(n('otherSite')),
    url: t(n('url')),
    option: raw(n('option')),
    optionHidden: raw(n('optionHidden')),
    highlighted: t(n('highlighted')),
    highlightedNone: t(n('highlightedNone')),
    highlightedHint: t(n('highlightedHint')),
    group: t(n('group')),
    column: t(n('column')),
    channel: t(n('channel')),
    button: t(n('button')),
    unnamed: t(n('unnamed')),
    addLink: t(n('addLink')),
    addGroup: t(n('addGroup')),
    addColumn: t(n('addColumn')),
    addChannel: t(n('addChannel')),
    addButton: t(n('addButton')),
    addLinkTo: raw(n('addLinkTo')),
    up: t(n('up')),
    down: t(n('down')),
    remove: t(n('remove')),
    upLabel: raw(n('upLabel')),
    downLabel: raw(n('downLabel')),
    removeLabel: raw(n('removeLabel')),
    movedTo: raw(n('movedTo')),
    removed: raw(n('removed')),
    save: t(n('save')),
    saved: t(n('saved')),
    unsaved: t(n('unsaved')),
    problems: t(n('problems')),
    problem: {
      label: raw(n('problem.label')),
      target: raw(n('problem.target')),
      empty: raw(n('problem.empty')),
      tooMany: raw(n('problem.tooMany')),
      repeated: raw(n('problem.repeated')),
      shape: raw(n('problem.shape')),
      highlighted: raw(n('problem.highlighted')),
    } satisfies Record<NavigationProblem['kind'], string>,
    place: {
      menu: t(n('place.menu')),
      entry: raw(n('place.entry')),
      footer: t(n('place.footer')),
      button: t(n('place.button')),
      column: raw(n('place.column')),
      channel: raw(n('place.channel')),
      link: raw(n('place.link')),
    },
    warnings: t(n('warnings')),
    warning: {
      unpublished: raw(n('warning.unpublished')),
      long: t(n('warning.long')),
      legal: t(n('warning.legal')),
      privacy: t(n('warning.privacy')),
    } satisfies Record<NavigationWarning['kind'], string>,
    preview: t(n('preview')),
    previewHint: t(n('previewHint')),
    previewMenu: t(n('previewMenu')),
    previewFooter: t(n('previewFooter')),
    previewEmpty: t(n('previewEmpty')),
    isButton: t(n('isButton')),
    published: t(n('published')),
    channelNames: Object.fromEntries(
      CHANNELS.map((channel) => [channel, t(`content.channels.${channel}`)]),
    ),
    errors: {
      ...onboardingErrors(t),
      noPage: t(n('stale')),
      invalidNavigation: t('errors.invalid'),
    },
  };
};

export type NavigationText = ReturnType<typeof navigationText>;

/** Where a problem is, in words: "Menú, puesto 3, enlace 1", or the group's own name once it has one. */
const placeOf = (
  at: string,
  { menu, footer }: SiteNavigation,
  words: NavigationText['place'],
): string => {
  const [list, second, third, fourth, fifth] = at.split('.');
  const named = (label: string | undefined, else_: string) =>
    label === undefined || label === '' ? else_ : `«${label}»`;
  const nth = (template: string, index: string | undefined) =>
    fill(template, { n: String(Number(index) + 1) });
  const linkIn = (group: string, index: string | undefined) =>
    index === undefined ? group : fill(words.link, { group, n: String(Number(index) + 1) });
  if (list === 'menu' && second !== undefined) {
    const entry = nth(words.entry, second);
    return linkIn(fourth === undefined ? entry : named(menu[Number(second)]?.label, entry), fourth);
  }
  if (list === 'channels' && second !== undefined) {
    return nth(words.channel, second);
  }
  if (list === 'footer' && second === 'button') {
    return words.button;
  }
  if (list === 'footer' && third !== undefined) {
    const column = nth(words.column, third);
    return linkIn(
      fifth === undefined ? column : named(footer.columns[Number(third)]?.label, column),
      fifth,
    );
  }
  return list === 'menu' ? words.menu : words.footer;
};

export const navigationProblemText = (
  problem: NavigationProblem,
  document: SiteNavigation,
  text: NavigationText,
): string => fill(text.problem[problem.kind], { place: placeOf(problem.at, document, text.place) });

export const navigationWarningText = (warning: NavigationWarning, text: NavigationText): string =>
  warning.kind === 'unpublished'
    ? fill(text.warning.unpublished, { label: warning.label, path: warning.path })
    : text.warning[warning.kind];
