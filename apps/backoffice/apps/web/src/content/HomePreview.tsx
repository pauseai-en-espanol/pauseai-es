'use client';

import '@fontsource/saira-condensed/latin-700.css';

import type { SiteFeed } from '@backoffice/domain/feeds';
import type { PhotosBlock, SiteHome } from '@backoffice/domain/home';

import { isAddress } from '@backoffice/domain/addresses';
import { homeBands } from '@backoffice/domain/home';
import {
  HomeBlocks,
  HomeBlockView,
  type HomeDraw,
  HomePhotos,
  type HomeWords,
  type PlainBlock,
} from '@pauseai-es/site-ui/Home';
import { cx } from '@styled-system/css';
import { Fragment, type PropsWithChildren } from 'react';

import { fill } from '@/fill';

import type { SiteAround } from './data';
import type { HomeText } from './home-text';
import type { NavigationText } from './navigation-text';
import type { Feed } from './types';

import { bodyDraw } from './body-draw';
import {
  asShown,
  asVisited,
  type BlockDraft,
  draftOf,
  type HomeDraft,
  type LinkDraft,
  linkState,
  plusId,
  siteFeeds,
  type Spot,
  textAt,
  valueAt,
} from './home-draft';
import * as styles from './home-styles';
import { blockName } from './home-text';
import { NavigationPreview } from './NavigationPreview';
import { ScaledSite } from './ScaledSite';
import { SiteSize } from './SiteFrame';
import { useSiteSize } from './use-site-size';

type PlainDraft = Exclude<BlockDraft, { type: 'photos' }>;

/** The page's title's level on this screen, under its own heading. */
const LEVEL = 2;

const picture: HomeDraw['picture'] = ({ id, image }) =>
  `/api/feeds/items/${encodeURIComponent(id)}/picture/${encodeURIComponent(image)}`;
const wordsOf = ({ moreOn, ...words }: HomeText['site']): HomeWords => ({
  ...words,
  moreOn: (name) => fill(moreOn, { name }),
});

interface OnSite {
  around: SiteAround;
  narrow: boolean;
  siteText: NavigationText;
}
/** The home page within the site, its menu and footer around it, at a computer's or a phone's width. */
const HomeOnSite = ({ around, narrow, siteText, children }: PropsWithChildren<OnSite>) => (
  <ScaledSite narrow={narrow}>
    <NavigationPreview
      // A size of its own: a phone's menu starts closed in each.
      key={String(narrow)}
      document={around.navigation}
      pages={around.pages}
      drawings={around.drawings}
      narrow={narrow}
      text={siteText}
      isAround
    >
      {children}
    </NavigationPreview>
  </ScaledSite>
);

/** The home page as a visitor would find it, by the site's own rules. */
export const VisitedHome = ({
  draft,
  feeds,
  now,
  text,
  ...site
}: { draft: HomeDraft; feeds: readonly SiteFeed[]; now: string; text: HomeText } & OnSite) => {
  const body = bodyDraw(text.body, site.around.library.images);
  return (
    <HomeOnSite {...site}>
      <HomeBlocks
        blocks={asVisited(draft, site.around.pages)}
        level={LEVEL}
        feeds={feeds}
        now={new Date(now)}
        words={wordsOf(text.site)}
        draw={{
          link: (href, className, children) =>
            href === null ? children : body.link(href, className, children),
          item: ({ url }, className, children) => body.link(url, className, children),
          picture,
          body,
        }}
      />
    </HomeOnSite>
  );
};

/** A block to edit: everything in it as it is, finished or not, and nothing leads anywhere. */
const editing = (block: BlockDraft, { pages, library }: SiteAround, text: HomeText): HomeDraw => ({
  text: (words, at) => (
    <span className={styles.words} data-at={at} data-blank={words.trim() === '' || undefined}>
      {words.trim() === '' ? text.blank : words}
    </span>
  ),
  link: (_href, className, children, at) => {
    // A feed's own page, and an outlet's article, aren't chosen as a link is.
    const [state, words] =
      at === 'feedLinks'
        ? (['ready', at] as const)
        : block.type === 'press'
          ? ([
              isAddress(textAt(block, `${at}.url`).trim()) ? 'ready' : 'nowhere',
              `${at}.name`,
            ] as const)
          : ([linkState(valueAt(block, at) as LinkDraft, pages), `${at}.label`] as const);
    // Where a figure comes from, and whose a photo is, may be words alone.
    if (state === 'nowhere' && (block.type === 'stats' || block.type === 'photos')) {
      return children;
    }
    return (
      <>
        <span className={cx(className, state !== 'ready' && styles.unready)} data-at={words}>
          {children}
        </span>
        {state === 'ready' ? null : <span className={styles.unreadyTag}>{text.tag[state]}</span>}
      </>
    );
  },
  item: (_item, className, children) => <span className={className}>{children}</span>,
  picture,
  body: bodyDraw(text.body, library.images, true),
  nothing: ({ type, feeds }) => (
    <p className={styles.nothing}>
      {feeds.length === 0 ? text.nothing.noFeeds : text.nothing[type]}
    </p>
  ),
});

