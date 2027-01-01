'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { css } from '../styled-system/css/index.js';
import { useCalm } from './calm.js';
import { type Endless, endless, fits, placesAt, toSight } from './endless.js';

/** What is seen of the line past each end, in the page's margin, where it fades: 1rem. */
const EDGE = 16;
/** How fast it goes by itself, in pixels a second: to read each name at ease. */
const DRIFT = 32;
/** The fastest a finger sends it. */
const FASTEST = 2_400;
/** How long it takes, in seconds, to get to the pace it's going to have. */
const EASE = 0.35;
/** What a press may move and still be one. */
const PRESS = 6;

const ONE_LINE = '@media (prefers-reduced-motion: no-preference) and (scripting: enabled)';

const styles = {
  head: css({ display: 'flex', alignItems: 'center', gap: '3', minH: '5' }),
  /** As tall as a finger needs, without taking that much of the page. */
  button: css({
    flex: 'none',
    display: 'grid',
    placeItems: 'center',
    w: '44px',
    h: '44px',
    my: '-3',
    ml: 'auto',
    mr: '-3',
    p: '0',
    bg: 'transparent',
    border: '1px solid transparent',
    borderRadius: 'full',
    color: 'text',
    cursor: 'pointer',
    _hover: { borderColor: 'text' },
  }),
  sign: css({
    w: '16px',
    h: '16px',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2.5px',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }),
  // For whoever asked for less motion, or has no scripts, it isn't a line: everything is in sight.
  line: css({
    listStyle: 'none',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: '10',
    rowGap: '3',
    mt: '4',
    [ONE_LINE]: {
      flexWrap: 'nowrap',
      overflow: 'clip',
      mx: '-4',
      px: '4',
      // Room for what has the focus.
      py: '1',
      '& > li': { flex: 'none' },
      '&[data-moves]': {
        cursor: 'grab',
        userSelect: 'none',
        // A finger still takes the page up and down.
        touchAction: 'pan-y',
        maskImage:
          'linear-gradient(90deg, transparent, #000 1rem, #000 calc(100% - 1rem), transparent)',
        '& > li': { willChange: 'transform' },
      },
      '&[data-held]': { cursor: 'grabbing' },
    },
  }),
};

const SIGNS = { stop: 'M6 3v14M14 3v14', play: 'M5 3v14l11-7z' } as const;

/**
 * Moves the line's things by writing where each is, many times a second, without asking React. By itself unless
 * `isStopped` says so or someone is at it: a pointer over it, a finger on it, the keyboard within it.
 */
const startMoving = (list: HTMLUListElement, isStopped: () => boolean) => {
  const things = [...list.children].filter((one) => one instanceof HTMLElement);
  let way: Endless = { things: [], around: 1 };
  let inPage: readonly number[] = [];
  let width = 0;
  let gone = 0;
  let speed = 0;
  let before: number | undefined;
  let frame: number | undefined;
  let isSeen = true;
  let isOver = false;
  let hasFocus = false;
  let hold: { id: number; x: number; at: number; last: number; isDrag: boolean } | undefined;
  /** The press that ends a drag opens nothing. */
  let wasDrag = false;

  const measure = () => {
    const first = things[0]?.offsetLeft ?? 0;
    const placed = things.map((one) => ({ at: one.offsetLeft - first, width: one.offsetWidth }));
    width = list.clientWidth - 2 * EDGE;
    way = endless(placed, Number.parseFloat(getComputedStyle(list).columnGap) || 0, width, EDGE);
    inPage = placed.map(({ at }) => at);
  };
  const draw = () => {
    for (const [index, place] of placesAt(way, gone, EDGE).entries()) {
      things[index]?.style.setProperty(
        'transform',
        `translate3d(${(place - (inPage[index] ?? 0)).toFixed(2)}px, 0, 0)`,
      );
    }
  };
  const wanted = () => (isStopped() || isOver || hasFocus ? 0 : DRIFT);
  const step = (now: number) => {
    frame = undefined;
    // After a while away, it goes on from where it was.
    const passed = Math.min(0.1, before === undefined ? 0 : (now - before) / 1000);
    before = now;
    if (!hold) {
      speed += (wanted() - speed) * (1 - Math.exp(-passed / EASE));
      gone += speed * passed;
      draw();
    }
    if (hold || wanted() !== 0 || Math.abs(speed) > 1) {
      go();
    } else {
      [speed, before] = [0, undefined];
    }
  };
  const go = () => {
    if (isSeen) {
      frame ??= requestAnimationFrame(step);
    }
  };

  const stop = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(
    kind: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ) => list.addEventListener(kind, listener, { ...options, signal: stop.signal });

  on('pointerenter', (event) => {
    isOver = event.pointerType === 'mouse';
    go();
  });
  on('pointerleave', () => {
    isOver = false;
    go();
  });
  on('pointerdown', (event) => {
    wasDrag = false;
    if (event.button === 0 && event.isPrimary) {
      hold = {
        id: event.pointerId,
        x: event.clientX,
        at: gone,
        last: event.timeStamp,
        isDrag: false,
      };
      speed = 0;
    }
  });
  on('pointermove', (event) => {
    if (hold?.id !== event.pointerId) {
      return;
    }
    if (!hold.isDrag && Math.abs(event.clientX - hold.x) > PRESS) {
      hold.isDrag = true;
      list.setPointerCapture(event.pointerId);
      list.dataset['held'] = '';
    }
    if (hold.isDrag) {
      const to = hold.at - (event.clientX - hold.x);
      const passed = Math.max(1, event.timeStamp - hold.last) / 1000;
      speed = 0.6 * speed + 0.4 * ((to - gone) / passed);
      gone = to;
      hold.last = event.timeStamp;
      draw();
    }
  });
  const letGo = (event: PointerEvent) => {
    if (hold?.id !== event.pointerId) {
      return;
    }
    // Held still at the end, it stays; sent, it goes on that way and slows down.
    const isSent = hold.isDrag && event.timeStamp - hold.last < 80;
    speed = isSent ? Math.max(-FASTEST, Math.min(FASTEST, speed)) : 0;
    wasDrag = hold.isDrag;
    hold = undefined;
    delete list.dataset['held'];
    go();
  };
  on('pointerup', letGo);
  on('pointercancel', letGo);
  on(
    'click',
    (event) => {
      if (wasDrag) {
        event.preventDefault();
        event.stopPropagation();
      }
      wasDrag = false;
    },
    { capture: true },
  );
  // A link or a picture would be taken away instead.
  on('dragstart', (event) => event.preventDefault());
  on(
    'wheel',
    (event) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        [speed, gone] = [0, gone + event.deltaX];
        draw();
      }
    },
    { passive: false },
  );
  on('focusin', (event) => {
    const index = things.findIndex((one) => one.contains(event.target as Node));
    if (index === -1 || !(event.target as Element).matches(':focus-visible')) {
      return;
    }
    hasFocus = true;
    speed = 0;
    gone += toSight(placesAt(way, gone, EDGE)[index] ?? 0, things[index]?.offsetWidth ?? 0, width);
    draw();
  });
  on('focusout', () => {
    hasFocus = false;
    go();
  });

  const sizes = new ResizeObserver(() => {
    measure();
    draw();
  });
  sizes.observe(list);
  for (const one of things) {
    sizes.observe(one);
  }
  // Nothing moves where nobody sees it.
  const sight = new IntersectionObserver(([entry]) => {
    isSeen = entry?.isIntersecting ?? true;
    before = undefined;
    go();
  });
  sight.observe(list);
  measure();
  go();

  return {
    go,
    end: () => {
      stop.abort();
      sizes.disconnect();
      sight.disconnect();
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      for (const one of things) {
        one.style.removeProperty('transform');
      }
    },
  };
};

