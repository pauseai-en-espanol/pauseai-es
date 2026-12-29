'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import type { NavigationText } from './navigation-text';

import { plusId, type Spot } from './home-draft';
import { type HomeText } from './home-text';
import { BlockChoice } from './HomePanel';
import { Panel } from './NavigationPanel';
import { placeBeside } from './place-beside';

/**
 * What to add where a «+» of the page's was pressed, beside it (along the foot of a phone's screen): where whoever
 * pressed it is looking. It's drawn in the page's box, out of what is made smaller, and goes with it as it scrolls.
 */
export const AddHere = ({
  spot,
  sheet,
  text,
  siteText,
  onChoose,
  onClose,
  onLeave,
}: {
  spot: Spot;
  sheet: boolean;
  text: HomeText;
  siteText: NavigationText;
  onChoose: Parameters<typeof BlockChoice>[0]['onChoose'];
  /** Told to: the focus goes back to its «+». */
  onClose: () => void;
  /** Something else was pressed, or has the focus. */
  onLeave: () => void;
}) => {
  const panel = useRef<HTMLDivElement>(null);
  const id = plusId(spot);
  const plusOf = useCallback(
    () => panel.current?.parentElement?.querySelector(`[data-plus="${id}"]`) ?? undefined,
    [id],
  );

  const settle = useCallback(() => {
    const box = panel.current;
    const around = box?.parentElement;
    const plus = plusOf();
    if (!box || !around || plus === undefined) {
      return;
    }
    if (sheet) {
      box.style.removeProperty('left');
      box.style.removeProperty('top');
      return;
    }
    const at = placeBeside(
      plus.getBoundingClientRect(),
      { width: box.offsetWidth, height: box.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
    );
    const origin = around.getBoundingClientRect();
    box.style.left = `${at.left - origin.left}px`;
    box.style.top = `${at.top - origin.top}px`;
  }, [plusOf, sheet]);

  useLayoutEffect(() => {
    settle();
    // On a phone it covers the window's foot: its «+» goes above it.
    (sheet ? plusOf() : panel.current)?.scrollIntoView({ block: sheet ? 'start' : 'nearest' });
  }, [settle, plusOf, sheet]);
  // The page may still be growing around it, as its pictures come.
  useEffect(() => {
    const box = panel.current;
    if (!box?.parentElement) {
      return undefined;
    }
    const sizes = new ResizeObserver(settle);
    sizes.observe(box);
    sizes.observe(box.parentElement);
    window.addEventListener('resize', settle);
    return () => {
      sizes.disconnect();
      window.removeEventListener('resize', settle);
    };
  }, [settle]);

  useEffect(() => {
    const leave = ({ target }: Event) => {
      if (
        target instanceof Element &&
        !panel.current?.contains(target) &&
        target.closest('[data-plus]') === null
      ) {
        onLeave();
      }
    };
    document.addEventListener('pointerdown', leave);
    document.addEventListener('focusin', leave);
    return () => {
      document.removeEventListener('pointerdown', leave);
      document.removeEventListener('focusin', leave);
    };
  });

  return (
    <Panel
      ref={panel}
      name={text.adding}
      title={text.adding}
      sheet={sheet}
      text={siteText}
      onClose={onClose}
    >
      <BlockChoice hasPhotos={spot.onPhotos} text={text} onChoose={onChoose} />
    </Panel>
  );
};
