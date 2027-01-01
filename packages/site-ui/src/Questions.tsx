'use client';

import type { SectionPage } from '@backoffice/domain/section-pages';
import type { ReactNode } from 'react';

import { byTheme, searchQuestions } from '@backoffice/domain/section-pages';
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
  random: css({ ...button, minH: '48px' }),
  themes: css({ display: 'flex', flexWrap: 'wrap', gap: '2', mt: '3' }),
  theme: css({
    ...button,
    px: '3.5',
    borderRadius: 'full',
    fontSize: '0.875rem',
    // The ink edge tells it apart without the orange.
    '&[aria-pressed=true]': { bg: 'brand', borderColor: 'text' },
  }),
  count: css({ mt: '3', color: 'muted', fontSize: '0.9rem' }),
  list: css({ listStyle: 'none', mt: '4', borderTop: '1px solid', borderTopColor: 'border' }),
  row: css({
    borderBottom: '1px solid',
    borderBottomColor: 'border',
    '&:last-child': { borderBottom: '0' },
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
    _hover: { '& [data-mark]': { bg: 'subtle', borderColor: 'text' } },
  }),
  question: css({ mt: '1', fontSize: '1.45rem', lineHeight: '1.2' }),
  claim: css({ display: 'block', mt: '1', color: 'muted', fontSize: '0.95rem' }),
  /** A plus, a minus once it's open. */
  mark: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'lg',
    '& path': { fill: 'none', stroke: 'text', strokeWidth: '2.5px', strokeLinecap: 'round' },
  }),
  answer: css({ maxW: '46rem', pb: '5' }),
  link: css({ mt: '3' }),
};

/** A page as it's listed: what it says, for the search, and what is drawn of it. */
export interface ListedQuestion extends Omit<SectionPage, 'hasMore'> {
  /** What opens under it, drawn: its short answer. */
  drawn: ReactNode;
  /** The link to its page, with its sources and the rest of its answer. */
  link: ReactNode;
  /** What its title ends with: on the site, that it's in Spanish where the page isn't. */
  mark?: ReactNode;
  /** The language it's in, where it isn't the page's. */
  language?: string;
  /** And its theme's, which may be another, where the site isn't being read in Spanish. */
  themeLanguage?: string;
}

export interface QuestionsWords {
  search: string;
  random: string;
  /** What the themes' buttons are, to a screen reader. */
  themes: string;
  all: string;
  /** Those under no theme, where others have one. */
  other: string;
  one: string;
  /** With `{count}`. */
  many: string;
  none: string;
  /** With `{claim}`. */
  claim: string;
}

/** A theme chosen to be seen alone; `null` in it, those under none. */
type Chosen = { theme: string | null } | undefined;

/**
 * A section's pages as questions (content spec §3d, `subpaginas`), to look through: by theme, by their words, or one at
 * random. They come in the order given, each theme's together. Each opens where it is, with its short answer. Without
 * scripts they are all there and open all the same.
 */
export const SiteQuestions = ({
  questions,
  level = 1,
  words,
}: {
  questions: readonly ListedQuestion[];
  /** The section's title's level: a question's is one below. */
  level?: Level;
  words: QuestionsWords;
}) => {
  const root = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<Chosen>();
  /** The one drawn at random, and which draw it was: the same one may come out again. */
  const [drawn, setDrawn] = useState<{ path: string; turn: number }>();
  const seen = useRef(new Set<string>());

  const groups = byTheme(questions);
  const found = searchQuestions(questions, query);
  const listed =
    found ??
    groups
      .filter(({ theme }) => chosen === undefined || theme === chosen.theme)
      .flatMap(({ pages }) => pages);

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
    let left = questions.filter(({ path }) => !seen.current.has(path));
    if (left.length === 0) {
      seen.current.clear();
      left = questions.filter(({ path }) => path !== drawn?.path || questions.length === 1);
    }
    const one = left[Math.floor(Math.random() * left.length)];
    if (one) {
      seen.current.add(one.path);
      setQuery('');
      setChosen(undefined);
      setDrawn({ path: one.path, turn: (drawn?.turn ?? 0) + 1 });
    }
  };

  const row = (question: ListedQuestion) => (
    <li key={question.path} className={styles.row} lang={question.language}>
      <details data-path={question.path}>
        <summary className={styles.summary}>
          <span>
            {groups.length < 2 || question.theme === null ? null : (
              <span className={look.cardLabel} lang={question.themeLanguage}>
                {question.theme}
              </span>
            )}
            <Heading level={level} below={1} className={cx(look.title, styles.question)}>
              {question.title}
              {question.mark}
            </Heading>
            {question.claim === null ? null : (
              <span className={styles.claim}>{words.claim.replace('{claim}', question.claim)}</span>
            )}
          </span>
          <span className={styles.mark} data-mark aria-hidden>
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path d="M3 8h10" />
              <path d="M8 3v10" data-down />
            </svg>
          </span>
        </summary>
        <div className={styles.answer}>
          {question.drawn}
          <p className={styles.link}>{question.link}</p>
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
              setChosen(undefined);
            }}
          />
          <button type="button" className={styles.random} onClick={drawOne}>
            {words.random}
          </button>
        </div>
        {groups.length < 2 ? null : (
          <div className={styles.themes} role="group" aria-label={words.themes}>
            {[undefined, ...groups].map((group) => (
              <button
                key={group ? `tema ${group.theme ?? ''}` : ''}
                type="button"
                className={styles.theme}
                lang={group?.pages[0]?.themeLanguage}
                aria-pressed={found === undefined && chosen?.theme === group?.theme}
                onClick={() => {
                  setChosen(group);
                  setQuery('');
                }}
              >
                {group ? (group.theme ?? words.other) : words.all}
              </button>
            ))}
          </div>
        )}
        <p className={styles.count} role="status">
          {listed.length === 0
            ? words.none
            : listed.length === 1
              ? words.one
              : words.many.replace('{count}', String(listed.length))}
        </p>
      </div>
      {listed.length === 0 ? null : (
        <ul className={styles.list} data-block>
          {listed.map(row)}
        </ul>
      )}
    </div>
  );
};
