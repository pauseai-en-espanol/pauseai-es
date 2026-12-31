import { type ReactNode, useId } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

/** Room for a text and its index beside it: with less, the text is alone. */
const BESIDE = '@container (min-width: 54rem)';

const styles = {
  /** What its parts are placed by: the room there is, a preview's too, and not the window's. */
  page: css({ containerType: 'inline-size' }),
  /** One to read: as wide as a line that reads well, in the middle. */
  toRead: css({ maxW: 'sheet', mx: 'auto' }),
  /** With an index, as wide as the header where both fit. */
  indexed: css({ [BESIDE]: { maxW: 'none' } }),
  beside: css({
    [BESIDE]: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, {sizes.sheet}) minmax(13rem, 1fr)',
      columnGap: '9',
      alignItems: 'start',
    },
  }),
  /** The index goes along with whoever reads, under the sticky header; one longer than the screen has its own scroll. */
  index: css({
    display: 'none',
    [BESIDE]: {
      display: 'block',
      gridColumn: '2',
      gridRow: '1',
      position: 'sticky',
      top: '7rem',
      maxH: 'calc(100vh - 8rem)',
      overflowY: 'auto',
      borderLeft: '3px solid',
      borderLeftColor: 'brand',
      pl: '4',
      pr: '1',
      py: '1',
      fontSize: '0.95rem',
      lineHeight: '1.35',
    },
    '& ul': { listStyle: 'none', m: '0', p: '0' },
    '& li': { mt: '2.5', textWrap: 'balance' },
  }),
  /** What is on the paper, over the sheet; its title grows with the room there is, a preview's too. */
  head: css({ containerType: 'inline-size', pb: { base: '6', md: '8' } }),
  title: css({
    'p + &': { mt: '2' },
    fontSize: 'clamp(2.2rem, 7cqw, 4.2rem)',
    lineHeight: '1.04',
  }),
  /** What the page starts with, over its text and as wide as it all: a scene. */
  opening: css({ mb: { base: '6', md: '8' } }),
  lead: css({ mt: '4', maxW: '42rem', fontSize: '1.15rem' }),
  meta: css({ mt: '3', fontSize: '0.9rem' }),
  /** A white sheet with a thin rule. */
  sheet: css({ bg: 'surface', border: '1px solid', borderColor: 'border', borderRadius: '2xl' }),
  /** One to look through: as wide as the header; its text keeps the lines of one to read. */
  toLookThrough: css({ '& p, & ol, & ul:not([data-block])': { maxW: '46rem' } }),
  room: css({ px: { base: '5', md: '14' }, py: { base: '6', md: '10' } }),
  roomWide: css({ px: { base: '4', md: '8' }, py: { base: '5', md: '8' } }),
  roomNarrow: css({ px: '4', py: '5' }),
};

/** The parts of a page, to go straight to one: `sections` as `indexOf` gives them (@backoffice/domain/content). */
export interface PageIndex {
  title: string;
  sections: readonly { anchor: string; title: string }[];
  /** As the body's own links are drawn (BodyDraw). */
  link: (href: string, className: string, children: ReactNode) => ReactNode;
}

/** Before the text for whoever goes by the keyboard or listens, though it's seen beside it. */
const Index = ({ title, sections, link }: PageIndex) => {
  const id = useId();
  return (
    <nav aria-labelledby={id} className={styles.index}>
      <p id={id} className={look.cardLabel}>
        {title}
      </p>
      <ul>
        {sections.map((section) => (
          <li key={section.anchor}>{link(`#${section.anchor}`, look.textLink, section.title)}</li>
        ))}
      </ul>
    </nav>
  );
};

/**
 * A page of the site's: on the paper, its section, its title and what it is about; and on a sheet, its text (Body.tsx).
 * The sheet is as wide as a text to read, with the page's index beside it where there's one and room for it; or, for
 * what is looked through, such as the doubts, as the header.
 */
export const SitePage = ({
  label,
  title,
  lead,
  meta,
  made,
  level = 1,
  narrow = false,
  wide = false,
  index,
  opening,
  children,
}: {
  /** What is over the title: the section the page is in. Nothing for one in none: the site's name is in the header. */
  label?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** When something happened and who wrote it, an article's. */
  meta?: ReactNode;
  /** How its text was made (Made.tsx). */
  made?: ReactNode;
  level?: Level;
  /** With a phone's margins, whatever the window's width. */
  narrow?: boolean;
  /** To look through, not to read. */
  wide?: boolean;
  /** Its parts, where there are some to choose from. */
  index?: PageIndex;
  /** What its text starts with, where it has something as wide as the page: its scene (layers.ts, `hasOpening`). */
  opening?: ReactNode;
  children: ReactNode;
}) => {
  const isIndexed = index !== undefined && index.sections.length > 0;
  return (
    <article className={cx(look.ROOT, styles.page)}>
      <div className={cx(!wide && styles.toRead, isIndexed && styles.indexed)}>
        <header className={styles.head}>
          {label ? <p className={look.cardLabel}>{label}</p> : null}
          <Heading level={level} className={cx(look.title, styles.title)}>
            {title}
          </Heading>
          {lead ? <p className={styles.lead}>{lead}</p> : null}
          {meta ? <p className={styles.meta}>{meta}</p> : null}
          {made}
        </header>
        {opening ? <div className={styles.opening}>{opening}</div> : null}
        <div className={isIndexed ? styles.beside : undefined}>
          {isIndexed ? <Index {...index} /> : null}
          <div
            className={cx(
              styles.sheet,
              wide && styles.toLookThrough,
              narrow ? styles.roomNarrow : wide ? styles.roomWide : styles.room,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </article>
  );
};
