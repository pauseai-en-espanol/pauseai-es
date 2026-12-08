'use client';

import { type FormEvent, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ContentText } from './text';

import { moveContent } from './actions';
import { SITE_PATH } from './path';

/**
 * Moving a page or article to another address (content spec §3, step C3c), for Publicación and admins: the database
 * redirects the old address, and whatever led there, to the new one; the site is told.
 */
export const MoveForm = ({ id, text }: { id: string; text: ContentText }) => {
  const write = useWrite(text.errors);
  const [stopped, setStopped] = useState<string>();
  const base = `mover-${id}`;
  const errorId = `${base}-error`;
  const error = stopped ?? write.error;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const path = formText(form, 'path').trim();
    const why =
      path === ''
        ? text.editor.pathMissing
        : SITE_PATH.test(path)
          ? undefined
          : text.editor.pathInvalid;
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      return;
    }
    const answer = await write.run(() => moveContent(id, path), { done: text.move.moved });
    if (answer?.ok) {
      form.reset();
    }
  };

  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-direccion`}>
          {text.move.label}
        </label>
        <input
          id={`${base}-direccion`}
          name="path"
          className={ui.input}
          required
          maxLength={200}
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={describedBy(`${base}-pista`, error ? errorId : undefined)}
        />
        <span id={`${base}-pista`} className={ui.hint}>
          {text.move.hint}
        </span>
      </div>
      <FormError id={errorId} message={error} />
      <div>
        <button type="submit" className={ui.secondaryButton} aria-disabled={write.pending}>
          {text.move.submit}
        </button>
      </div>
    </form>
  );
};
