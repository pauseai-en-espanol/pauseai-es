import type {
  CardsBlock,
  EventsBlock,
  HeroBlock,
  LetterBlock,
  NewsBlock,
  PhotosBlock,
  PressBlock,
  QuotesBlock,
  ShownHomeBlock,
  ShownHomeLink,
  StatsBlock,
  TextBlock,
} from '@backoffice/domain/home';
import type { SiteLanguage } from '@backoffice/domain/languages';
import type { ComponentProps, ReactNode } from 'react';

import {
  chooseEvents,
  chooseNews,
  type ChosenItem,
  type FeedKind,
  feedLinks,
  isVideo,
  type SiteFeed,
} from '@backoffice/domain/feeds';
import { homeBands } from '@backoffice/domain/home';
import { imageIdOf } from '@backoffice/domain/images';
import { faSubstack } from '@fortawesome/free-brands-svg-icons/faSubstack';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons/faCalendarDays';
import { faNewspaper } from '@fortawesome/free-solid-svg-icons/faNewspaper';
import { faPlay } from '@fortawesome/free-solid-svg-icons/faPlay';

import type { BodyDraw } from './Body.js';
import type { IconDrawing } from './icons.js';
import type { ImageSource } from './images.js';

import { css, cx } from '../styled-system/css/index.js';
import { SiteBody } from './Body.js';
import { Carousel } from './Carousel.js';
import { photoVeil, veil } from './colors.js';
import { credited } from './credit.js';
import { drawing } from './drawing.js';
import { EndlessLine, type EndlessLineWords } from './EndlessLine.js';
import { Heading, type Level } from './Heading.js';
import { Icon } from './Icon.js';
import * as look from './look.js';
import { Picture as SitePicture } from './Picture.js';
import { filledUpTo, outletLogo, PEOPLE, percentageIn } from './sizes.js';
import { Slides, type SlidesWords } from './Slides.js';

/**
 * The home page's blocks (backoffice content spec §3c), for the site and for the backoffice's editor. Each sizes itself
 * by the room it's given, not the window's, so the editor shows a phone's as a phone has it.
 */

/** What each app draws its own way. */
export interface HomeDraw {
  /**
   * A link: where it leads, and its place in the block, as `homeProblems` names it (`cards.0.link`). A `null` address,
   * nowhere: the site draws the words alone, if anything.
   */
  link: (href: string | null, className: string, children: ReactNode, at: string) => ReactNode;
  /** To one of a feed's things, at the site it's on. */
  item: (item: ChosenItem, className: string, children: ReactNode) => ReactNode;
  /** Where a thing's picture is. */
  picture: (item: ChosenItem & { image: string }) => string;
  /** What a text block's Markdown needs, and the pictures of the site's own that other blocks have. */
  body: BodyDraw;
  /** Words of the block's own, with their place in it. As they are, on the site. */
  text?: (words: string, at: string) => ReactNode;
  /** A block of feeds with nothing to show. Not there at all, on the site. */
  nothing?: (block: EventsBlock<ShownHomeLink> | NewsBlock<ShownHomeLink>) => ReactNode;
}
/** What the blocks say besides what's written in them. */
export interface HomeWords {
  previous: string;
  next: string;
  /** Leads to a feed's own page. */
  moreOn: (name: string) => string;
  /** Of an event. */
  noPlace: string;
  /** What a list that moves is called when its block has no title. */
  quotes: string;
  news: string;
  events: string;
  /** The buttons of the photos behind others. */
  photos: SlidesWords;
  /** The button of a line that goes by itself. */
  line: EndlessLineWords;
}
/** What of a block isn't written in it, in the language it's in. */
export interface InOneLanguage {
  /** Spanish, if nothing is said: the days are written in it. */
  language?: SiteLanguage;
  feeds: readonly SiteFeed[];
  words: HomeWords;
}
/** A block that isn't photos. */
export type PlainBlock = Exclude<ShownHomeBlock, PhotosBlock>;
type Props<B> = Shared & { block: B };
interface Shared extends InOneLanguage {
  /** The page's title's level: the blocks' are one below. */
  level: Level;
  now: Date;
  draw: HomeDraw;
  /** What goes by itself waits to be started: while it's edited. */
  isStill?: boolean;
}

const TABLET = '@container (min-width: 36rem)';
const COMPUTER = '@container (min-width: 56rem)';

const button = {
  display: 'inline-flex',
  alignItems: 'center',
  minH: '48px',
  px: '5',
  py: '2',
  border: '1px solid',
  borderRadius: 'lg',
  fontWeight: '700',
  color: 'text',
  textDecoration: 'none',
  _hover: { color: 'text', borderColor: 'text' },
} as const;
const grid = { listStyle: 'none', display: 'grid', gap: '4' } as const;
const sheet = {
  bg: 'surface',
  border: '1px solid',
  borderColor: 'border',
  borderRadius: '2xl',
} as const;
const title = { fontSize: '1.9rem', lineHeight: '1.1', [TABLET]: { fontSize: '2.6rem' } } as const;

