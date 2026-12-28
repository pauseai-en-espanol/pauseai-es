import type { ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

const styles = {
  /** A white sheet with a thin rule, as wide as a line that reads well. */
  sheet: css({
    maxW: 'sheet',
    mx: 'auto',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    overflow: 'hidden',
  }),
  /** The sheet's dark band, with its title. */
  band: css({ bg: 'text', color: 'surface', '& :focus-visible': { outlineColor: 'brand' } }),
  room: css({ px: { base: '5', md: '14' }, py: { base: '6', md: '10' } }),
  roomNarrow: css({ px: '5', py: '6' }),
  title: css({
    'p + &': { mt: '2' },
    fontSize: 'clamp(1.9rem, 4.6vw, 3.2rem)',
    lineHeight: '1.08',
  }),
  titleNarrow: css({ 'p + &': { mt: '2' }, fontSize: '1.9rem', lineHeight: '1.08' }),
  lead: css({ mt: '3' }),
  /** A page to look through: its title on the paper, and its sheet as wide as the header. */
  open: css({ containerType: 'inline-size', pb: { base: '6', md: '8' } }),
  openTitle: css({
    'p + &': { mt: '2' },
    fontSize: 'clamp(2.4rem, 7cqw, 4.6rem)',
    lineHeight: '1.02',
  }),
  openLead: css({ mt: '4', maxW: '42rem', fontSize: '1.15rem' }),
  wide: css({
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    // Its text keeps the lines of a page to read.
    '& p, & ol, & ul:not([data-block])': { maxW: '46rem' },
  }),
  wideRoom: css({ px: { base: '4', md: '8' }, py: { base: '5', md: '8' } }),
  wideRoomNarrow: css({ px: '4', py: '5' }),
  meta: css({ mt: '3', fontSize: '0.9rem' }),
};

/**
 * A page of the site's: the dark band with its section, its title and what it is about, and its text (Body.tsx). One to
 * look through instead of read, such as the doubts', has no band: its title is on the paper and its sheet is wide.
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
  /** With a phone's margins and type, whatever the window's width. */
  narrow?: boolean;
  /** To look through, not to read. */
  wide?: boolean;
  children: ReactNode;
}) => {
  if (wide) {
    return (
      <article className={look.ROOT}>
        <header className={styles.open}>
          {label ? <p className={look.cardLabel}>{label}</p> : null}
          <Heading level={level} className={cx(look.title, styles.openTitle)}>
            {title}
          </Heading>
          {lead ? <p className={styles.openLead}>{lead}</p> : null}
          {meta ? <p className={styles.meta}>{meta}</p> : null}
        </header>
        <div className={cx(styles.wide, narrow ? styles.wideRoomNarrow : styles.wideRoom)}>
          {children}
        </div>
      </article>
    );
  }
  const room = narrow ? styles.roomNarrow : styles.room;
  return (
    <article className={cx(look.ROOT, styles.sheet)}>
      <header className={cx(styles.band, room)}>
        {label ? <p className={look.pageLabel}>{label}</p> : null}
        <Heading
          level={level}
          className={cx(look.title, narrow ? styles.titleNarrow : styles.title)}
        >
          {title}
        </Heading>
        {lead ? <p className={styles.lead}>{lead}</p> : null}
        {meta ? <p className={styles.meta}>{meta}</p> : null}
      </header>
      <div className={room}>{children}</div>
    </article>
  );
};
