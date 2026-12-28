'use client';

import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { photoVeil, veil } from './colors.js';
import * as look from './look.js';

/** Under a photo's credit and its buttons, whatever they are over. */
const DARK = { background: veil(photoVeil.credit) };

const styles = {
  // Not `hidden`, which would keep what is within from staying in sight.
  photos: css({ position: 'absolute', inset: '0', overflow: 'clip', bg: 'text' }),
  // Never taller than the screen: on a phone, where what is over them is several screens long, they would be a blur.
  // They stay in sight as it goes by.
  sight: css({ position: 'sticky', top: '0', h: 'min(100%, 100lvh)' }),
  photo: css({
    position: 'absolute',
    inset: '0',
    opacity: '0',
    _motionSafe: { transition: 'opacity 1.2s' },
    '&[data-on]': { opacity: '1' },
    '& img': { w: 'full', h: 'full', maxW: 'none', objectFit: 'cover' },
  }),
  foot: css({
    position: 'relative',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    pb: '4',
  }),
  credit: css({
    px: '3',
    py: '1',
    borderRadius: 'full',
    color: 'surface',
    fontSize: '0.85rem',
    lineHeight: '1.5',
    '& a': { color: 'surface', _hover: { color: 'brand' } },
  }),
  buttons: css({ display: 'flex', gap: '1', ml: 'auto' }),
  button: css({
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    p: '0',
    border: '1px solid transparent',
    borderRadius: 'full',
    color: 'surface',
    cursor: 'pointer',
    _hover: { borderColor: 'surface' },
  }),
  sign: css({
    w: '18px',
    h: '18px',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2.5px',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }),
};

const SIGNS = {
  previous: 'M12 3 5 10l7 7',
  next: 'm8 3 7 7-7 7',
  stop: 'M6 3v14M14 3v14',
  play: 'M5 3v14l11-7z',
} as const;

/** Whether the device asks for less motion; on the server, as if it did: nothing moves before it's known. */
const useCalm = (): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const asked = window.matchMedia('(prefers-reduced-motion: reduce)');
      asked.addEventListener('change', onChange);
      return () => asked.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => true,
  );

export interface Slide {
  /** The photo, drawn: it fills the room there is. */
  picture: ReactNode;
  /** Whose it is, drawn too; nothing if it isn't said. */
  credit: ReactNode;
}
export interface SlidesWords {
  previous: string;
  next: string;
  stop: string;
  play: string;
}

/**
 * Photos behind what is over them, one after another. They pass by themselves, so there's a button to stop them (WCAG
 * 2.2.2), and they don't start for whoever asked their device for less motion. Only the first is asked for with the
 * page; each of the others, when the one before it is in sight.
 */
export const Slides = ({
  slides,
  seconds,
  isStill = false,
  shown = 0,
  words,
  children,
}: {
  slides: readonly Slide[];
  /** How long each is in sight. */
  seconds: number;
  /** They wait to be started: while they are edited. */
  isStill?: boolean;
  /** Which one is in sight, to begin with and whenever it changes. */
  shown?: number;
  words: SlidesWords;
  children: ReactNode;
}) => {
  const photos = useRef<HTMLDivElement>(null);
  const isCalm = useCalm();
  /** What whoever is looking chose with the button, if anything. */
  const [chosen, setChosen] = useState<boolean>();
  /** The one in sight, and the furthest there has been. */
  const [{ now, furthest }, setPlace] = useState({ now: shown, furthest: shown });
  const [wasShown, setWasShown] = useState(shown);
  if (wasShown !== shown) {
    setWasShown(shown);
    setPlace({ now: shown, furthest: Math.max(furthest, shown) });
  }
  const isPlaying = chosen ?? !(isStill || isCalm);
  const count = slides.length;
  // One may be taken out while they're edited.
  const at = Math.min(now, Math.max(0, count - 1));

  useEffect(() => {
    if (!isPlaying || count < 2) {
      return undefined;
    }
    const timer = setInterval(() => {
      const next = (at + 1) % count;
      // Until the next one is there, this one stays.
      if (photos.current?.querySelectorAll('img')[next]?.complete === true) {
        setPlace((was) => ({ now: next, furthest: Math.max(was.furthest, next) }));
      }
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [isPlaying, count, at, seconds]);

  const go = (by: -1 | 1) => {
    setChosen(false);
    setPlace({ now: (at + by + count) % count, furthest: count });
  };
  const button = (sign: keyof typeof SIGNS, onClick: () => void) => (
    <button
      type="button"
      className={styles.button}
      style={DARK}
      aria-label={words[sign]}
      onClick={onClick}
    >
      <svg viewBox="0 0 20 20" className={styles.sign} aria-hidden>
        <path d={SIGNS[sign]} />
      </svg>
    </button>
  );

  const credit = slides[at]?.credit;
  return (
    <>
      <div className={styles.photos}>
        <div ref={photos} className={styles.sight}>
          {slides.slice(0, furthest + (isPlaying ? 2 : 1)).map(({ picture }, index) => (
            <div
              key={index}
              className={styles.photo}
              data-on={index === at || undefined}
              aria-hidden={index === at ? undefined : true}
            >
              {picture}
            </div>
          ))}
        </div>
      </div>
      {children}
      {credit || count > 1 ? (
        <div className={cx(look.ROOT, styles.foot)}>
          {credit ? (
            <p className={styles.credit} style={DARK}>
              {credit}
            </p>
          ) : null}
          {count > 1 ? (
            <div className={styles.buttons}>
              {button('previous', () => go(-1))}
              {button(isPlaying ? 'stop' : 'play', () => setChosen(!isPlaying))}
              {button('next', () => go(1))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
};
