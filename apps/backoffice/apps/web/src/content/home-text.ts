import type { HomeBlockType, HomeProblem } from '@backoffice/domain/home';
import type { Translator } from '@backoffice/i18n/messages';

import { fill } from '@/fill';
import { onboardingErrors } from '@/onboarding/text';

import { type BlockDraft, type ItemsOf, summaryOf } from './home-draft';
import { imagesText } from './images-text';
import { contentText } from './text';

/** Every word of Portada's client components, built once by the server page (as contentText is). */
export const homeText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const n = <K extends string>(key: K) => `content.home.${key}` as const;
  const items = (list: ItemsOf) => ({
    title: raw(`content.home.items.${list}.title`),
    one: raw(`content.home.items.${list}.one`),
    add: raw(`content.home.items.${list}.add`),
  });
  return {
    visitor: t('content.navigation.visitor'),
    undo: t('content.navigation.undo'),
    undone: t('content.navigation.undone'),
    save: t('content.navigation.save'),
    saved: t(n('saved')),
    unsaved: t(n('state.unsaved')),
    published: t(n('published')),
    incomplete: t(n('incomplete')),
    blocks: t(n('blocks')),
    blocksHint: t(n('blocksHint')),
    all: t(n('all')),
    addBlock: t(n('addBlock')),
    addHere: t(n('addHere')),
    adding: t(n('adding')),
    added: raw(n('added')),
    removeBlock: t(n('removeBlock')),
    removed: raw(n('removed')),
    itemRemoved: t(n('itemRemoved')),
    moved: raw(n('moved')),
    up: raw(n('up')),
    down: raw(n('down')),
    hide: t(n('hide')),
    show: t(n('show')),
    hideNamed: raw(n('hideNamed')),
    showNamed: raw(n('showNamed')),
    hid: raw(n('hid')),
    showed: raw(n('showed')),
    hidden: t(n('hidden')),
    unfinished: t(n('unfinished')),
    change: raw(n('change')),
    heroHint: t(n('heroHint')),
    blank: t(n('blank')),
    tag: { unpublished: t(n('tag.unpublished')), nowhere: t(n('tag.nowhere')) },
    nothing: {
      noFeeds: t(n('nothing.noFeeds')),
      news: t(n('nothing.news')),
      events: t(n('nothing.events')),
    },
    type: {
      hero: t(n('type.hero')),
      cards: t(n('type.cards')),
      news: t(n('type.news')),
      events: t(n('type.events')),
      quotes: t(n('type.quotes')),
      stats: t(n('type.stats')),
      press: t(n('type.press')),
      letter: t(n('type.letter')),
      text: t(n('type.text')),
    } satisfies Record<HomeBlockType, string>,
    what: {
      news: t(n('what.news')),
      events: t(n('what.events')),
      cards: t(n('what.cards')),
      text: t(n('what.text')),
      quotes: t(n('what.quotes')),
      stats: t(n('what.stats')),
      press: t(n('what.press')),
      letter: t(n('what.letter')),
    } satisfies Record<Exclude<HomeBlockType, 'hero'>, string>,
    start: {
      news: t(n('start.news')),
      events: t(n('start.events')),
      press: t(n('start.press')),
      letter: t(n('start.letter')),
      letterLink: t(n('start.letterLink')),
    },
    field: {
      kicker: t(n('field.kicker')),
      title: t(n('field.title')),
      blockTitle: t(n('field.blockTitle')),
      optional: t(n('field.optional')),
      text: t(n('field.text')),
      body: t(n('field.body')),
      bodyHint: raw(n('field.bodyHint')),
      buttonText: t(n('field.buttonText')),
      highlighted: t(n('field.highlighted')),
      linkText: t(n('field.linkText')),
      linkTextHint: t(n('field.linkTextHint')),
      feeds: t(n('field.feeds')),
      noFeeds: t(n('field.noFeeds')),
      toFeeds: t(n('field.toFeeds')),
      count: t(n('field.count')),
      countEvents: t(n('field.countEvents')),
      columns: t(n('field.columns')),
      columnsHint: t(n('field.columnsHint')),
      fewer: t(n('field.fewer')),
      more: t(n('field.more')),
      order: t(n('field.order')),
      orderIs: { turns: t(n('field.orderIs.turns')), latest: t(n('field.orderIs.latest')) },
      orderHint: { turns: t(n('field.orderHint.turns')), latest: t(n('field.orderHint.latest')) },
      look: t(n('field.look')),
      lookIs: {
        carousel: t(n('field.lookIs.carousel')),
        grid: t(n('field.lookIs.grid')),
        list: t(n('field.lookIs.list')),
      },
      shows: t(n('field.shows')),
      photo: t(n('field.photo')),
      date: t(n('field.date')),
      summary: t(n('field.summary')),
      summaryHint: t(n('field.summaryHint')),
      photoEvent: t(n('field.photoEvent')),
      whenNone: t(n('field.whenNone')),
      whenNoneIs: { hide: t(n('field.whenNoneIs.hide')), say: t(n('field.whenNoneIs.say')) },
      empty: t(n('field.empty')),
      end: t(n('field.end')),
      feedLinks: t(n('field.feedLinks')),
      feedLinksHint: t(n('field.feedLinksHint')),
      otherLink: t(n('field.otherLink')),
      quote: t(n('field.quote')),
      who: t(n('field.who')),
      role: t(n('field.role')),
      quotesHint: t(n('field.quotesHint')),
      figure: t(n('field.figure')),
      of: t(n('field.of')),
      source: t(n('field.source')),
      sourceHint: t(n('field.sourceHint')),
      outlet: t(n('field.outlet')),
      article: t(n('field.article')),
      letterHint: t(n('field.letterHint')),
      portrait: t(n('field.portrait')),
      portraitHint: t(n('field.portraitHint')),
      logo: t(n('field.logo')),
      logoHint: t(n('field.logoHint')),
    },
    linkTarget: {
      target: t('content.navigation.target'),
      choose: t('content.navigation.choose'),
      otherSite: t('content.navigation.otherSite'),
      url: t('content.navigation.url'),
      urlHint: t('content.navigation.urlHint'),
      option: raw('content.navigation.option'),
      hidden: raw('content.navigation.optionHidden'),
      open: t('content.navigation.openPages'),
      clear: t('content.navigation.clearTarget'),
    },
    items: {
      buttons: items('buttons'),
      cards: items('cards'),
      quotes: items('quotes'),
      stats: items('stats'),
      outlets: items('outlets'),
    } satisfies Record<ItemsOf, unknown>,
    unnamed: raw(n('unnamed')),
    itemUp: raw(n('itemUp')),
    itemDown: raw(n('itemDown')),
    itemRemove: t(n('itemRemove')),
    itemRemoveNamed: raw(n('itemRemoveNamed')),
    linkHidden: t(n('linkHidden')),
    problem: {
      required: t(n('problem.required')),
      long: t(n('problem.long')),
      target: t(n('problem.target')),
      empty: t(n('problem.empty')),
      tooMany: t(n('problem.tooMany')),
      feeds: t(n('problem.feeds')),
      markdown: t(n('problem.markdown')),
      shape: t(n('problem.shape')),
    } satisfies Record<HomeProblem['kind'], string>,
    site: {
      previous: t(n('site.previous')),
      next: t(n('site.next')),
      moreOn: raw(n('site.moreOn')),
      noPlace: t(n('site.noPlace')),
      quotes: t(n('site.quotes')),
      news: t(n('site.news')),
      events: t(n('site.events')),
    },
    kinds: feedKinds(t),
    body: contentText(t).blocks,
    errors: {
      ...onboardingErrors(t),
      noPage: t(n('stale')),
      noFeed: t(n('stale')),
      invalidHome: t('errors.invalid'),
      imageGone: t('content.images.errors.gone'),
    },
    images: imagesText(t),
  };
};

/** What each kind of feed is. */
export const feedKinds = (t: Translator) => ({
  youtube_videos: t('content.feeds.kind.youtube_videos'),
  youtube_shorts: t('content.feeds.kind.youtube_shorts'),
  substack: t('content.feeds.kind.substack'),
  luma: t('content.feeds.kind.luma'),
  rss: t('content.feeds.kind.rss'),
});

export type HomeText = ReturnType<typeof homeText>;

/** What a block is called where it's one of several: «Tarjetas», or «Novedades: Últimas noticias». */
export const blockName = (block: BlockDraft, text: Pick<HomeText, 'type'>): string => {
  const summary = summaryOf(block);
  return summary === '' ? text.type[block.type] : `${text.type[block.type]}: ${summary}`;
};

/** What one of a block's things is called: its first words, or that it has none. */
export const itemName = (
  words: string,
  list: ItemsOf,
  text: Pick<HomeText, 'items' | 'unnamed'>,
): string => words.trim() || fill(text.unnamed, { one: text.items[list].one });
