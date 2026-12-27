'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/**
 * A group of the menu: the browser's own disclosure, which opens without a script. The script only closes it: once a
 * link in it is followed (the site's router changes the page without reloading it, so nothing else would), on a click
 * or a focus elsewhere, and on Escape, which gives the focus back to its button. The groups share a name, so opening
 * one closes another.
 */
export const MenuGroup = ({ summary, children }: { summary: ReactNode; children: ReactNode }) => {
  const group = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => group.current?.removeAttribute('open');
    const elsewhere = (event: Event) => {
      if (group.current?.open && !group.current.contains(event.target as Node)) {
        close();
      }
    };
    const followed = (event: Event) => {
      const link = (event.target as Element).closest('a');
      if (link && group.current?.contains(link)) {
        close();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && group.current?.open) {
        close();
        group.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', elsewhere);
    document.addEventListener('focusin', elsewhere);
    document.addEventListener('click', followed);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', elsewhere);
      document.removeEventListener('focusin', elsewhere);
      document.removeEventListener('click', followed);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <details ref={group} name="menu">
      {summary}
      {children}
    </details>
  );
};
