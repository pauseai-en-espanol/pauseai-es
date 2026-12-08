'use client';

import { type FormEvent, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { fill } from '@/fill';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ContentText } from './text';

import { addRedirect, removeRedirect } from './actions';
import { SITE_PATH } from './path';

/** A redirect's refusals: `taken` here is the old address redirecting already, not a page's. */
const errorsOf = (text: ContentText) => ({ ...text.errors, taken: text.redirects.taken });

/**
 * Adding a redirect (content spec §3, step C3c), for Publicación and admins: from an address the site had to a page's.
 * The database refuses one from a page's address or to an address without a page.
 */
export const AddRedirect = ({ text }: { text: ContentText }) => {
  const write = useWrite(errorsOf(text));
  const [stopped, setStopped] = useState<string>();
  const words = text.redirects;
  const errorId = 'redireccion-nueva-error';
  const error = stopped ?? write.error;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const from = formText(form, 'from').trim();
    const to = formText(form, 'to').trim();
    const why =
      from === '' || to === ''
        ? text.editor.pathMissing
        : SITE_PATH.test(from) && SITE_PATH.test(to)
          ? undefined
          : text.editor.pathInvalid;
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      return;
    }
    const answer = await write.run(() => addRedirect(from, to), { done: words.added });
    if (answer?.ok) {
      form.reset();
    }
  };

  const field = (name: 'from' | 'to', label: string, hint: string) => (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={`redireccion-${name}`}>
        {label}
      </label>
      <input
        id={`redireccion-${name}`}
        name={name}
        className={ui.input}
        required
        maxLength={200}
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={describedBy(`redireccion-${name}-pista`, error ? errorId : undefined)}
      />
      <span id={`redireccion-${name}-pista`} className={ui.hint}>
        {hint}
      </span>
    </div>
  );

  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      {field('from', words.fromLabel, words.fromHint)}
      {field('to', words.toLabel, words.toHint)}
      <FormError id={errorId} message={error} />
      <div>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {words.submit}
        </button>
      </div>
    </form>
  );
};

/** Removing a redirect, for Publicación and admins: its old address answers that it doesn't exist again. */
export const RemoveRedirect = ({
  id,
  from,
  text,
}: {
  id: string;
  from: string;
  text: ContentText;
}) => {
  const write = useWrite(errorsOf(text));
  const errorId = `redireccion-${id}-error`;
  return (
    <div>
      <button
        type="button"
        className={ui.secondaryButton}
        aria-label={fill(text.redirects.removeLabel, { from })}
        aria-disabled={write.pending}
        aria-describedby={write.error ? errorId : undefined}
        onClick={() => void write.run(() => removeRedirect(id), { done: text.redirects.removed })}
      >
        {text.redirects.remove}
      </button>
      <FormError id={errorId} message={write.error} />
    </div>
  );
};