const styles = {
  block: css({
    containerType: 'inline-size',
    py: { base: '6', md: '9' },
    overflowWrap: 'break-word',
  }),
  hero: css({ containerType: 'inline-size', pb: { base: '6', md: '9' } }),
  // Over photos: what is written on them is light, by turning the colours round under it, and what has a sheet of its
  // own has them back (`onSheet`), as whatever hangs from ROOT does.
  onPhotos: css({
    '--sitio-colors-text': 'var(--sitio-colors-surface)',
    '--sitio-colors-muted': 'var(--sitio-colors-surface)',
    '--sitio-colors-link': 'var(--sitio-colors-surface)',
    '--sitio-colors-border': 'color-mix(in srgb, var(--sitio-colors-surface) 45%, transparent)',
    '--ring': 'token(colors.brand)',
    color: 'surface',
    '& :focus-visible': { outlineColor: 'var(--ring)' },
  }),
  sheetOver: css({ ...sheet, p: '6', [TABLET]: { p: '8' } }),
  // As wide as what is between the header and the footer (look.ts), with what is over it where it would be without it.
  band: css({
    position: 'relative',
    mx: 'calc(50% - 50cqw)',
    px: 'calc(50cqw - 50%)',
    color: 'surface',
    // The photos alone.
    '&:not([data-over])': {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      minH: 'clamp(16rem, 40cqw, 34rem)',
    },
    '& :focus-visible': { outlineColor: 'brand' },
  }),
  // From the header itself, with the room there is under it within.
  bandFirst: css({ mt: 'calc(-1 * var(--above))', '&[data-over]': { pt: 'var(--above)' } }),
  veil: css({ position: 'absolute', inset: '0' }),
  over: css({ position: 'relative' }),
  bandPhoto: css({ display: 'block' }),
  heroTitle: css({
    mt: '3',
    maxW: '56rem',
    fontSize: 'clamp(2.4rem, 7cqw, 4.6rem)',
    lineHeight: '1.02',
  }),
  lead: css({ mt: '5', maxW: '42rem', fontSize: '1.15rem' }),
  buttons: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '3', mt: '6' }),
  button: css({ ...button, bg: 'surface', borderColor: 'border' }),
  buttonHighlighted: css({ ...button, bg: 'brand', borderColor: 'brandEdge' }),
  title: css(title),
  titleAbove: css({ ...title, mb: '5' }),
  // As many side by side as the block says where they fit, two on a tablet and one on a phone.
  columns: {
    1: css(grid),
    2: css({ ...grid, [TABLET]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } }),
    3: css({
      ...grid,
      [TABLET]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      [COMPUTER]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    }),
    4: css({
      ...grid,
      [TABLET]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      [COMPUTER]: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
    }),
  },
  // On a tablet, the last of an odd number fills its row.
  filled: css({
    [TABLET]: { '& > :last-child:nth-child(odd):not(:only-child)': { gridColumn: '1 / -1' } },
    [COMPUTER]: { '& > :last-child:nth-child(odd):not(:only-child)': { gridColumn: 'auto' } },
  }),
  // The same in a carousel, where a phone also shows some of the next one.
  moving: {
    1: css({ '--card': '88cqw', [TABLET]: { '--card': '100cqw' } }),
    2: css({ '--card': '84cqw', [TABLET]: { '--card': 'calc((100cqw - 1rem) / 2)' } }),
    3: css({
      '--card': '84cqw',
      [TABLET]: { '--card': 'calc((100cqw - 1rem) / 2)' },
      [COMPUTER]: { '--card': 'calc((100cqw - 2rem) / 3)' },
    }),
    4: css({
      '--card': '84cqw',
      [TABLET]: { '--card': 'calc((100cqw - 1rem) / 2)' },
      [COMPUTER]: { '--card': 'calc((100cqw - 3rem) / 4)' },
    }),
  },
  // The buttons are over the middle of the pictures, or of the cards when they have none.
  middle: css({ '--middle': '50%' }),
  middleOfWide: css({ '--middle': 'calc(var(--card) * 9 / 32)' }),
  middleOfSquare: css({ '--middle': 'calc(var(--card) / 2)' }),

  card: css({ ...sheet, display: 'flex', flexDirection: 'column', p: '6' }),
  cardTitle: css({
    mt: '2',
    fontSize: '1.6rem',
    lineHeight: '1.1',
    [TABLET]: { fontSize: '2rem' },
  }),
  cardText: css({ mt: '3', color: 'muted' }),
  cardLink: css({ mt: 'auto', pt: '5', fontWeight: '700' }),

  /** A thing of a feed's: the whole of it is the link's, whose name stays the title. */
  item: css({
    ...sheet,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    h: 'full',
    overflow: 'hidden',
    _hover: { borderColor: 'text' },
  }),
  itemRow: css({
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '4',
    py: '4',
    borderBottom: '1px solid',
    borderBottomColor: 'border',
    [TABLET]: { alignItems: 'center', gap: '5' },
  }),
  rows: css({ listStyle: 'none', borderTop: '1px solid', borderTopColor: 'border' }),
  itemLink: css({
    color: 'text',
    textDecoration: 'none',
    _hover: { color: 'text', textDecoration: 'underline', textDecorationColor: 'brandEdge' },
    _after: { content: '""', position: 'absolute', inset: '0', borderRadius: 'inherit' },
  }),
  itemText: css({ display: 'grid', alignContent: 'start', gap: '2', p: '5', minW: '0' }),
  itemTextRow: css({ display: 'grid', gap: '1', flex: '1', minW: '0' }),
  itemTitle: css({ fontSize: '1.5rem', lineHeight: '1.12' }),
  itemMore: css({ color: 'muted', fontSize: '0.95rem', lineHeight: '1.5', lineClamp: '3' }),
  picture: css({
    position: 'relative',
    flexShrink: '0',
    display: 'grid',
    placeItems: 'center',
    overflow: 'hidden',
    bg: 'subtle',
    color: 'brandEdge',
    '& img': { position: 'absolute', inset: '0', w: 'full', h: 'full', objectFit: 'cover' },
  }),
  pictureWide: css({ aspectRatio: '16 / 9' }),
  pictureSquare: css({ aspectRatio: '1' }),
  pictureRow: css({
    aspectRatio: '16 / 9',
    w: '7rem',
    borderRadius: 'lg',
    [TABLET]: { w: '12rem' },
  }),
  // The day says more than the picture where there's room for one.
  pictureRowSquare: css({
    display: 'none',
    [TABLET]: { display: 'grid', aspectRatio: '1', w: '6.5rem', borderRadius: 'lg' },
  }),
  play: css({
    position: 'absolute',
    right: '3',
    bottom: '3',
    display: 'grid',
    placeItems: 'center',
    w: '40px',
    h: '40px',
    pl: '3px',
    borderRadius: 'full',
    bg: 'text',
    color: 'surface',
  }),
  day: css({
    w: '4.6rem',
    flexShrink: '0',
    textAlign: 'center',
    bg: 'surface',
    color: 'text',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'xl',
    overflow: 'hidden',
  }),
  dayOver: css({ position: 'absolute', left: '3', top: '3' }),
  month: css({ display: 'block', bg: 'brand', fontWeight: '700', fontSize: '0.85rem', py: '1' }),
  dayNumber: css({
    display: 'block',
    fontFamily: 'heading',
    fontWeight: '700',
    fontSize: '2.4rem',
    lineHeight: '1.2',
  }),

  more: css({
    listStyle: 'none',
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: '6',
    rowGap: '2',
    mt: '4',
    fontWeight: '700',
  }),
  /**
   * A title, its things and where to see the rest: beside the title where there's room, and otherwise under the things,
   * where whoever has gone through them is.
   */
  withMore: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    '& > [data-more]': { order: '1' },
    [COMPUTER]: {
      // However many links there are, the title keeps half.
      gridTemplateColumns: 'minmax(0, 1fr) fit-content(50%)',
      columnGap: '8',
      alignItems: 'last baseline',
      '& > [data-more]': { order: '0', mt: '0', justifyContent: 'flex-end' },
      '& > [data-things]': { gridColumn: '1 / -1' },
    },
  }),

  quote: css({
    m: '0',
    h: 'full',
    bg: 'surface',
    borderLeft: '6px solid',
    borderLeftColor: 'brand',
    borderRightRadius: '2xl',
    p: '6',
    [TABLET]: { p: '8' },
  }),
  quoteText: css({ fontSize: '1.2rem', lineHeight: '1.45' }),
  quoteTextAlone: css({
    fontSize: '1.2rem',
    lineHeight: '1.45',
    [TABLET]: { fontSize: '1.55rem' },
  }),
  quoteWho: css({
    display: 'flex',
    alignItems: 'center',
    gap: '4',
    mt: '4',
    '& b': { display: 'block' },
    '& span': { color: 'muted' },
    '& small': { display: 'block', color: 'muted', fontSize: '0.75rem' },
    '& img': {
      flexShrink: '0',
      w: '4.5rem',
      h: '4.5rem',
      [TABLET]: { w: '5.5rem', h: '5.5rem' },
      borderRadius: 'full',
      objectFit: 'cover',
    },
  }),

  stat: css({ borderTop: '6px solid', borderTopColor: 'brand', pt: '3' }),
  figure: css({
    display: 'block',
    fontFamily: 'heading',
    fontWeight: '700',
    fontSize: '4.2rem',
    lineHeight: '1',
    [TABLET]: { fontSize: '5.6rem' },
  }),
  /** The people of a percentage: those it counts, over all of them. */
  people: css({
    display: 'block',
    w: 'full',
    maxW: '19rem',
    h: 'auto',
    mt: '3',
    mb: '2',
    fill: 'border',
  }),
  peopleCounted: css({ fill: 'brand' }),
  statText: css({ mt: '1', maxW: '28rem', fontSize: '1.1rem' }),
  statSource: css({ mt: '2', fontSize: '0.95rem', color: 'muted' }),

  outlet: css({
    display: 'inline-block',
    py: '1',
    fontFamily: 'heading',
    fontWeight: '700',
    fontSize: '1.7rem',
    lineHeight: '1.2',
    color: 'text',
    textDecoration: 'none',
    _hover: { color: 'text', textDecoration: 'underline', textDecorationColor: 'brandEdge' },
  }),

  /** How big is each one's own (sizes.ts). */
  outletLogo: css({ display: 'block', maxW: 'full', objectFit: 'contain' }),

  letter: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: '10',
    rowGap: '5',
    bg: 'subtle',
    border: '1px solid',
    borderColor: 'subtleEdge',
    borderRadius: '2xl',
    p: '6',
    [TABLET]: { p: '8' },
  }),
  letterText: css({ mt: '2', maxW: '38rem' }),
  text: css({ maxW: '46rem' }),
};

