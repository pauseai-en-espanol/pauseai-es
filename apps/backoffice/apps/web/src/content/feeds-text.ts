import type { Translator } from '@backoffice/i18n/messages';

import { onboardingErrors } from '@/onboarding/text';

import { feedKinds } from './home-text';

/** Every word of Fuentes' client components, built once by the server page (as contentText is). */
export const feedsText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const n = <K extends string>(key: K) => `content.feeds.${key}` as const;
  return {
    kind: feedKinds(t),
    add: t(n('add')),
    addHint: t(n('addHint')),
    address: t(n('address')),
    addressHint: t(n('addressHint')),
    find: t(n('find')),
    finding: t(n('finding')),
    found: t(n('found')),
    addChosen: t(n('addChosen')),
    cancel: t(n('cancel')),
    chooseOne: t(n('chooseOne')),
    added: t(n('added')),
    nothing: t(n('nothing')),
    state: {
      ok: raw(n('state.ok')),
      unread: t(n('state.unread')),
      failing: raw(n('state.failing')),
      neverRead: t(n('state.neverRead')),
    },
    keeps: t(n('keeps')),
    count: {
      news: raw(n('count.news')),
      newsOne: raw(n('count.newsOne')),
      events: raw(n('count.events')),
      eventsOne: t(n('count.eventsOne')),
      none: t(n('count.none')),
      noEvents: t(n('count.noEvents')),
    },
    hiddenCount: raw(n('hiddenCount')),
    hiddenOne: t(n('hiddenOne')),
    used: raw(n('used')),
    unused: t(n('unused')),
    open: t(n('open')),
    look: t(n('look')),
    close: t(n('close')),
    openNamed: raw(n('openNamed')),
    lookNamed: raw(n('lookNamed')),
    closeNamed: raw(n('closeNamed')),
    nameLabel: t(n('nameLabel')),
    nameHint: t(n('nameHint')),
    rename: t(n('rename')),
    renamed: t(n('renamed')),
    items: t(n('items')),
    isHidden: t(n('isHidden')),
    isOver: t(n('isOver')),
    hide: t(n('hide')),
    show: t(n('show')),
    hideNamed: raw(n('hideNamed')),
    showNamed: raw(n('showNamed')),
    hid: t(n('hid')),
    showed: t(n('showed')),
    readNow: t(n('readNow')),
    read: t(n('read')),
    remove: t(n('remove')),
    removeUsed: raw(n('removeUsed')),
    removeUnused: t(n('removeUnused')),
    removeYes: t(n('removeYes')),
    removeNo: t(n('removeNo')),
    removed: t(n('removed')),
    problem: {
      address: t(n('problem.address')),
      unreachable: t(n('problem.unreachable')),
      notThere: t(n('problem.notThere')),
      tooBig: t(n('problem.tooBig')),
      notAFeed: t(n('problem.notAFeed')),
      empty: t(n('problem.empty')),
    } as Readonly<Record<string, string>>,
    errors: { ...onboardingErrors(t), feedThere: t(n('there')) } as Readonly<
      Record<string, string>
    >,
  };
};

export type FeedsText = ReturnType<typeof feedsText>;
