import type { ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { type BodyDraw, type BodyNode, SiteBody } from './Body.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

const styles = {
  answer: css({ fontSize: '1.2rem', lineHeight: '1.55' }),
  more: css({ mt: '6' }),
  part: css({ mt: '10', pt: '6', borderTop: '1px solid', borderTopColor: 'border' }),
  title: css({ mb: '3', fontSize: '1.25rem', lineHeight: '1.2' }),
  sources: css({ fontSize: '0.95rem', '& li': { overflowWrap: 'anywhere' } }),
  others: css({
    listStyle: 'none',
    '& > li': { borderTop: '1px solid', borderTopColor: 'border' },
    '& > li:first-child': { borderTop: '0' },
    '& > li > *': { display: 'block', py: '3' },
  }),
  all: css({ mt: '4' }),
};

/**
 * What a page says (content spec §4, §3d), within its sheet (Page.tsx), whose title is over it: its short answer, if it
 * has one; its body; its sources; and the other pages of its theme. One with nothing but its body is its body.
 */
export const SiteText = ({
  answer,
  sources,
  level = 1,
  narrow = false,
  draw,
  others = [],
  all,
  words,
  children,
}: {
  /** As it's written, or parsed already; none for a page that has none. */
  answer: string | BodyNode | null;
  sources: string | BodyNode | null;
  /** The page's title's level. */
  level?: Level;
  narrow?: boolean;
  draw: BodyDraw;
  /** Links to the other pages of its theme. */
  others?: readonly { path: string; link: ReactNode }[];
  /** The link to the section, where it's one to go back to. */
  all?: ReactNode;
  words: { sources: string; others: string };
  /** Its body (Body.tsx); none for one without. */
  children: ReactNode;
}) => {
  const text = { level, narrow, draw };
  const heading = (title: string) => (
    <Heading level={level} below={1} className={cx(look.title, styles.title)}>
      {title}
    </Heading>
  );
  return (
    <div className={look.ROOT}>
      {answer === null ? null : (
        <div className={styles.answer}>
          <SiteBody body={answer} {...text} />
        </div>
      )}
      {children ? (
        <div className={answer === null ? undefined : styles.more}>{children}</div>
      ) : null}
      {sources === null ? null : (
        <section className={styles.part}>
          {heading(words.sources)}
          <div className={styles.sources}>
            <SiteBody body={sources} {...text} />
          </div>
        </section>
      )}
      {others.length === 0 && !all ? null : (
        <section className={styles.part}>
          {others.length === 0 ? null : (
            <>
              {heading(words.others)}
              <ul className={styles.others}>
                {others.map(({ path, link }) => (
                  <li key={path}>{link}</li>
                ))}
              </ul>
            </>
          )}
          {all ? <p className={styles.all}>{all}</p> : null}
        </section>
      )}
    </div>
  );
};
