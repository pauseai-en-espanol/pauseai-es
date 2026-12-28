import type { ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

const list = {
  listStyle: 'none',
  display: 'grid',
  gap: '4',
  my: '8',
} as const;
const styles = {
  list: css({
    ...list,
    gridTemplateColumns: { base: '1fr', sm: 'repeat(2, 1fr)' },
    // The last of an odd number fills its row.
    '& > :last-child:nth-child(odd)': { gridColumn: '1 / -1' },
  }),
  /** Where they fill rows of three. */
  listOfThrees: css({
    ...list,
    gridTemplateColumns: { base: '1fr', lg: 'repeat(3, 1fr)' },
  }),
  listNarrow: css({ ...list, gridTemplateColumns: '1fr' }),
  card: css({
    position: 'relative',
    h: 'full',
    bg: 'background',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    p: '6',
    _hover: { borderColor: 'text' },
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
};

export interface CardPage {
  path: string;
  title: string;
  description: string | null;
}

/** The pages of a section, as numbered cards in the order given (content spec §4, `subpaginas`). */
export const SiteCards = <T extends CardPage>({
  pages,
  level = 2,
  narrow = false,
  link,
  after,
}: {
  pages: readonly T[];
  /** Their titles' level. */
  level?: Level;
  narrow?: boolean;
  /** A card's title, which leads to its page. */
  link: (page: T, className: string) => ReactNode;
  /** What a card ends with. Nothing on the site. */
  after?: (page: T, index: number) => ReactNode;
}) => (
  <ul
    className={
      narrow ? styles.listNarrow : pages.length % 3 === 0 ? styles.listOfThrees : styles.list
    }
    data-block
  >
    {pages.map((page, index) => (
      <li key={page.path} className={styles.card}>
        <p className={look.cardLabel} aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </p>
        <Heading level={level} className={cx(look.title, styles.title)}>
          {link(page, styles.link)}
        </Heading>
        {page.description ? <p className={styles.description}>{page.description}</p> : null}
        {after?.(page, index)}
      </li>
    ))}
  </ul>
);
