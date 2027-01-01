'use client';

import type { ReactNode } from 'react';

import Form from 'next/form';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

import { field, input, label } from './field';

/** How long somebody stops typing for before the results follow. */
const PAUSE_MS = 250;

/**
 * Where what is looked for is written on the results' page, which follows what is typed: its address too, so that it can
 * be shared and gone back to. Without a script, once it's sent.
 */
export const SearchBox = ({
  action,
  query,
  words,
  lens,
  longest,
}: {
  action: string;
  /** What the page shows the results of. */
  query: string;
  words: string;
  lens: ReactNode;
  longest: number;
}) => {
  const id = useId();
  const router = useRouter();
  const [typed, setTyped] = useState(query);
  const [shown, setShown] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Looked for from elsewhere, such as the header or by going back: it's written here too, but never over what is being typed.
  if (shown !== query) {
    setShown(query);
    if (typed.trim() === shown) {
      setTyped(query);
    }
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  const look = (next: string) => {
    setTyped(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const wanted = next.trim();
      if (wanted !== query) {
        router.replace(wanted === '' ? action : `${action}?q=${encodeURIComponent(wanted)}`, {
          scroll: false,
        });
      }
    }, PAUSE_MS);
  };

  return (
    <Form action={action}>
      <label htmlFor={id} className={label}>
        {words}
      </label>
      <div className={field}>
        {lens}
        <input
          id={id}
          type="search"
          name="q"
          maxLength={longest}
          autoComplete="off"
          enterKeyHint="search"
          className={input}
          value={typed}
          onChange={(event) => look(event.target.value)}
        />
      </div>
    </Form>
  );
};
