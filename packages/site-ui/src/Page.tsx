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
    mt: '2',
    fontSize: 'clamp(1.9rem, 4.6vw, 3.2rem)',
    lineHeight: '1.08',
  }),
  titleNarrow: css({ mt: '2', fontSize: '1.9rem', lineHeight: '1.08' }),
  lead: css({ mt: '3' }),
  meta: css({ mt: '3', fontSize: '0.9rem' }),
};

/** A page of the site's: the dark band with its section, its title and what it is about, and its text (Body.tsx). */
export const SitePage = ({
  label,
  title,
  lead,
  meta,
  level = 1,
  narrow = false,
  children,
}: {
  /** What is over the title: the section the page is in, or the site's name. */
  label: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** When something happened and who wrote it, an article's. */
  meta?: ReactNode;
  level?: Level;
  /** With a phone's margins and type, whatever the window's width. */
  narrow?: boolean;
  children: ReactNode;
}) => {
  const room = narrow ? styles.roomNarrow : styles.room;
  return (
    <article className={cx(look.ROOT, styles.sheet)}>
      <header className={cx(styles.band, room)}>
        <p className={look.pageLabel}>{label}</p>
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
