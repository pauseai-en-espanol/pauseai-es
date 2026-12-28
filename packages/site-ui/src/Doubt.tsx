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

const isEmpty = (body: string | BodyNode): boolean =>
  typeof body === 'string' ? body.trim() === '' : (body.children ?? []).length === 0;

/**
 * What a doubt's page says (content spec §3d), within the page's sheet (Page.tsx), whose title is the question: the
 * short answer, the long one if there is one, the sources, and the other doubts of its theme.
 */
export const SiteDoubt = ({
  doubt,
  body,
  level = 1,
  narrow = false,
  anchors = false,
  draw,
  others,
  all,
  words,
}: {
  /** Each as it's written, or parsed already. */
  doubt: { answer: string | BodyNode; sources: string | BodyNode | null };
  /** The long answer; empty for none. */
  body: string | BodyNode;
  /** The question's level. */
  level?: Level;
  narrow?: boolean;
  /** Whether the long answer's headings have an address in the page (Body.tsx). */
  anchors?: boolean;
  draw: BodyDraw;
  /** Links to the other doubts of its theme. */
  others: readonly { path: string; link: ReactNode }[];
  /** The link to the page that has them all; none where there's no such page. */
  all?: ReactNode;
  words: { sources: string; others: string };
}) => {
  const text = { level, narrow, draw };
  const heading = (words: string) => (
    <Heading level={level} below={1} className={cx(look.title, styles.title)}>
      {words}
    </Heading>
  );
  return (
    <div className={look.ROOT}>
      <div className={styles.answer}>
        <SiteBody body={doubt.answer} {...text} />
      </div>
      {isEmpty(body) ? null : (
        <div className={styles.more}>
          <SiteBody body={body} anchors={anchors} {...text} />
        </div>
      )}
      {doubt.sources === null ? null : (
        <section className={styles.part}>
          {heading(words.sources)}
          <div className={styles.sources}>
            <SiteBody body={doubt.sources} {...text} />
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
