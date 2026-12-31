import type { NewsOrder } from '@backoffice/domain/feeds';
import type { HomeBlockType, HomeLook } from '@backoffice/domain/home';
import type { Translator } from '@backoffice/i18n/messages';

/** The words of what changes in the menu and in the home page (document-changes.ts), and of their list. */
export const documentChangesText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const h = <K extends string>(key: K) => `content.home.${key}` as const;
  const c = <K extends string>(key: K) => `content.documentChanges.${key}` as const;
  return {
    title: t(c('title')),
    intro: t(c('intro')),
    none: t(c('none')),
    unsaid: t(c('unsaid')),
    see: t(c('see')),
    bySaver: raw(c('bySaver')),
    moved: t(c('moved')),
    removed: t('content.changes.removed'),
    added: t('content.changes.added'),
    yes: t(c('yes')),
    nowhere: t(c('nowhere')),
    pageGone: t(c('pageGone')),
    feedGone: t(c('feedGone')),
    unpublished: t(c('unpublished')),
    undescribed: t(c('undescribed')),
    highlighted: t(c('highlighted')),
    menu: t('content.navigation.withinMenu'),
    group: t(c('group')),
    inGroup: raw('content.navigation.withinGroup'),
    inColumn: raw('content.navigation.withinColumn'),
    icons: t('content.navigation.site.icons'),
    hidden: t(c('hidden')),
    onPhotos: t(h('overPhotos')),
    type: {
      hero: t(h('type.hero')),
      photos: t(h('type.photos')),
      cards: t(h('type.cards')),
      news: t(h('type.news')),
      events: t(h('type.events')),
      quotes: t(h('type.quotes')),
      stats: t(h('type.stats')),
      press: t(h('type.press')),
      letter: t(h('type.letter')),
      text: t(h('type.text')),
    } satisfies Record<HomeBlockType, string>,
    lookIs: {
      carousel: t(h('field.lookIs.carousel')),
      grid: t(h('field.lookIs.grid')),
      list: t(h('field.lookIs.list')),
    } satisfies Record<HomeLook, string>,
    orderIs: {
      turns: t(h('field.orderIs.turns')),
      latest: t(h('field.orderIs.latest')),
    } satisfies Record<NewsOrder, string>,
    field: {
      kicker: t(h('field.kicker')),
      text: t(h('field.text')),
      button: t(c('button')),
      highlighted: t(h('field.highlighted')),
      link: t('content.navigation.kind.link'),
      card: t(c('card')),
      photo: t(h('field.photo')),
      seconds: t(h('field.seconds')),
      columns: t(h('field.columns')),
      count: t(h('field.count')),
      look: t(h('field.look')),
      feeds: t(h('field.feeds')),
      feedLinks: t(h('field.feedLinks')),
      order: t(h('field.order')),
      date: t(h('field.date')),
      summary: t(h('field.summary')),
      whenNone: t(h('field.whenNone')),
      quote: t(h('field.quote')),
      role: t(h('field.role')),
      people: t(h('field.people')),
      of: t(h('field.of')),
      source: t(h('field.source')),
      outlet: t(h('field.outlet')),
      logo: t(h('field.logo')),
    },
  };
};
export type DocumentChangesText = ReturnType<typeof documentChangesText>;