type Columns = keyof typeof styles.columns;
/** The document says a number, checked before it's saved. */
const inColumns = (columns: number): Columns =>
  Math.min(4, Math.max(1, Math.round(columns))) as Columns;

const KINDS: Readonly<Record<FeedKind, IconDrawing>> = {
  youtube_videos: drawing(faYoutube),
  youtube_shorts: drawing(faYoutube),
  substack: drawing(faSubstack),
  luma: drawing(faCalendarDays),
  rss: drawing(faNewspaper),
};
const PLAY = drawing(faPlay);
/** The icon of what a feed brings. */
export const FeedIcon = ({ kind, height }: { kind: FeedKind; height?: number }) => (
  <Icon drawing={KINDS[kind]} {...(height === undefined ? {} : { height })} />
);

const inMadrid = (options: Intl.DateTimeFormatOptions) => {
  const formats = new Map<SiteLanguage, Intl.DateTimeFormat>();
  return (at: string, language: SiteLanguage = 'es') => {
    const format =
      formats.get(language) ??
      new Intl.DateTimeFormat(`${language}-ES`, { timeZone: 'Europe/Madrid', ...options });
    formats.set(language, format);
    return format.format(new Date(at));
  };
};
const fullDay = inMadrid({ day: 'numeric', month: 'long', year: 'numeric' });
const weekday = inMadrid({ weekday: 'long', day: 'numeric', month: 'long' });
const hour = inMadrid({ hour: '2-digit', minute: '2-digit' });
const month = inMadrid({ month: 'short' });
const dayNumber = inMadrid({ day: 'numeric' });

