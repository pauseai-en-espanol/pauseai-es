'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';

import { passed, type Place } from './layers.js';

/** What a thing is in, the nearest first, up to the page. */
const allAround = (thing: Element): Element[] => {
  const { parentElement } = thing;
  return parentElement === null || parentElement === document.body
    ? []
    : [parentElement, ...allAround(parentElement)];
};

/** Whether it goes by in this, and not with the page: a preview in the backoffice, where it has more than it shows. */
const goesBy = (box: Element): boolean =>
  box.scrollHeight > box.clientHeight && /auto|scroll/u.test(getComputedStyle(box).overflowY);

/** Where it is in what it goes by in: the nearest of those, or else the page. */
const placeOf = (stage: Element, boxes: readonly Element[]): Place => {
  const around = boxes.find(goesBy) ?? null;
  const { top, height } = stage.getBoundingClientRect();
  const room = around ?? document.documentElement;
  return {
    top: around === null ? top : top - around.getBoundingClientRect().top,
    height,
    room: room.clientHeight,
    gone: around === null ? window.scrollY : around.scrollTop,
    most: room.scrollHeight - room.clientHeight,
    // As far from the top as a link to it would leave it (Scene.tsx); nothing is over a preview.
    covered: around === null ? Number.parseFloat(getComputedStyle(stage).scrollMarginTop) : 0,
  };
};

/**
 * What moves a scene: it says how much of it has passed, as the page goes by, and the styles do the rest (Scene.tsx).
 * So it's whole and still without scripts, and for whoever asks their device for less motion.
 */
export const SceneStage = ({
  label,
  className,
  style,
  children,
}: {
  /** What is seen in it. */
  label: string;
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) => {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = stage.current;
    if (scene === null) {
      return undefined;
    }
    const boxes = allAround(scene);
    let asked = 0;
    const move = () => {
      asked = 0;
      const now = passed(placeOf(scene, boxes));
      scene.toggleAttribute('data-still', now === undefined);
      scene.style.setProperty('--passed', String(now ?? 0));
    };
    const ask = () => {
      asked ||= requestAnimationFrame(move);
    };
    move();
    // Whatever goes by, the page or a box in it.
    document.addEventListener('scroll', ask, { capture: true, passive: true });
    window.addEventListener('resize', ask);
    // And whatever changes size with nothing going by: a picture that comes, a text being written.
    const sizes = new ResizeObserver(ask);
    for (const one of [scene, ...boxes, document.body]) {
      sizes.observe(one);
    }
    return () => {
      cancelAnimationFrame(asked);
      sizes.disconnect();
      document.removeEventListener('scroll', ask, { capture: true });
      window.removeEventListener('resize', ask);
    };
  }, []);

  return (
    <div
      ref={stage}
      role="img"
      aria-label={label}
      className={className}
      style={style}
      // What is behind a layer that is uncovered, seen early where a mouse is.
      onPointerMove={({ currentTarget, clientX, clientY }) => {
        const { left, top } = currentTarget.getBoundingClientRect();
        currentTarget.style.setProperty('--mouse-x', `${clientX - left}px`);
        currentTarget.style.setProperty('--mouse-y', `${clientY - top}px`);
      }}
    >
      {children}
    </div>
  );
};