export interface EndlessLineWords {
  stop: string;
  play: string;
}

/**
 * Things in a line, which goes by itself and never ends once they are more than fit: dragged with a finger or the
 * mouse, stopped under either and with a button (WCAG 2.2.2), and each where the keyboard gets to. While they fit, or
 * for whoever asked their device for less motion, nothing moves and everything is in sight.
 */
export const EndlessLine = ({
  title,
  words,
  isStill = false,
  children,
}: {
  /** Over the line, beside its button. */
  title: ReactNode;
  words: EndlessLineWords;
  /** It waits to be started: while it's edited. */
  isStill?: boolean | undefined;
  /** Its `li`s. */
  children: ReactNode;
}) => {
  const list = useRef<HTMLUListElement>(null);
  const moving = useRef<ReturnType<typeof startMoving>>(undefined);
  const isCalm = useCalm();
  const [isLong, setLong] = useState(false);
  /** What whoever is looking chose with the button, if anything. */
  const [chosen, setChosen] = useState<boolean>();
  const isPlaying = chosen ?? !isStill;
  const stopped = useRef(!isPlaying);
  const moves = isLong && !isCalm;

  useEffect(() => {
    const element = list.current;
    if (!element) {
      return undefined;
    }
    const look = () => {
      const things = [...element.children].filter((one) => one instanceof HTMLElement);
      const first = things[0]?.offsetLeft ?? 0;
      setLong(
        !fits(
          things.map((one) => ({ at: one.offsetLeft - first, width: one.offsetWidth })),
          element.clientWidth - 2 * EDGE,
        ),
      );
    };
    look();
    const sizes = new ResizeObserver(look);
    sizes.observe(element);
    for (const child of element.children) {
      sizes.observe(child);
    }
    return () => sizes.disconnect();
  }, [children]);

  useEffect(() => {
    if (!moves || !list.current) {
      return undefined;
    }
    moving.current = startMoving(list.current, () => stopped.current);
    return () => {
      moving.current?.end();
      moving.current = undefined;
    };
  }, [moves, children]);

  useEffect(() => {
    stopped.current = !isPlaying;
    moving.current?.go();
  }, [isPlaying]);

  const sign = isPlaying ? 'stop' : 'play';
  return (
    <>
      {title || moves ? (
        <div className={styles.head}>
          {title}
          {moves ? (
            <button
              type="button"
              className={styles.button}
              aria-label={words[sign]}
              onClick={() => setChosen(!isPlaying)}
            >
              <svg viewBox="0 0 20 20" className={styles.sign} aria-hidden>
                <path d={SIGNS[sign]} />
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
      <ul ref={list} className={styles.line} data-moves={moves || undefined}>
        {children}
      </ul>
    </>
  );
};