/** A sheet of its own: the colours are the site's again, over photos too. */
const onSheet = cx(look.ROOT, css({ color: 'text', '--ring': 'token(colors.link)' }));

const written = (draw: HomeDraw, words: string, at: string): ReactNode =>
  draw.text ? draw.text(words, at) : words;

/** A block's picture of the site's own; none without one, or if it isn't there. */
const imageOf = (draw: HomeDraw, named: string | undefined): ImageSource | undefined => {
  const id = imageIdOf(named);
  return id === undefined ? undefined : draw.body.image(id);
};

/** A block's title, one below the page's; nothing without one. */
const BlockTitle = ({
  level,
  draw,
  block,
}: Pick<Shared, 'draw' | 'level'> & { block: { title: string } }) =>
  block.title === '' ? null : (
    <Heading level={level} below={1} className={cx(look.title, styles.titleAbove)}>
      {written(draw, block.title, 'title')}
    </Heading>
  );

const Hero = ({ block, level, draw }: Props<HeroBlock<ShownHomeLink>>) => (
  <>
    {block.kicker === '' ? null : (
      <p className={look.cardLabel}>{written(draw, block.kicker, 'kicker')}</p>
    )}
    <Heading level={level} className={cx(look.title, styles.heroTitle)}>
      {written(draw, block.title, 'title')}
    </Heading>
    {block.lead === '' ? null : <p className={styles.lead}>{written(draw, block.lead, 'lead')}</p>}
    {block.buttons.length === 0 ? null : (
      <div className={styles.buttons}>
        {block.buttons.map(({ label, href, highlighted }, index) => (
          <span key={index}>
            {draw.link(
              href,
              cx(look.ROOT, highlighted ? styles.buttonHighlighted : styles.button),
              written(draw, label, `buttons.${index}.label`),
              `buttons.${index}`,
            )}
          </span>
        ))}
      </div>
    )}
  </>
);

