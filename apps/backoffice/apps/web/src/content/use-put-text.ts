'use client';

import { type RefObject, useEffect, useReducer, useRef } from 'react';

import { difference, type Selected } from './format';

/**
 * Puts a change in a text being written as if it were typed, so the browser's own undo takes it back, and leaves the
 * focus in it. It's done once what asked for it is drawn, when a dialog over the text has closed, and out of React's own
 * work: within it, React would put the text back as it was before drawing it anew, and the undo would be lost.
 */
export const usePutText = (
  field: RefObject<HTMLTextAreaElement | null>,
  onChange: (value: string) => void,
) => {
  const next = useRef<Selected>(undefined);
  const [, draw] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    if (next.current === undefined) {
      return undefined;
    }
    const timer = setTimeout(() => {
      const [to, shown] = [next.current, field.current];
      if (to === undefined || shown === null) {
        return;
      }
      shown.focus();
      if (shown.value !== to.text) {
        const { from, to: until, typed } = difference(shown.value, to.text);
        shown.setSelectionRange(from, until);
        // The only way a page has to type.
        const isTyped =
          typed === ''
            ? document.execCommand('delete')
            : document.execCommand('insertText', false, typed);
        if (!isTyped) {
          // The selection, once it's drawn with it.
          onChange(to.text);
          return;
        }
      }
      next.current = undefined;
      shown.setSelectionRange(to.start, to.end);
    });
    return () => clearTimeout(timer);
  });
  return (to: Selected) => {
    next.current = to;
    draw();
  };
};
