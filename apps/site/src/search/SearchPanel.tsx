'use client';

import type { SiteLanguage } from '@backoffice/domain/languages';

import { cardLabel, title } from '@pauseai-es/site-ui/look';
import { css, cx } from '@styled-system/css';
import Form from 'next/form';
import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { MenuGroup } from '@/ui/MenuGroup';
import { SpanishMark } from '@/ui/SiteLink';
import { hidden, primaryButton } from '@/ui/styles';

import type { Quick } from './quick';

import { field, input as inputStyle, label } from './field';
import { Pieces } from './Pieces';

const styles = {
  button: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    border: '1px solid',
    borderColor: { base: 'border', lg: 'transparent' },
    borderRadius: 'lg',
    bg: { base: 'surface', lg: 'transparent' },
    color: 'text',
    cursor: 'pointer',
    listStyle: 'none',
    '&::-webkit-details-marker': { display: 'none' },
    '&:is(:hover, details[open] > *)': { bg: 'surface', borderColor: 'border' },
  }),
  /** Under the header, from its end; and on a phone, from side to side. */
  panel: css({
    position: 'absolute',
    zIndex: '5',
    top: { base: '100%', md: 'calc(100% - 0.35rem)' },
    insetX: { base: '0', md: 'auto' },
    right: { md: 'max({spacing.9}, calc((100% - {sizes.wide}) / 2 + {spacing.9}))' },
    w: { md: '42rem' },
    maxW: { md: 'calc(100% - 2 * {spacing.9})' },
    maxH: 'calc(100dvh - 7rem)',
    overflowY: 'auto',
    p: { base: '4', md: '5' },
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderTop: '3px solid',
    borderTopColor: 'brand',
    borderInlineWidth: { base: '0', md: '1px' },
    borderBottomRadius: { md: 'xl' },
    borderTopRadius: { md: 'sm' },
    boxShadow: '0 18px 44px -12px color-mix(in srgb, {colors.text} 34%, transparent)',
    _motionSafe: { animation: 'opens 0.18s ease-out' },
  }),
  status: css({ mt: '3', color: 'muted', fontSize: '0.9rem' }),
  group: css({ mt: '4', pt: '3', borderTop: '1px solid', borderTopColor: 'border' }),
  hits: css({ listStyle: 'none', mt: '1' }),
  hit: css({
    display: 'block',
    mx: '-3',
    px: '3',
    py: '2.5',
    borderRadius: 'lg',
    color: 'text',
    textDecoration: 'none',
    transition: 'box-shadow 0.15s',
    '&:is(:hover, :focus-visible)': {
      bg: 'background',
      color: 'text',
      boxShadow: 'inset 3px 0 0 {colors.brand}',
    },
  }),
  title: css({ display: 'block', fontSize: '1.28rem', lineHeight: '1.2' }),
  text: css({
    color: 'muted',
    fontSize: '0.88rem',
    lineHeight: '1.45',
    lineClamp: { base: '2', md: '1' },
  }),
  outside: css({ display: 'inline-block', ml: '1.5', color: 'link', rotate: '-45deg' }),
  all: css({ justifyContent: 'center', w: 'full', mt: '4', borderColor: 'transparent' }),
};

export interface PanelWords {
  open: string;
  label: string;
  failed: string;
  inSpanish: string;
  outside: string;
  /** For each number of results, as the language has them: `{count}` in the place of the number. */
  all: { one: string; other: string };
  /** With `{query}`. */
  none: string;
}

/** How long somebody stops typing for before what is there is looked for. */
const PAUSE_MS = 120;

type Answer = { query: string; quick: Quick | 'failed' };

/** Asks what there is of what is being typed; the answer to what was typed before is no longer waited for. */
const useQuick = (query: string, language: SiteLanguage): Answer | undefined => {
  const [answer, setAnswer] = useState<Answer>();
  useEffect(() => {
    if (query === '') {
      return;
    }
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/search', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ query, language }),
          signal: stop.signal,
        });
        if (!response.ok) {
          throw new Error(String(response.status));
        }
        setAnswer({ query, quick: (await response.json()) as Quick });
      } catch {
        if (!stop.signal.aborted) {
          setAnswer({ query, quick: 'failed' });
        }
      }
    }, PAUSE_MS);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [query, language]);
  return query === '' ? undefined : answer;
};

/**
 * The search in the header (content spec §6): a button that opens it, and under it what there is of what is being typed,
 * by sections. All of it, on the results' page, where the form leads. Without a script it opens and sends the same.
 */
export const SearchPanel = ({
  action,
  language,
  words,
  lens,
  arrow,
  longest,
}: {
  /** The results' page. */
  action: string;
  language: SiteLanguage;
  words: PanelWords;
  lens: ReactNode;
  arrow: ReactNode;
  longest: number;
}) => {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState('');
  const answer = useQuick(typed.trim(), language);
  const quick = answer?.quick === 'failed' ? undefined : answer?.quick;

  // It opens to be written in.
  useEffect(() => {
    const details = input.current?.closest('details');
    const onToggle = () => {
      if (details?.open) {
        input.current?.focus();
      }
    };
    details?.addEventListener('toggle', onToggle);
    return () => details?.removeEventListener('toggle', onToggle);
  }, []);

  const said =
    answer === undefined
      ? ''
      : answer.quick === 'failed'
        ? words.failed
        : answer.quick.total === 0
          ? words.none.replace('{query}', answer.query)
          : '';
  return (
    <MenuGroup
      summary={
        <summary className={styles.button}>
          {lens}
          <span className={hidden}>{words.open}</span>
        </summary>
      }
    >
      <div className={styles.panel} role="search">
        <Form
          action={action}
          onSubmit={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
        >
          <label htmlFor={id} className={label}>
            {words.label}
          </label>
          <div className={field}>
            {lens}
            <input
              ref={input}
              id={id}
              type="search"
              name="q"
              required
              maxLength={longest}
              autoComplete="off"
              enterKeyHint="search"
              className={inputStyle}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          </div>
        </Form>
        <p role="status" className={said === '' ? undefined : styles.status}>
          {said}
        </p>
        {quick?.groups.map((group) => (
          <section key={group.key} className={styles.group}>
            <p className={cardLabel} lang={group.language}>
              {group.title}
            </p>
            <ul className={styles.hits}>
              {group.hits.map((hit) => {
                const drawn = (
                  <>
                    <span className={cx(title, styles.title)}>
                      <Pieces pieces={hit.title} isTitle />
                      {hit.isOutside ? (
                        <span
                          role="img"
                          aria-label={words.outside}
                          lang={language}
                          className={styles.outside}
                        >
                          {arrow}
                        </span>
                      ) : null}
                      {hit.language === 'es' ? (
                        <SpanishMark language={language} words={words.inSpanish} />
                      ) : null}
                    </span>
                    {hit.text.length === 0 ? null : (
                      <span className={styles.text}>
                        <Pieces pieces={hit.text} />
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={hit.href} lang={hit.language}>
                    {hit.isOutside ? (
                      <a href={hit.href} className={styles.hit}>
                        {drawn}
                      </a>
                    ) : (
                      <Link href={hit.href} className={styles.hit} prefetch={false}>
                        {drawn}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {quick && quick.total > 0 && answer ? (
          <Link
            href={`${action}?q=${encodeURIComponent(answer.query)}`}
            prefetch={false}
            className={cx(primaryButton, styles.all)}
          >
            {(quick.total === 1 ? words.all.one : words.all.other).replace(
              '{count}',
              String(quick.total),
            )}
          </Link>
        ) : null}
      </div>
    </MenuGroup>
  );
};