/**
 * The home page to edit where it is (content spec §3c): a block, or its words, are pressed to change them (`data-block`
 * and `data-at` say which), and a «+» adds one in its place. Everything here is in the panel too, for a keyboard.
 */
export const EditedHome = ({
  draft,
  feeds,
  now,
  selected,
  photo,
  insertAt,
  canAdd,
  text,
  onSelect,
  onInsert,
  ...site
}: {
  draft: HomeDraft;
  feeds: readonly SiteFeed[];
  now: string;
  selected: string | undefined;
  /** Of the photos selected, the one being changed. */
  photo: number | undefined;
  /** Where a block is about to be added; `isHere`, with what to add open beside its «+». */
  insertAt: (Spot & { isHere: boolean }) | undefined;
  canAdd: boolean;
  text: HomeText;
  onSelect: (key: string) => void;
  onInsert: (spot: Spot) => void;
} & OnSite) => {
  const { pages } = site.around;
  const words = wordsOf(text.site);
  const nameOf = (block: BlockDraft) => (
    <button
      type="button"
      className={styles.blockName}
      aria-label={fill(text.change, { name: blockName(block, text) })}
      onClick={() => onSelect(block.key)}
    >
      {text.type[block.type]}
    </button>
  );
  const plus = (spot: Spot) => {
    const isOn = insertAt !== undefined && plusId(insertAt) === plusId(spot);
    return canAdd ? (
      <div className={styles.insert}>
        <button
          type="button"
          data-plus={plusId(spot)}
          data-on={isOn || undefined}
          aria-label={text.addHere}
          title={text.addHere}
          aria-haspopup="dialog"
          aria-expanded={isOn && insertAt.isHere}
          onClick={() => onInsert(spot)}
        >
          +
        </button>
      </div>
    ) : null;
  };
  /** One that isn't photos, on them or not. */
  const one = (block: PlainDraft, isOver: boolean) => {
    const isHidden = 'hidden' in block && block.hidden === true;
    return (
      <div
        className={styles.block}
        data-block={block.key}
        data-on={selected === block.key || undefined}
        data-hidden={isHidden || undefined}
      >
        <div data-content="">
          <HomeBlockView
            block={{ ...(asShown(block, pages) as PlainBlock), onPhotos: isOver }}
            level={LEVEL}
            feeds={feeds}
            now={new Date(now)}
            words={words}
            draw={editing(block, site.around, text)}
            isStill
          />
        </div>
        {nameOf(block)}
        {isHidden ? <span className={styles.hiddenTag}>{text.hidden}</span> : null}
      </div>
    );
  };
  return (
    <HomeOnSite {...site}>
      {homeBands(draft.blocks).map(({ photos, blocks }) => {
        const isSeen = photos !== undefined && photos.block.hidden !== true;
        const last = (blocks.at(-1) ?? photos)?.index ?? 0;
        const inside = (
          <>
            {/* Nothing goes before the page's title. */}
            {photos === undefined || blocks[0]?.block.type === 'hero'
              ? null
              : plus({ index: photos.index + 1, onPhotos: true })}
            {blocks.map(({ block, index }) => (
              <Fragment key={block.key}>
                {one(block, isSeen)}
                {photos === undefined ? null : plus({ index: index + 1, onPhotos: true })}
              </Fragment>
            ))}
          </>
        );
        const mark = photos && {
          'data-block': photos.block.key,
          'data-on': selected === photos.block.key || undefined,
          'data-photos': '',
        };
        return (
          <Fragment key={photos?.block.key ?? blocks[0]?.block.key}>
            {photos === undefined ? (
              inside
            ) : isSeen ? (
              <HomePhotos
                block={asShown(photos.block, pages) as PhotosBlock}
                over={blocks.map(({ block }) => asShown(block, pages) as PlainBlock)}
                isFirst={photos.index === 0}
                words={words}
                draw={editing(photos.block, site.around, text)}
                isStill
                {...(photo === undefined || selected !== photos.block.key ? {} : { shown: photo })}
                frame={{ ...mark, className: styles.block }}
                name={nameOf(photos.block)}
              >
                {inside}
              </HomePhotos>
            ) : (
              <>
                <div {...mark} className={cx(styles.block, styles.noPhotos)}>
                  {text.photosHidden}
                  {nameOf(photos.block)}
                </div>
                {inside}
              </>
            )}
            {plus({ index: last + 1, onPhotos: false })}
          </Fragment>
        );
      })}
    </HomeOnSite>
  );
};

/** A saved version, to look at in either size. */
export const HomeVersion = ({
  document,
  feeds,
  ...rest
}: {
  document: SiteHome;
  feeds: readonly Feed[];
} & Omit<Parameters<typeof VisitedHome>[0], 'draft' | 'feeds' | 'narrow'>) => {
  const { narrow, setNarrow } = useSiteSize();
  return (
    <>
      <p>
        <SiteSize narrow={narrow} onChange={setNarrow} text={rest.siteText} />
      </p>
      <VisitedHome {...rest} draft={draftOf(document)} feeds={siteFeeds(feeds)} narrow={narrow} />
    </>
  );
};