const Cards = ({ block, level, draw }: Props<CardsBlock<ShownHomeLink>>) => (
  <>
    <BlockTitle block={block} level={level} draw={draw} />
    <ul className={cx(styles.columns[inColumns(block.columns)], styles.filled)}>
      {block.cards.map(({ kicker, title: name, text, link }, index) => (
        <li key={index} className={cx(onSheet, styles.card)}>
          {kicker === '' ? null : (
            <p className={look.cardLabel}>{written(draw, kicker, `cards.${index}.kicker`)}</p>
          )}
          <Heading
            level={level}
            below={block.title === '' ? 1 : 2}
            className={cx(look.title, styles.cardTitle)}
          >
            {written(draw, name, `cards.${index}.title`)}
          </Heading>
          {text === '' ? null : (
            <p className={styles.cardText}>{written(draw, text, `cards.${index}.text`)}</p>
          )}
          {link === null ? null : (
            <p className={styles.cardLink}>
              {draw.link(
                link.href,
                look.textLink,
                written(draw, link.label, `cards.${index}.link.label`),
                `cards.${index}.link`,
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  </>
);

/** A thing's picture or, without one, what it is. */
const Picture = ({
  item,
  draw,
  className,
  children,
}: {
  item: ChosenItem;
  draw: HomeDraw;
  className: string;
  children?: ReactNode;
}) => (
  <div className={cx(styles.picture, className)}>
    {item.image === null ? (
      <FeedIcon kind={item.feed.kind} height={40} />
    ) : (
      // Nothing it says isn't in the title beside it.
      <img
        src={draw.picture({ ...item, image: item.image })}
        alt=""
        loading="lazy"
        decoding="async"
      />
    )}
    {children}
  </div>
);

const Day = ({
  at,
  language,
  isOver = false,
}: {
  at: string;
  language: SiteLanguage | undefined;
  isOver?: boolean;
}) => (
  // What the line beside it says in full.
  <div className={cx(look.ROOT, styles.day, isOver && styles.dayOver)} aria-hidden>
    <span className={styles.month}>{month(at, language)}</span>
    <span className={styles.dayNumber}>{dayNumber(at, language)}</span>
  </div>
);

/** What a feed brought, in the language it was published in: Spanish, whatever the page's (ADR-0005). */
const asPublished = (words: string, language: SiteLanguage | undefined): ReactNode =>
  language === undefined || language === 'es' ? words : <span lang="es">{words}</span>;

/** What a block of feeds has in common, news or events: how its things are laid out, and what follows them. */
const FromFeeds = ({
  block,
  label,
  isSquare,
  items,
  one,
  level,
  feeds,
  words,
  draw,
}: Props<EventsBlock<ShownHomeLink> | NewsBlock<ShownHomeLink>> & {
  label: string;
  /** Whether its pictures are square. */
  isSquare: boolean;
  items: readonly ChosenItem[];
  one: (item: ChosenItem) => ReactNode;
}) => {
  const columns = inColumns(block.columns);
  const things = items.map((item) => <li key={item.id}>{one(item)}</li>);
  const more = <More block={block} feeds={feeds} words={words} draw={draw} />;
  const laidOut =
    block.look === 'carousel' ? (
      <div
        className={cx(
          styles.moving[columns],
          block.photo ? (isSquare ? styles.middleOfSquare : styles.middleOfWide) : styles.middle,
        )}
      >
        <Carousel
          label={block.title === '' ? label : block.title}
          previous={words.previous}
          next={words.next}
          // Its things are links on the site, and words to change in the editor.
          focusable={draw.text !== undefined}
        >
          {things}
        </Carousel>
      </div>
    ) : (
      <ul className={block.look === 'list' ? styles.rows : styles.columns[columns]}>{things}</ul>
    );
  return block.title === '' ? (
    <>
      {laidOut}
      {more}
    </>
  ) : (
    <div className={styles.withMore}>
      <BlockTitle block={block} level={level} draw={draw} />
      {more}
      <div data-things>{laidOut}</div>
    </div>
  );
};

/** Where to see the rest: each feed's own page, and wherever else the block leads. */
const More = ({
  block,
  feeds,
  words,
  draw,
}: Pick<Shared, 'draw' | 'feeds' | 'words'> & {
  block: EventsBlock<ShownHomeLink> | NewsBlock<ShownHomeLink>;
}) => {
  const links = block.feedLinks ? feedLinks(block.feeds, feeds) : [];
  return links.length === 0 && block.link === null ? null : (
    <ul className={styles.more} data-more>
      {links.map(({ id, label, url }) => (
        <li key={id}>{draw.link(url, look.textLink, words.moreOn(label), 'feedLinks')}</li>
      ))}
      {block.link === null ? null : (
        <li>
          {draw.link(
            block.link.href,
            look.textLink,
            written(draw, block.link.label, 'link.label'),
            'link',
          )}
        </li>
      )}
    </ul>
  );
};

const News = (props: Props<NewsBlock<ShownHomeLink>>) => {
  const { block, level, feeds, words, draw, language } = props;
  const items = chooseNews(block, feeds);
  const isRow = block.look === 'list';
  return (
    <FromFeeds
      {...props}
      label={words.news}
      isSquare={false}
      items={items}
      one={(item) => (
        <article className={isRow ? styles.itemRow : cx(onSheet, styles.item)}>
          {block.photo ? (
            <Picture
              item={item}
              draw={draw}
              className={isRow ? styles.pictureRow : styles.pictureWide}
            >
              {isVideo(item.feed.kind) && !isRow ? (
                <span className={styles.play}>
                  <Icon drawing={PLAY} height={15} />
                </span>
              ) : null}
            </Picture>
          ) : null}
          <div className={isRow ? styles.itemTextRow : styles.itemText}>
            <p className={look.cardLabel}>
              {item.feed.name}
              {block.date ? ` · ${fullDay(item.at, language)}` : ''}
            </p>
            <Heading
              level={level}
              below={block.title === '' ? 1 : 2}
              className={cx(look.title, styles.itemTitle)}
            >
              {draw.item(item, styles.itemLink, asPublished(item.title, language))}
            </Heading>
            {block.summary && item.summary ? (
              <p className={styles.itemMore}>{asPublished(item.summary, language)}</p>
            ) : null}
          </div>
        </article>
      )}
    />
  );
};

const Events = (props: Props<EventsBlock<ShownHomeLink>>) => {
  const { block, level, feeds, now, words, draw, language } = props;
  const items = chooseEvents(block, feeds, now);
  const isRow = block.look === 'list';
  if (items.length === 0) {
    return (
      <>
        <BlockTitle block={block} level={level} draw={draw} />
        <p>{written(draw, block.empty, 'empty')}</p>
        <More block={block} feeds={feeds} words={words} draw={draw} />
      </>
    );
  }
  return (
    <FromFeeds
      {...props}
      label={words.events}
      isSquare
      items={items}
      one={(item) => (
        <article className={isRow ? styles.itemRow : cx(onSheet, styles.item)}>
          {isRow || !block.photo ? null : (
            <Picture item={item} draw={draw} className={styles.pictureSquare}>
              <Day at={item.at} language={language} isOver />
            </Picture>
          )}
          {isRow ? <Day at={item.at} language={language} /> : null}
          {isRow && block.photo ? (
            <Picture item={item} draw={draw} className={styles.pictureRowSquare} />
          ) : null}
          <div className={isRow ? styles.itemTextRow : styles.itemText}>
            <p className={look.cardLabel}>
              {weekday(item.at, language)} · {hour(item.at, language)}
            </p>
            <Heading
              level={level}
              below={block.title === '' ? 1 : 2}
              className={cx(look.title, styles.itemTitle)}
            >
              {draw.item(item, styles.itemLink, asPublished(item.title, language))}
            </Heading>
            <p className={styles.itemMore}>
              {item.place === null ? words.noPlace : asPublished(item.place, language)}
            </p>
          </div>
        </article>
      )}
    />
  );
};

const Quotes = ({ block, level, words, draw }: Props<QuotesBlock>) => {
  const columns = inColumns(block.columns);
  const quotes = block.quotes.map(({ text, who, role, image }, index) => {
    const portrait = imageOf(draw, image);
    return (
      <li key={index}>
        <blockquote className={cx(onSheet, styles.quote)}>
          <p className={columns === 1 ? styles.quoteTextAlone : styles.quoteText}>
            «{written(draw, text, `quotes.${index}.text`)}»
          </p>
          <footer className={styles.quoteWho}>
            {/* Whose face it is, is beside it. */}
            {portrait ? <SitePicture image={portrait} alt="" sizes="5.5rem" /> : null}
            <div>
              <b>{written(draw, who, `quotes.${index}.who`)}</b>
              {role === '' ? null : <span>{written(draw, role, `quotes.${index}.role`)}</span>}
              {portrait?.credit ? <small>{credited(portrait.credit, draw.body.link)}</small> : null}
            </div>
          </footer>
        </blockquote>
      </li>
    );
  });
  return (
    <>
      <BlockTitle block={block} level={level} draw={draw} />
      {block.quotes.length <= columns ? (
        <ul className={styles.columns[columns]}>{quotes}</ul>
      ) : (
        <div className={cx(styles.moving[columns], styles.middle)}>
          <Carousel
            label={block.title === '' ? words.quotes : block.title}
            previous={words.previous}
            next={words.next}
            focusable
          >
            {quotes}
          </Carousel>
        </div>
      )}
    </>
  );
};

/** One person, slim enough for ten to go in a row and still be tall. */
const PERSON = {
  width: 16,
  height: 34,
  path: 'M12 2.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6Zm-3 10.3a4.6 4.6 0 0 0-4.6 4.6v6.4c0 .8.6 1.4 1.4 1.4h1.4v8.6c0 1 .8 1.8 1.8 1.8h6c1 0 1.8-.8 1.8-1.8v-8.6h1.4c.8 0 1.4-.6 1.4-1.4v-6.4a4.6 4.6 0 0 0-4.6-4.6Z',
};
/** Between one person and the next. */
const APART = 3;
const everyone = Array.from({ length: PEOPLE }, (_, place) => (
  <path
    key={place}
    transform={`translate(${place * (PERSON.width + APART) - 4} -1.5)`}
    d={PERSON.path}
  />
));

/** A percentage as people, of ten. It says what the figure over it does, so it's only to be seen. */
const People = ({ percentage }: { percentage: number }) => (
  <svg
    viewBox={`0 0 ${PEOPLE * (PERSON.width + APART) - APART} ${PERSON.height}`}
    className={styles.people}
    data-people={percentage}
    aria-hidden
  >
    {everyone}
    {/* One within another shows nothing past its edge. */}
    <svg
      width={filledUpTo(percentage, PERSON.width, APART)}
      height={PERSON.height}
      className={styles.peopleCounted}
    >
      {everyone}
    </svg>
  </svg>
);

const Stats = ({ block, level, draw }: Props<StatsBlock<ShownHomeLink>>) => (
  <>
    <BlockTitle block={block} level={level} draw={draw} />
    <ul className={cx(styles.columns[inColumns(block.columns)], styles.filled)}>
      {block.stats.map(({ figure, text, source }, index) => {
        const percentage = block.people === true ? percentageIn(figure) : undefined;
        return (
          <li key={index} className={styles.stat}>
            <b className={styles.figure}>{written(draw, figure, `stats.${index}.figure`)}</b>
            {percentage === undefined ? null : <People percentage={percentage} />}
            <p className={styles.statText}>{written(draw, text, `stats.${index}.text`)}</p>
            {source === null ? null : (
              <p className={styles.statSource}>
                {draw.link(
                  source.href,
                  look.textLink,
                  written(draw, source.label, `stats.${index}.source.label`),
                  `stats.${index}.source`,
                )}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  </>
);

const Press = ({ block, level, words, draw, isStill }: Props<PressBlock>) => (
  <EndlessLine
    title={
      block.title === '' ? null : (
        <Heading level={level} below={1} className={look.cardLabel}>
          {written(draw, block.title, 'title')}
        </Heading>
      )
    }
    words={words.line}
    isStill={isStill}
  >
    {block.outlets.map(({ name, url, image }, index) => {
      const logo = imageOf(draw, image);
      return (
        <li key={index}>
          {draw.link(
            url,
            styles.outlet,
            logo ? (
              <SitePicture
                image={logo}
                alt={name}
                sizes="12rem"
                className={styles.outletLogo}
                style={outletLogo(logo)}
              />
            ) : (
              written(draw, name, `outlets.${index}.name`)
            ),
            `outlets.${index}`,
          )}
        </li>
      );
    })}
  </EndlessLine>
);

const Letter = ({ block, level, draw }: Props<LetterBlock<ShownHomeLink>>) => (
  <div className={cx(onSheet, styles.letter)}>
    <div>
      <Heading level={level} below={1} className={cx(look.title, styles.title)}>
        {written(draw, block.title, 'title')}
      </Heading>
      {block.text === '' ? null : (
        <p className={styles.letterText}>{written(draw, block.text, 'text')}</p>
      )}
    </div>
    {draw.link(
      block.link.href,
      cx(look.ROOT, styles.buttonHighlighted),
      written(draw, block.link.label, 'link.label'),
      'link',
    )}
  </div>
);

const Text = ({ block, level, draw }: Props<TextBlock>) => (
  <div className={styles.text}>
    <BlockTitle block={block} level={level} draw={draw} />
    <SiteBody
      body={block.body}
      level={block.title === '' ? level : level === 6 ? 6 : ((level + 1) as Level)}
      draw={draw.body}
    />
  </div>
);

const drawn = (props: Props<PlainBlock>): ReactNode => {
  const { block, ...shared } = props;
  switch (block.type) {
    case 'hero':
      return <Hero {...shared} block={block} />;
    case 'cards':
      return <Cards {...shared} block={block} />;
    case 'news':
      return <News {...shared} block={block} />;
    case 'events':
      return <Events {...shared} block={block} />;
    case 'quotes':
      return <Quotes {...shared} block={block} />;
    case 'stats':
      return <Stats {...shared} block={block} />;
    case 'press':
      return <Press {...shared} block={block} />;
    case 'letter':
      return <Letter {...shared} block={block} />;
    case 'text':
      return <Text {...shared} block={block} />;
  }
};

/** Whether a block of feeds has nothing to show nor to say. */
const isBare = ({ block, feeds, now }: Props<PlainBlock>): boolean =>
  (block.type === 'news' && chooseNews(block, feeds).length === 0) ||
  (block.type === 'events' && block.empty === '' && chooseEvents(block, feeds, now).length === 0);

/** One of the home page's blocks but the photos. Nothing, on the site, when it's of feeds that have nothing to show. */
export const HomeBlockView = (props: Props<PlainBlock>) => {
  const { block, draw } = props;
  const isEmpty = isBare(props);
  if (isEmpty && !draw.nothing) {
    return null;
  }
  const inside =
    isEmpty && (block.type === 'news' || block.type === 'events') ? (
      <>
        <BlockTitle block={block} level={props.level} draw={draw} />
        {draw.nothing?.(block)}
      </>
    ) : (
      drawn(props)
    );
  const isOnPhotos = block.onPhotos === true;
  return (
    <section
      className={cx(
        look.ROOT,
        block.type === 'hero' ? styles.hero : styles.block,
        isOnPhotos && styles.onPhotos,
      )}
      lang={block.language}
    >
      {/* Long texts and logos are read on a sheet, whatever is behind. */}
      {isOnPhotos && (block.type === 'text' || block.type === 'press') ? (
        <div className={cx(onSheet, styles.sheetOver)}>{inside}</div>
      ) : (
        inside
      )}
    </section>
  );
};

/** Whether a block writes on what is behind it all the way across, not only at the left or on sheets of its own. */
const writesAcross = (block: PlainBlock): boolean =>
  block.type === 'stats' ||
  block.type === 'news' ||
  block.type === 'events' ||
  ((block.type === 'cards' || block.type === 'quotes') && block.title !== '');

/** Where the opening words end, from the photos' left: they begin where the page does. */
const WORDS_END = 'max(2.25rem, 50% - 32.75rem) + 46rem';
const ACROSS = `linear-gradient(90deg, ${veil(photoVeil.start)}, ${veil(photoVeil.words)})`;
const AT_LEFT = `linear-gradient(90deg, ${veil(photoVeil.start)}, ${veil(photoVeil.words)} calc(${WORDS_END}), ${veil(photoVeil.past)} calc(${WORDS_END} + 14rem))`;

/** Photos, with the blocks over them, which make it as tall as they need. */
export const HomePhotos = ({
  block,
  over,
  isFirst,
  words,
  draw,
  isStill = false,
  shown,
  frame,
  name,
  children,
}: Pick<Shared, 'draw' | 'words'> & {
  block: PhotosBlock;
  /** The blocks over them. */
  over: readonly PlainBlock[];
  /** Whether the page opens with them. */
  isFirst: boolean;
  /** They don't pass by themselves, for whoever is editing them. */
  isStill?: boolean;
  /** Which of them is in sight, while they're edited. */
  shown?: number;
  /** What the editor adds to the whole of it. */
  frame?: Omit<ComponentProps<'div'>, 'children'>;
  /** And over it, last. */
  name?: ReactNode;
  /** The blocks over them, drawn. */
  children: ReactNode;
}) => {
  const photos = block.photos.flatMap(({ image: named, x, y }, index) => {
    const image = imageOf(draw, named);
    return image ? [{ image, x, y, index }] : [];
  });
  const hasBlocks = over.length > 0;
  return (
    <div
      {...frame}
      className={cx(look.ROOT, styles.band, isFirst && styles.bandFirst, frame?.className)}
      data-over={hasBlocks || undefined}
    >
      <Slides
        slides={photos.map(({ image, x, y }, place) => ({
          picture: (
            <SitePicture
              image={image}
              sizes="100vw"
              isFirst={isFirst && place === 0}
              className={styles.bandPhoto}
              style={{ objectPosition: `${x}% ${y}%` }}
            />
          ),
          credit: image.credit && credited(image.credit, draw.body.link),
        }))}
        seconds={block.seconds}
        isStill={isStill}
        shown={Math.max(
          0,
          photos.findIndex(({ index }) => index === shown),
        )}
        words={words.photos}
      >
        {hasBlocks ? (
          <div
            className={styles.veil}
            style={{ background: over.some(writesAcross) ? ACROSS : AT_LEFT }}
          />
        ) : null}
        <div className={styles.over}>{children}</div>
      </Slides>
      {name}
    </div>
  );
};

/** The whole home page: its blocks one under another, those over photos on them. */
export const HomeBlocks = ({
  blocks,
  inSpanish,
  ...shared
}: Shared & {
  blocks: readonly ShownHomeBlock[];
  /** The same of a block that is in Spanish still, where the page is in another language. */
  inSpanish?: InOneLanguage;
}) =>
  homeBands(blocks).map(({ photos, blocks: over }) => {
    const views = over.map(({ block, index }) => (
      <HomeBlockView
        key={index}
        {...shared}
        {...(block.language === 'es' && inSpanish)}
        block={block}
      />
    ));
    return photos === undefined ? (
      views
    ) : (
      <HomePhotos
        key={photos.index}
        block={photos.block}
        over={over.map(({ block }) => block)}
        isFirst={photos.index === 0}
        words={shared.words}
        draw={shared.draw}
      >
        {views}
      </HomePhotos>
    );
  });
