import type { PageCover } from '@backoffice/domain/images';
import type { ReactNode } from 'react';

import { byTheme } from '@backoffice/domain/section-pages';

import type { ImageSource } from './images.js';

import { css, cx } from '../styled-system/css/index.js';
import { photoVeil, veil } from './colors.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';
import { Mark } from './Mark.js';
import { Picture } from './Picture.js';

const list = {
  listStyle: 'none',
  display: 'grid',
  gap: '4',
  my: '8',
} as const;
/** A card that has a row for itself: its cover beside its words, which over them would fill the screen. */
const beside = {
  flexDirection: 'row',
  '& > [data-cover]': { w: '40%', aspectRatio: 'auto', minH: '12rem' },
} as const;
const styles = {
  list: css({
    ...list,
    gridTemplateColumns: { base: '1fr', sm: 'repeat(2, 1fr)' },
    // The last of an odd number fills its row.
    '& > :last-child:nth-child(odd)': { gridColumn: '1 / -1', sm: beside },
  }),
  /** Where they fill rows of three. */
  listOfThrees: css({
    ...list,
    gridTemplateColumns: { base: '1fr', lg: 'repeat(3, 1fr)' },
    '& > li': { smToLg: beside },
  }),
  listNarrow: css({ ...list, gridTemplateColumns: '1fr' }),
  card: css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    h: 'full',
    bg: 'background',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    _hover: { borderColor: 'text' },
    _motionSafe: { '& img': { transition: 'transform 0.3s' }, '&:hover img': { scale: '1.03' } },
  }),
  words: css({ flex: '1', p: '6' }),
  cover: css({
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    flex: 'none',
    w: 'full',
    aspectRatio: '3 / 2',
    overflow: 'hidden',
    bg: 'subtle',
    '& img': { position: 'absolute', inset: '0', w: 'full', h: 'full', objectFit: 'cover' },
  }),
  credit: css({
    position: 'absolute',
    insetInlineEnd: '0',
    bottom: '0',
    maxW: 'full',
    px: '2',
    py: '0.5',
    color: 'surface',
    fontSize: '0.75rem',
    lineHeight: '1.4',
  }),
  title: css({ mt: '2', fontSize: '1.5rem', lineHeight: '1.1' }),
  // The whole card is the link's, whose name stays the title.
  link: css({
    color: 'text',
    textDecoration: 'none',
    _hover: { color: 'text' },
    _after: { content: '""', position: 'absolute', inset: '0' },
  }),
  description: css({ mt: '3', color: 'muted' }),
  theme: css({ mt: '10', fontSize: '1.45rem', lineHeight: '1.2', '& + [data-block]': { mt: '4' } }),
};

export interface CardPage {
  path: string;
  title: string;
  description: string | null;
  /** The language it's in, where it isn't the one it's shown among. */
  language?: string;
  /** Its picture, and the point of it that stays in sight. */
  cover?: (ImageSource & Pick<PageCover, 'x' | 'y'>) | null;
}

/** One in a section, under one of its themes or none. */
export interface SectionCard extends CardPage {
  theme: string | null;
  /** Its theme's place among the section's. */
  position: number | null;
  /** The language its theme is in, where it isn't the one it's shown among. */
  themeLanguage?: string;
}

/** A page's cover over its words, or the brand's mark for one without beside others that have it. */
const Cover = ({ cover, sizes }: { cover: CardPage['cover']; sizes: string }) => (
  <div className={styles.cover} data-cover>
    {cover ? (
      <>
        {/* Its page's title is the card's name: it says nothing else to whoever can't see it. */}
        <Picture
          image={cover}
          alt=""
          sizes={sizes}
          style={{ objectPosition: `${cover.x}% ${cover.y}%` }}
        />
        {cover.credit ? (
          <p className={styles.credit} style={{ background: veil(photoVeil.credit) }}>
            {cover.credit.text}
          </p>
        ) : null}
      </>
    ) : (
      <Mark width={96} />
    )}
  </div>
);

interface Drawn<T> {
  /** The level of the title they're under: theirs is one below, or two where a theme's name is between. */
  level?: Level;
  narrow?: boolean;
  /** A card's title, which leads to its page. */
  link: (page: T, className: string) => ReactNode;
  /** What a card ends with. Nothing on the site. */
  after?: (page: T, index: number) => ReactNode;
}

/** Pages as numbered cards, in the order given. */
const Cards = <T extends CardPage>({
  pages,
  from = 0,
  hasCovers,
  isUnderTheme = false,
  level = 1,
  narrow = false,
  link,
  after,
}: Drawn<T> & {
  pages: readonly T[];
  /** Whether their theme's name is over them: their titles are then under it. */
  isUnderTheme?: boolean;
  /** How many go before them. */
  from?: number;
  hasCovers: boolean;
}) => {
  const isOfThrees = pages.length % 3 === 0;
  const sizes = narrow
    ? '24rem'
    : isOfThrees
      ? '(min-width: 64em) 24rem, (min-width: 40em) 40vw, 100vw'
      : '(min-width: 40em) 36rem, 100vw';
  return (
    <ul
      className={narrow ? styles.listNarrow : isOfThrees ? styles.listOfThrees : styles.list}
      data-block
    >
      {pages.map((page, index) => (
        <li key={page.path} className={styles.card} lang={page.language}>
          {hasCovers ? <Cover cover={page.cover} sizes={sizes} /> : null}
          <div className={styles.words}>
            <p className={look.cardLabel} aria-hidden>
              {String(from + index + 1).padStart(2, '0')}
            </p>
            <Heading
              level={level}
              below={isUnderTheme ? 2 : 1}
              className={cx(look.title, styles.title)}
            >
              {link(page, styles.link)}
            </Heading>
            {page.description ? <p className={styles.description}>{page.description}</p> : null}
            {after?.(page, from + index)}
          </div>
        </li>
      ))}
    </ul>
  );
};

/**
 * The pages of a section, as numbered cards in the order given (content spec §4, `subpaginas`); under its themes' names,
 * each theme's together, where it has them.
 */
export const SiteCards = <T extends SectionCard>({
  pages,
  level = 1,
  other,
  ...drawn
}: Drawn<T> & {
  pages: readonly T[];
  /** What those under no theme are, where others have one. */
  other: string;
}) => {
  const groups = byTheme(pages);
  const hasCovers = pages.some(({ cover }) => cover);
  if (groups.every(({ theme }) => theme === null)) {
    return <Cards pages={pages} level={level} hasCovers={hasCovers} {...drawn} />;
  }
  return groups.map(({ theme, pages: own }, index) => (
    <section key={theme ?? ''}>
      <Heading level={level} below={1} className={cx(look.title, styles.theme)}>
        <span lang={own[0]?.themeLanguage}>{theme ?? other}</span>
      </Heading>
      <Cards
        pages={own}
        from={groups.slice(0, index).reduce((sum, group) => sum + group.pages.length, 0)}
        level={level}
        isUnderTheme
        hasCovers={hasCovers}
        {...drawn}
      />
    </section>
  ));
};
