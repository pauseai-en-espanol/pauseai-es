'use client';

import type { ShownDoubt } from '@backoffice/domain/doubts';
import type { ReactNode } from 'react';

import { byTheme, searchDoubts } from '@backoffice/domain/doubts';
import { useEffect, useId, useRef, useState } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import * as look from './look.js';

const button = {
  minH: '44px',
  px: '4',
  py: '1.5',
  border: '1px solid',
  borderColor: 'border',
  borderRadius: 'lg',
  bg: 'surface',
  color: 'text',
  fontWeight: '700',
  fontSize: '0.95rem',
  textAlign: 'left',
  cursor: 'pointer',
  _hover: { borderColor: 'text' },
} as const;

const styles = {
  controls: css({
    p: { base: '4', md: '5' },
    bg: 'background',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'xl',
  }),
  label: css({ display: 'block', mb: '1.5', fontWeight: '700' }),
  line: css({ display: 'flex', flexWrap: 'wrap', gap: '2' }),
  input: css({
    flex: '1 1 14rem',
    minW: '0',
    minH: '48px',
    px: '3',
    bg: 'surface',
    color: 'text',
    border: '1px solid',
    // An edge that shows what can be written in: 3:1 at least.
    borderColor: 'muted',
    borderRadius: 'lg',
    fontSize: '1rem',
  }),
  random: css({ ...button, minH: '48px', bg: 'brand', borderColor: 'brandEdge' }),
  themes: css({ display: 'flex', flexWrap: 'wrap', gap: '2', mt: '4' }),
  theme: css({
    ...button,
    '&[aria-pressed=true]': { bg: 'text', borderColor: 'text', color: 'surface' },
  }),
  count: css({ mt: '5', color: 'muted', fontSize: '0.95rem' }),
  group: css({ mt: '8' }),
  groupTitle: css({ fontSize: '1.5rem', lineHeight: '1.15' }),
  list: css({ listStyle: 'none', mt: '2' }),
  row: css({
    borderBottom: '1px solid',
    borderBottomColor: 'border',
    '& details[open] [data-down]': { display: 'none' },
  }),
  summary: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    gap: '3',
    alignItems: 'center',
    py: '4',
    cursor: 'pointer',
    listStyle: 'none',
    '&::-webkit-details-marker': { display: 'none' },
    _hover: { '& [data-mark]': { bg: 'brand', borderColor: 'brandEdge' } },
  }),
  question: css({ fontSize: '1.2rem', lineHeight: '1.25' }),
  claim: css({ mt: '1', color: 'muted', fontSize: '0.95rem' }),
  /** A plus, a minus once it's open. */
  mark: css({
    display: 'grid',
    placeItems: 'center',
    w: '36px',
    h: '36px',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'full',
    '& path': { fill: 'none', stroke: 'text', strokeWidth: '2.5px', strokeLinecap: 'round' },
  }),
  answer: css({ pb: '5', pr: { base: '0', md: '12' } }),
  link: css({ mt: '3' }),
};

/** A doubt as it's listed: what it says, for the search, and what is drawn of it. */
export interface ListedDoubt extends Omit<ShownDoubt, 'hasMore'> {
  /** The short answer, drawn. */
  drawn: ReactNode;
  /** The link to its page, with its sources and the rest of its answer. */
  link: ReactNode;
  /** What its question ends with. Nothing on the site. */
  mark?: ReactNode;
}

export interface DoubtsWords {
  search: string;
  random: string;
  /** What the themes' buttons are, to a screen reader. */
  themes: string;
  all: string;
  one: string;
  /** With `{count}`. */
  many: string;
  none: string;
  /** With `{claim}`. */
  claim: string;
}

/**
 * Every doubt, to look through (content spec §3d, `dudas`): by theme, by its words, or one at random. Each opens where
 * it is, with its short answer. Without scripts they are all there and open all the same.
 */
