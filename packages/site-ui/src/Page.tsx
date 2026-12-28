import type { ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

const styles = {
  /** What is on the paper, over the sheet; its title grows with the room there is, a preview's too. */
  head: css({ containerType: 'inline-size', pb: { base: '6', md: '8' } }),
  title: css({
    'p + &': { mt: '2' },
    fontSize: 'clamp(2.2rem, 7cqw, 4.2rem)',
    lineHeight: '1.04',
  }),
  lead: css({ mt: '4', maxW: '42rem', fontSize: '1.15rem' }),
  meta: css({ mt: '3', fontSize: '0.9rem' }),
  /** A white sheet with a thin rule. */
  sheet: css({ bg: 'surface', border: '1px solid', borderColor: 'border', borderRadius: '2xl' }),
  /** One to read: as wide as a line that reads well. */
  toRead: css({ maxW: 'sheet' }),
  /** One to look through: as wide as the header; its text keeps the lines of one to read. */
  toLookThrough: css({ '& p, & ol, & ul:not([data-block])': { maxW: '46rem' } }),
  room: css({ px: { base: '5', md: '14' }, py: { base: '6', md: '10' } }),
  roomWide: css({ px: { base: '4', md: '8' }, py: { base: '5', md: '8' } }),
  roomNarrow: css({ px: '4', py: '5' }),
};

/**
 * A page of the site's: on the paper, its section, its title and what it is about; and on a sheet, its text (Body.tsx).
 * The sheet is as wide as a text to read, or, for what is looked through, such as the doubts, as the header.
 */
export const SitePage = ({
  label,
  title,
  lead,
  meta,
  level = 1,
  narrow = false,
  wide = false,
  children,
}: {
  /** What is over the title: the section the page is in. Nothing for one in none: the site's name is in the header. */
  label?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** When something happened and who wrote it, an article's. */
  meta?: ReactNode;
  level?: Level;
  /** With a phone's margins, whatever the window's width. */
  narrow?: boolean;
  /** To look through, not to read. */
  wide?: boolean;
  children: ReactNode;
}) => (
  <article className={look.ROOT}>
    <header className={styles.head}>
      {label ? <p className={look.cardLabel}>{label}</p> : null}
      <Heading level={level} className={cx(look.title, styles.title)}>
        {title}
      </Heading>
      {lead ? <p className={styles.lead}>{lead}</p> : null}
      {meta ? <p className={styles.meta}>{meta}</p> : null}
    </header>
    <div
      className={cx(
        styles.sheet,
        wide ? styles.toLookThrough : styles.toRead,
        narrow ? styles.roomNarrow : wide ? styles.roomWide : styles.room,
      )}
    >
      {children}
    </div>
  </article>
);
