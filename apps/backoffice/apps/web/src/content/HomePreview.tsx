'use client';

import '@fontsource/saira-condensed/latin-700.css';

import type { SiteFeed } from '@backoffice/domain/feeds';
import type { SiteHome } from '@backoffice/domain/home';

import { isHomeUrl } from '@backoffice/domain/home';
import { HomeBlockView, type HomeDraw, type HomeWords } from '@pauseai-es/site-ui/Home';
import { cx } from '@styled-system/css';
import { Fragment, type PropsWithChildren } from 'react';

import { fill } from '@/fill';

import type { SiteAround } from './data';
import type { HomeText } from './home-text';
import type { PageOption } from './navigation-draft';
import type { NavigationText } from './navigation-text';
import type { Feed } from './types';

import { bodyDraw } from './body-draw';
import {
  asShown,
  asVisited,
  type BlockDraft,
  draftOf,
  type HomeDraft,
  isFixed,
  type LinkDraft,
  linkState,
  siteFeeds,
  textAt,
  valueAt,
} from './home-draft';
import * as styles from './home-styles';
import { blockName } from './home-text';
import { NavigationPreview } from './NavigationPreview';
import { ScaledSite } from './ScaledSite';
import { SiteSize } from './SiteFrame';
import { useSiteSize } from './use-site-size';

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
  const body = bodyDraw(text.body);
  return (
    <HomeOnSite {...site}>
      {asVisited(draft, site.around.pages).map((block, index) => (
        <HomeBlockView
          key={index}
          block={block}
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
      ))}
    </HomeOnSite>
  );
};

/** A block to edit: everything in it as it is, finished or not, and nothing leads anywhere. */
const editing = (block: BlockDraft, pages: readonly PageOption[], text: HomeText): HomeDraw => ({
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
              isHomeUrl(textAt(block, `${at}.url`).trim()) ? 'ready' : 'nowhere',
              `${at}.name`,
            ] as const)
          : ([linkState(valueAt(block, at) as LinkDraft, pages), `${at}.label`] as const);
    // Where a figure comes from may be words alone.
    if (state === 'nowhere' && block.type === 'stats') {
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
  body: bodyDraw(text.body, true),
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
  /** Where a block is about to be added. */
  insertAt: number | undefined;
  canAdd: boolean;
  text: HomeText;
  onSelect: (key: string) => void;
  onInsert: (index: number) => void;
} & OnSite) => {
  const { pages } = site.around;
  const words = wordsOf(text.site);
  return (
    <HomeOnSite {...site}>
      {draft.blocks.map((block, index) => (
        <Fragment key={block.key}>
          <div
            className={styles.block}
            data-block={block.key}
            data-on={selected === block.key || undefined}
            data-hidden={(!isFixed(block) && 'hidden' in block && block.hidden) || undefined}
          >
            <div data-content="">
              <HomeBlockView
                block={asShown(block, pages)}
                level={LEVEL}
                feeds={feeds}
                now={new Date(now)}
                words={words}
                draw={editing(block, pages, text)}
              />
            </div>
            <button
              type="button"
              className={styles.blockName}
              aria-label={fill(text.change, { name: blockName(block, text) })}
              onClick={() => onSelect(block.key)}
            >
              {text.type[block.type]}
            </button>
            {'hidden' in block && block.hidden === true ? (
              <span className={styles.hiddenTag}>{text.hidden}</span>
            ) : null}
          </div>
          {canAdd ? (
            <div className={styles.insert}>
              <button
                type="button"
                data-on={insertAt === index + 1 || undefined}
                aria-label={text.addHere}
                title={text.addHere}
                onClick={() => onInsert(index + 1)}
              >
                +
              </button>
            </div>
          ) : null}
        </Fragment>
      ))}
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
