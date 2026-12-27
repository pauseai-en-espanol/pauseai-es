import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';

import type { Drop, List } from './navigation-draft';

import { scrollStep } from './scroll-step';

/** Something a thing may be dropped on: another thing, or a list's «+». */
export type Target = { item: string } | { add: List };
interface Point {
  x: number;
  y: number;
}

/** How far the pointer goes before a press is a drag. */
const THRESHOLD = 6;

/** How far along a box a point is, from 0 to 1, across or down. */
const along = (box: DOMRect, { x, y }: Point, across: boolean): number =>
  across ? (x - box.left) / box.width : (y - box.top) / box.height;

/** What ended a drag is not a click on whatever it ended over: the next one, right after, goes nowhere. */
const swallowClick = () => {
  const stop = (click: Event) => {
    click.stopPropagation();
    click.preventDefault();
  };
  window.addEventListener('click', stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', stop, { capture: true }));
};
/** The same for a press given up while the button is still down, whenever that is let go. */
const swallowRelease = () => {
  const control = new AbortController();
  const { signal } = control;
  window.addEventListener(
    'pointerup',
    () => {
      control.abort();
      swallowClick();
    },
    { signal },
  );
  window.addEventListener('pointerdown', () => control.abort(), { signal });
  window.addEventListener('pointercancel', () => control.abort(), { signal });
};

/**
 * Dragging a thing of the menu's or the footer's with a mouse or a pen, from one list to another (content spec §3b). A
 * finger scrolls the page instead: there, and for a keyboard, the panel moves things. With pointer events and not the
 * browser's drag and drop, which ends when what is dragged is drawn elsewhere, as it is when a group opens on the way.
 *
 * `dropOn` says what dropping the thing on another would do; `onOver` is told each time that changes.
 */
export const useItemDrag = ({
  dropOn,
  isAcross,
  onStart,
  onOver,
  onDrop,
}: {
  dropOn: (key: string, target: Target, ratio: number) => Drop | undefined;
  /** Whether the list a thing is in goes across, not down. */
  isAcross: (key: string) => boolean;
  onStart: () => void;
  onOver: (drop: Drop) => void;
  onDrop: (key: string, drop: Drop) => void;
}) => {
  const [dragged, setDragged] = useState<string>();
  const [drop, setDrop] = useState<Drop>();
  const ghost = useRef<HTMLDivElement>(null);
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  /** What is under the pointer, the nearest first: a thing, a «+», or the footer's column they are in. */
  const dropAt = (key: string, point: Point): Drop | undefined => {
    const under = document.elementFromPoint(point.x, point.y);
    const column = under?.closest('footer section') ?? undefined;
    const title = column?.querySelector<HTMLElement>('[data-key]') ?? undefined;
    const add = under?.closest<HTMLElement>('[data-add]')?.dataset.add;
    const item = under?.closest<HTMLElement>('[data-key]') ?? undefined;
    const over = (element: HTMLElement | undefined, area: Element | undefined) => {
      const on = element?.dataset.key;
      return on === undefined || area === undefined
        ? undefined
        : dropOn(key, { item: on }, along(area.getBoundingClientRect(), point, isAcross(on)));
    };
    return (
      (item === title ? undefined : over(item, item)) ??
      (add === undefined ? undefined : dropOn(key, { add }, 0)) ??
      over(title, column)
    );
  };

  const start = (key: string) => (event: ReactPointerEvent) => {
    if (event.button !== 0 || event.pointerType === 'touch') {
      return;
    }
    const from = { x: event.clientX, y: event.clientY };
    let at = from;
    let isLive = false;
    let last: Drop | undefined;
    let frame = 0;
    const control = new AbortController();
    running.current?.abort();
    running.current = control;
    const { signal } = control;
    signal.addEventListener('abort', () => cancelAnimationFrame(frame));

    // Once a frame: the page goes on scrolling under a pointer that stays at its edge.
    const follow = () => {
      const step = scrollStep(at.y, window.innerHeight);
      if (step !== 0) {
        window.scrollBy(0, step);
      }
      if (ghost.current) {
        ghost.current.style.transform = `translate(${at.x + 14}px, ${at.y + 14}px)`;
      }
      const next = dropAt(key, at);
      if (JSON.stringify(next) !== JSON.stringify(last)) {
        last = next;
        setDrop(next);
        if (next) {
          onOver(next);
        }
      }
      frame = requestAnimationFrame(follow);
    };
    const end = (isDropped: boolean) => {
      control.abort();
      if (!isLive) {
        return;
      }
      setDragged(undefined);
      setDrop(undefined);
      if (isDropped && last) {
        onDrop(key, last);
      }
    };
    window.addEventListener(
      'pointermove',
      (move) => {
        at = { x: move.clientX, y: move.clientY };
        if (!isLive && Math.hypot(at.x - from.x, at.y - from.y) > THRESHOLD) {
          isLive = true;
          setDragged(key);
          onStart();
          frame = requestAnimationFrame(follow);
        }
      },
      { signal },
    );
    window.addEventListener(
      'pointerup',
      (up) => {
        // Where it's let go, which the last frame may not have seen.
        if (isLive) {
          last = dropAt(key, { x: up.clientX, y: up.clientY });
          swallowClick();
        }
        end(true);
      },
      { signal },
    );
    window.addEventListener('pointercancel', () => end(false), { signal });
    window.addEventListener(
      'keydown',
      (press) => {
        // Before the first move too: a slow browser may tell of the key before the moves that came first.
        if (press.key === 'Escape') {
          press.stopPropagation();
          end(false);
          swallowRelease();
        }
      },
      { signal, capture: true },
    );
  };

  return { start, dragged, drop, ghost };
};
