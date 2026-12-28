'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { ROOT } from './look.js';

/** How far from an end still counts as being there: a browser rounds where it leaves a list. */
const NEAR = 4;

const styles = {
  // The buttons are half over the list, in the page's margin.
  around: css({ position: 'relative' }),
  list: css({
    display: 'grid',
    gridAutoFlow: 'column',
    gridAutoColumns: 'var(--card)',
    gap: '4',
    listStyle: 'none',
    overflowX: 'auto',
    scrollSnapType: 'x mandatory',
    // Room for the cards' focus ring, which the list would cut.
    p: '1',
    m: '-1',
    pb: '3',
    scrollPaddingInline: '1',
    scrollbarWidth: 'thin',
    scrollbarColor: 'token(colors.subtleEdge) transparent',
    '& > li': { scrollSnapAlign: 'start', minW: '0' },
  }),
  button: css({
    position: 'absolute',
    zIndex: '1',
    // A finger drags, and sees the next one.
    display: 'none',
    '@container (min-width: 36rem)': { display: 'grid' },
    placeItems: 'center',
    w: '48px',
    h: '48px',
    p: '0',
    borderRadius: 'full',
    border: '1px solid',
    borderColor: 'text',
    bg: 'surface',
    color: 'text',
    boxShadow: 'md',
    cursor: 'pointer',
    transform: 'translateY(-50%)',
    _hover: { bg: 'brand' },
    _motionSafe: { transition: 'opacity 0.15s' },
    // At an end there's no more that way. It stays where it is for whoever has the focus on it.
    '&[aria-disabled=true]': { opacity: '0', pointerEvents: 'none' },
    '&[aria-disabled=true]:focus-visible': { opacity: '0.45' },
  }),
  previous: css({ left: '-24px' }),
  next: css({ right: '-24px' }),
  arrow: css({ w: '14px', h: '22px', fill: 'none', stroke: 'currentColor', strokeWidth: '3px' }),
};

const Arrow = ({ path }: { path: string }) => (
  <svg viewBox="0 0 14 22" className={styles.arrow} aria-hidden>
    <path d={path} />
  </svg>
);

/**
 * Things side by side, more than fit, moved by whoever reads and never by themselves: with a finger, the wheel or the
 * keyboard, and on a computer with a button at each end, as many as are in sight at a time. Its cards are as wide as
 * `--card`, and the buttons as far down as `--middle`, which whoever uses it sets.
 */
export const Carousel = ({
  label,
  previous,
  next,
  focusable,
  children,
}: {
  /** What it's a list of. */
  label: string;
  /** What the buttons are called. */
  previous: string;
  next: string;
  /** With nothing in it to take the focus: the list does, so the keyboard moves it. */
  focusable: boolean;
  /** Its `li`s. */
  children: ReactNode;
}) => {
  const list = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ isStart: true, isEnd: true });

  useEffect(() => {
    const element = list.current;
    if (!element) {
      return undefined;
    }
    const look = () => {
      const { scrollLeft, clientWidth, scrollWidth } = element;
      const isStart = scrollLeft < NEAR;
      const isEnd = scrollLeft + clientWidth > scrollWidth - NEAR;
      setEnds((was) => (was.isStart === isStart && was.isEnd === isEnd ? was : { isStart, isEnd }));
    };
    look();
    element.addEventListener('scroll', look, { passive: true });
    const sizes = new ResizeObserver(look);
    sizes.observe(element);
    // More or fewer things in it, or wider ones.
    for (const child of element.children) {
      sizes.observe(child);
    }
    return () => {
      element.removeEventListener('scroll', look);
      sizes.disconnect();
    };
  }, [children]);

  const move = (by: -1 | 1) => {
    const element = list.current;
    if (!element) {
      return;
    }
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: by * element.clientWidth, behavior: isStill ? 'auto' : 'smooth' });
  };

  const button = (by: -1 | 1, name: string, isOver: boolean, path: string) => (
    <button
      type="button"
      className={cx(ROOT, styles.button, by === 1 ? styles.next : styles.previous)}
      style={{ top: 'var(--middle)' }}
      aria-label={name}
      aria-disabled={isOver}
      tabIndex={isOver ? -1 : 0}
      onClick={() => {
        if (!isOver) {
          move(by);
        }
      }}
    >
      <Arrow path={path} />
    </button>
  );

  return (
    <div className={styles.around}>
      {button(-1, previous, ends.isStart, 'M12 2 3 11l9 9')}
      <ul
        ref={list}
        className={styles.list}
        aria-label={label}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a list that scrolls is moved with the keyboard
        tabIndex={focusable ? 0 : undefined}
      >
        {children}
      </ul>
      {button(1, next, ends.isEnd, 'm2 2 9 9-9 9')}
    </div>
  );
};
