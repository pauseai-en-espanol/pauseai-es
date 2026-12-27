import { css } from '@styled-system/css';
import Link from 'next/link';

import type { IndexEntry } from '@/backoffice/client';

import { kicker } from '@/ui/styles';

const styles = {
  list: css({
    listStyle: 'none',
    display: 'grid',
    gridTemplateColumns: { base: '1fr', sm: 'repeat(2, 1fr)' },
    gap: '4',
    my: '8',
    // The last of an odd number fills its row.
    '& > :last-child:nth-child(odd)': { gridColumn: '1 / -1' },
  }),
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
  title: css({ mt: '2', fontSize: '1.5rem' }),
  // The whole card is the link's, whose name stays the title.
  link: css({
    color: 'text',
    textDecoration: 'none',
    _after: { content: '""', position: 'absolute', inset: '0' },
  }),
  description: css({ mt: '3', color: 'muted' }),
};

/** The published pages right under this one's address (content spec §4, `subpaginas`), as cards, in the order given. */
export const Subpages = ({ pages }: { pages: readonly IndexEntry[] }) =>
  pages.length === 0 ? null : (
    <ul className={styles.list} data-block>
      {pages.map((page, index) => (
        <li key={page.path} className={styles.card}>
          <p className={kicker} aria-hidden>
            {String(index + 1).padStart(2, '0')}
          </p>
          <h2 className={styles.title}>
            <Link href={page.path} className={styles.link}>
              {page.title}
            </Link>
          </h2>
          {page.description ? <p className={styles.description}>{page.description}</p> : null}
        </li>
      ))}
    </ul>
  );
