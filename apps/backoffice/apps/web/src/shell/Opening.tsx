'use client';

import { css } from '@styled-system/css';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ASKED, pageOf } from './asked-page';

/** How long a page takes before it's said in words too; most open sooner. */
const LONG_MS = 600;
/** One that hasn't opened by then won't: the browser has gone elsewhere, or it led back here. */
const LOST_MS = 30_000;

const styles = {
  bar: css({
    position: 'fixed',
    insetInline: '0',
    insetBlockStart: '0',
    zIndex: 30,
    h: '4px',
    bg: 'bg.inverse',
    overflow: 'hidden',
    pointerEvents: 'none',
    // One that opens at once shows nothing.
    opacity: '0',
    animation: 'appear 0.1s linear 0.12s forwards',
    _after: {
      content: '""',
      display: 'block',
      h: 'full',
      bg: 'bg.accent',
      transformOrigin: '0 0',
      _motionSafe: { animation: 'opening 12s cubic-bezier(0, 0.8, 0.2, 1) 0.12s both' },
    },
  }),
  words: css({
    position: 'fixed',
    insetBlockStart: '3',
    insetInlineStart: '50%',
    translate: '-50% 0',
    zIndex: 30,
    paddingInline: '4',
    paddingBlock: '2',
    borderRadius: 'full',
    bg: 'bg.inverse',
    color: 'fg.inverse',
    fontWeight: 'bold',
    pointerEvents: 'none',
    _empty: { display: 'none' },
  }),
};

/**
 * That a page is on its way, from the press that asks for it until it's shown: a bar at the top, wherever the page is
 * scrolled to, and in words if it takes long. Without it, nothing tells a press that was taken from one that wasn't.
 */
export const Opening = ({ words }: { words: string }) => {
  const here = `${usePathname()}?${useSearchParams()}`;
  const [asked, setAsked] = useState<{ from: string; isLong: boolean }>();
  // It has opened once the address is another.
  const isOpening = asked?.from === here;

  useEffect(() => {
    const onAsked = (event: Event) => {
      const to = event instanceof CustomEvent ? String(event.detail) : '';
      const isAnother = pageOf(to, window.location.href) !== here;
      // Next.js says it from within the transition that opens the page, which would hold this back until it has.
      setTimeout(() => setAsked(isAnother ? { from: here, isLong: false } : undefined));
    };
    window.addEventListener(ASKED, onAsked);
    return () => window.removeEventListener(ASKED, onAsked);
  }, [here]);

  useEffect(() => {
    if (!isOpening) {
      return undefined;
    }
    const long = setTimeout(() => setAsked((was) => was && { ...was, isLong: true }), LONG_MS);
    const lost = setTimeout(() => setAsked(undefined), LOST_MS);
    return () => {
      clearTimeout(long);
      clearTimeout(lost);
    };
  }, [isOpening]);

  return (
    <>
      {isOpening ? <div className={styles.bar} data-opening aria-hidden /> : null}
      <p role="status" className={styles.words}>
        {isOpening && asked.isLong ? words : null}
      </p>
    </>
  );
};
