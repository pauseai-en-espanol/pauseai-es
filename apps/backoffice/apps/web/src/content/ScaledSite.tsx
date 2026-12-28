'use client';

import {
  type CSSProperties,
  type PropsWithChildren,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import * as styles from './home-styles';

/** The widths the page is drawn at: a small laptop's, whose layout is a computer's whole, and a phone's. */
const WIDTH = { computer: 1040, phone: 390 } as const;

interface Fit {
  scale: number;
  height: number;
  start: number;
}

/**
 * The site as wide as a computer or a phone has it, made as small as the room there is for it. With a transform, so
 * everything within measures itself at its own width, as on the site.
 */
export const ScaledSite = ({ narrow, children }: PropsWithChildren<{ narrow: boolean }>) => {
  const width = WIDTH[narrow ? 'phone' : 'computer'];
  const room = useRef<HTMLDivElement>(null);
  const site = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit>();

  useLayoutEffect(() => {
    const around = room.current;
    const drawn = site.current;
    if (around === null || drawn === null) {
      return undefined;
    }
    const measure = () => {
      const scale = Math.min(1, around.clientWidth / width);
      const next: Fit = {
        scale,
        height: Math.ceil(drawn.offsetHeight * scale),
        start: Math.max(0, (around.clientWidth - width * scale) / 2),
      };
      setFit((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(around);
    sizes.observe(drawn);
    return () => sizes.disconnect();
  }, [width]);

  return (
    <div ref={room} className={styles.room} style={{ height: fit?.height }}>
      <div
        ref={site}
        className={styles.scaled}
        style={
          {
            width,
            marginInlineStart: fit?.start,
            transform: fit && `scale(${fit.scale})`,
            '--inversa': 1 / (fit?.scale ?? 1),
          } as CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
};
