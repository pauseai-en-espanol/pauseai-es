'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { fill } from '@/fill';
import { ConfirmAction } from '@/ui/ConfirmAction';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { PageOption } from './navigation-draft';
import type { NoticeText } from './notice-text';
import type { Notice } from './types';

import { addNotice, changeNotice, endNotice, type NoticeFields } from './actions';
import { LinkTarget } from './LinkTarget';
import { fromMadridField, toMadridField } from './madrid-time';

const HTTPS = /^https:\/\/\S+$/u;

/** A notice's fields (content spec §3b): its line, where it leads, and when it starts and ends, in Madrid's time. */
export const NoticeForm = ({
  notice,
  now,
  pages,
  text,
  onDone,
}: {
  /** The notice changed; none for a new one. */
  notice: Notice | null;
  /** The moment the page was drawn, which a new notice starts at. */
  now: string;
  pages: readonly PageOption[];
  text: NoticeText;
  /** Closes the form: after a save, or by Cancelar. */
  onDone?: () => void;
}) => {
  const write = useWrite(text.errors);
  const [stopped, setStopped] = useState<string>();
  const start = {
    target: notice?.pageId ?? (notice?.url ? 'url' : ''),
    url: notice?.url ?? '',
  };
  const [link, setLink] = useState(start);
  const base = notice ? `aviso-${notice.id}` : 'aviso-nuevo';
  const errorId = `${base}-error`;
  const error = stopped ?? write.error;
  const first = useRef<HTMLInputElement>(null);

  // Changing one opens its form in the notice's place, where the focus follows.
  useEffect(() => {
    if (notice) {
      first.current?.focus();
    }
  }, [notice]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const words = formText(form, 'text').trim();
    const startsAt = fromMadridField(formText(form, 'startsAt'));
    const ends = formText(form, 'endsAt');
    const endsAt = ends === '' ? null : fromMadridField(ends);
    const url = link.target === 'url' ? link.url.trim() : null;
    const why =
      words === ''
        ? text.textMissing
        : url !== null && !HTTPS.test(url)
          ? text.targetMissing
          : startsAt === undefined
            ? text.startsMissing
            : endsAt === undefined || (endsAt !== null && endsAt <= startsAt)
              ? text.endsBefore
              : undefined;
    setStopped(why);
    if (why !== undefined || startsAt === undefined || endsAt === undefined) {
      write.clear();
      return;
    }
    const fields: NoticeFields = {
      text: words,
      pageId: link.target === 'url' || link.target === '' ? null : link.target,
      url,
      startsAt,
      endsAt,
    };
    const answer = await write.run(
      () => (notice ? changeNotice(notice.id, fields) : addNotice(fields)),
      { done: notice ? text.saved : text.added },
    );
    if (answer?.ok) {
      if (!notice) {
        form.reset();
        setLink(start);
      }
      onDone?.();
    }
  };

  const time = (name: 'startsAt' | 'endsAt', value: string | null, hint: string) => (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={`${base}-${name}`}>
        {text[name]}
      </label>
      <input
        id={`${base}-${name}`}
        name={name}
        type="datetime-local"
        className={ui.input}
        defaultValue={value === null ? '' : toMadridField(value)}
        aria-describedby={describedBy(`${base}-${name}-pista`, error ? errorId : undefined)}
      />
      <span id={`${base}-${name}-pista`} className={ui.hint}>
        {hint}
      </span>
    </div>
  );

  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-texto`}>
          {text.text}
        </label>
        <input
          ref={first}
          id={`${base}-texto`}
          name="text"
          className={ui.input}
          defaultValue={notice?.text ?? ''}
          required
          maxLength={160}
          aria-describedby={describedBy(`${base}-texto-pista`, error ? errorId : undefined)}
        />
        <span id={`${base}-texto-pista`} className={ui.hint}>
          {text.textHint}
        </span>
      </div>
      <LinkTarget
        id={base}
        target={link.target}
        url={link.url}
        pages={pages}
        errorId={error ? errorId : undefined}
        text={text.link}
        onChange={(change) => setLink((was) => ({ ...was, ...change }))}
      />
      <div className={ui.fieldRowForm}>
        <div className={ui.fieldRow}>
          {time('startsAt', notice?.startsAt ?? now, text.timeHint)}
          {time('endsAt', notice?.endsAt ?? null, text.endsAtHint)}
        </div>
      </div>
      <FormError id={errorId} message={error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {notice ? text.save : text.add}
        </button>
        {onDone ? (
          <button type="button" className={ui.textButton} onClick={onDone}>
            {text.cancel}
          </button>
        ) : null}
      </div>
    </form>
  );
};

/** What Publicación does with a notice that hasn't ended: change it in place, or take it off the site now. */
export const NoticeActions = ({
  notice,
  now,
  pages,
  text,
}: {
  notice: Notice;
  now: string;
  pages: readonly PageOption[];
  text: NoticeText;
}) => {
  const [editing, setEditing] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    if (!editing && opened.current) {
      opener.current?.focus();
    }
  }, [editing]);

  if (editing) {
    return (
      <NoticeForm
        notice={notice}
        now={now}
        pages={pages}
        text={text}
        onDone={() => setEditing(false)}
      />
    );
  }
  return (
    <div className={ui.rowActions}>
      <button
        ref={opener}
        type="button"
        className={ui.textButton}
        aria-label={fill(text.edit, { text: notice.text })}
        onClick={() => {
          opened.current = true;
          setEditing(true);
        }}
      >
        {text.editShort}
      </button>
      <ConfirmAction
        label={fill(text.end.label, { text: notice.text })}
        short={text.end.short}
        text={{
          question: text.end.question,
          confirm: text.end.confirm,
          cancel: text.cancel,
          done: text.end.done,
          errors: text.errors,
        }}
        run={() => endNotice(notice.id)}
      />
    </div>
  );
};