export const SiteDoubts = ({
  doubts,
  themes,
  level = 1,
  words,
}: {
  doubts: readonly ListedDoubt[];
  /** The order of the themes, as the block gives it. */
  themes: string | null | undefined;
  /** The page's title's level: a theme's is one below. */
  level?: Level;
  words: DoubtsWords;
}) => {
  const root = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<string>();
  /** The one drawn at random, and which draw it was: the same one may come out again. */
  const [drawn, setDrawn] = useState<{ path: string; turn: number }>();
  const seen = useRef(new Set<string>());

  const groups = byTheme(doubts, themes);
  const found = searchDoubts(doubts, query);
  const shown = groups.filter((group) => theme === undefined || group.theme === theme);
  const count = found?.length ?? shown.reduce((sum, group) => sum + group.doubts.length, 0);

  // After the list has them all again: the one that came out opens, and the reader is taken to it.
  useEffect(() => {
    if (drawn === undefined) {
      return;
    }
    for (const details of root.current?.querySelectorAll<HTMLDetailsElement>('details') ?? []) {
      details.open = details.dataset.path === drawn.path;
      if (details.open) {
        details.querySelector('summary')?.focus({ preventScroll: true });
        details.scrollIntoView({ block: 'center' });
      }
    }
  }, [drawn]);

  /** Any, but none again until they have all come out. */
  const drawOne = () => {
    let left = doubts.filter(({ path }) => !seen.current.has(path));
    if (left.length === 0) {
      seen.current.clear();
      left = doubts.filter(({ path }) => path !== drawn?.path || doubts.length === 1);
    }
    const one = left[Math.floor(Math.random() * left.length)];
    if (one) {
      seen.current.add(one.path);
      setQuery('');
      setTheme(undefined);
      setDrawn({ path: one.path, turn: (drawn?.turn ?? 0) + 1 });
    }
  };

  const row = (doubt: ListedDoubt, below: number, isAlone: boolean) => (
    <li key={doubt.path} className={styles.row}>
      <details data-path={doubt.path}>
        <summary className={styles.summary}>
          <span>
            {isAlone ? <span className={look.cardLabel}>{doubt.theme}</span> : null}
            <Heading level={level} below={below} className={cx(look.title, styles.question)}>
              {doubt.title}
            </Heading>
            {doubt.claim === null ? null : (
              <span className={styles.claim}>{words.claim.replace('{claim}', doubt.claim)}</span>
            )}
            {doubt.mark}
          </span>
          <span className={styles.mark} data-mark aria-hidden>
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path d="M3 8h10" />
              <path d="M8 3v10" data-down />
            </svg>
          </span>
        </summary>
        <div className={styles.answer}>
          {doubt.drawn}
          <p className={styles.link}>{doubt.link}</p>
        </div>
      </details>
    </li>
  );

  return (
    <div ref={root} className={look.ROOT}>
      <div className={styles.controls} role="search" aria-label={words.search}>
        <label className={styles.label} htmlFor={inputId}>
          {words.search}
        </label>
        <div className={styles.line}>
          <input
            id={inputId}
            type="search"
            className={styles.input}
            value={query}
            autoComplete="off"
            // The list follows the typing: there's nothing to send, not even a form this is shown in.
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
              }
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setTheme(undefined);
            }}
          />
          <button type="button" className={styles.random} onClick={drawOne}>
            {words.random}
          </button>
        </div>
        {groups.length < 2 ? null : (
          <div className={styles.themes} role="group" aria-label={words.themes}>
            {[undefined, ...groups.map((group) => group.theme)].map((one) => (
              <button
                key={one ?? ''}
                type="button"
                className={styles.theme}
                aria-pressed={found === undefined && theme === one}
                onClick={() => {
                  setTheme(one);
                  setQuery('');
                }}
              >
                {one ?? words.all}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className={styles.count} role="status">
        {count === 0
          ? words.none
          : count === 1
            ? words.one
            : words.many.replace('{count}', String(count))}
      </p>
      {found ? (
        <ul className={styles.list} data-block>
          {found.map((doubt) => row(doubt, 1, true))}
        </ul>
      ) : (
        shown.map((group) => (
          <section key={group.theme} className={styles.group}>
            <Heading level={level} below={1} className={cx(look.title, styles.groupTitle)}>
              {group.theme}
            </Heading>
            <ul className={styles.list} data-block>
              {group.doubts.map((doubt) => row(doubt, 2, false))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
};
