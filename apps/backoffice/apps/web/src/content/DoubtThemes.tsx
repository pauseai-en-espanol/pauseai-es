'use client';

import type { DoubtTheme } from '@backoffice/domain/doubts';

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { formText } from '@/auth/client';
import { fill } from '@/fill';
import { ConfirmAction } from '@/ui/ConfirmAction';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ThemesText } from './themes-text';

import { addTheme, orderThemes, removeTheme, renameTheme } from './actions';
import * as styles from './theme-styles';

type Way = 'up' | 'down';

/** A theme of the page's: how many doubts are under it, published or not, and their list. */
export interface ThemeWithDoubts extends DoubtTheme {
  count: number;
  list: ReactNode;
}

const NameField = ({ id, name, label }: { id: string; name?: string; label: string }) => (
  <div className={ui.field}>
    <label className={ui.label} htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      name="name"
      className={ui.input}
      defaultValue={name}
      required
      maxLength={60}
      autoComplete="off"
    />
  </div>
);

/** A theme's name, and the form that changes it in all its doubts. */
const ThemeName = ({
  theme,
  canChange,
  text,
  children,
}: {
  theme: ThemeWithDoubts;
  canChange: boolean;
  text: ThemesText;
  /** Its other buttons. */
  children: ReactNode;
}) => {
  const { id, name, count } = theme;
  const field = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [isWriting, setWriting] = useState(false);
  const wasWriting = useRef(false);
  const write = useWrite(text.errors);

  useEffect(() => {
    if (isWriting) {
      form.current?.querySelector('input')?.focus();
    } else if (wasWriting.current) {
      opener.current?.focus();
    }
    wasWriting.current = isWriting;
  }, [isWriting]);

  const rename = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = formText(event.currentTarget, 'name').trim();
    if (typed === name) {
      setWriting(false);
      return;
    }
    const answer = await write.run(() => renameTheme(id, typed), { done: text.renamed });
    if (answer?.ok) {
      setWriting(false);
    }
  };

  return isWriting ? (
    <form
      ref={form}
      method="post"
      className={styles.nameForm}
      onSubmit={(event) => void rename(event)}
    >
      <NameField id={field} name={name} label={text.nameLabel} />
      <button type="submit" className={ui.button} aria-disabled={write.pending}>
        {text.save}
      </button>
      <button
        type="button"
        className={ui.secondaryButton}
        onClick={() => {
          write.clear();
          setWriting(false);
        }}
      >
        {text.cancel}
      </button>
      <FormError message={write.error} />
    </form>
  ) : (
    <div className={styles.head}>
      <div className={styles.name}>
        <h3>{name}</h3>
        {count === 0 ? <p className={ui.hint}>{text.none}</p> : null}
      </div>
      {canChange ? (
        <>
          {children}
          <button
            ref={opener}
            type="button"
            className={ui.secondaryButton}
            aria-label={fill(text.renameNamed, { name })}
            onClick={() => setWriting(true)}
          >
            {text.rename}
          </button>
          {count > 0 ? null : (
            <ConfirmAction
              label={fill(text.removeNamed, { name })}
              short={text.remove}
              text={{
                question: fill(text.removeQuestion, { name }),
                confirm: text.removeYes,
                cancel: text.cancel,
                done: text.removed,
                errors: text.errors,
              }}
              run={() => removeTheme(id)}
            />
          )}
        </>
      ) : null}
    </div>
  );
};

/**
 * The themes of a page that shows doubts (content spec §3d), in their order, each with its doubts: both roles add one;
 * Publicación renames, moves and takes them off, on the site at once.
 */
export const DoubtThemes = ({
  pageId,
  themes,
  canChange,
  text,
}: {
  pageId: string;
  themes: readonly ThemeWithDoubts[];
  /** Publicación. */
  canChange: boolean;
  text: ThemesText;
}) => {
  const base = useId();
  const list = useRef<HTMLOListElement>(null);
  const [moved, setMoved] = useState<{ id: string; way: Way }>();
  const moving = useWrite(text.errors);
  const adding = useWrite(text.errors);
  const place = themes.findIndex(({ id }) => id === moved?.id);

  // The button stays under the finger or the focus wherever its theme goes, for it to be pressed again.
  useEffect(() => {
    if (moved) {
      list.current
        ?.querySelector<HTMLElement>(`[data-move="${moved.way} ${moved.id}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [moved, place]);

  const move = async (index: number, way: Way) => {
    const to = index + (way === 'up' ? -1 : 1);
    const [theme, other] = [themes[index], themes[to]];
    if (theme === undefined || other === undefined) {
      return;
    }
    const order = themes.map(({ id }) =>
      id === theme.id ? other.id : id === other.id ? theme.id : id,
    );
    setMoved({ id: theme.id, way });
    await moving.run(() => orderThemes(pageId, order), {
      done: fill(text.moved, {
        name: theme.name,
        place: String(to + 1),
        count: String(themes.length),
      }),
    });
  };

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const answer = await adding.run(() => addTheme(pageId, formText(form, 'name').trim()), {
      done: text.added,
    });
    if (answer?.ok) {
      form.reset();
    }
  };

  const button = (theme: ThemeWithDoubts, index: number, way: Way) => (
    <button
      type="button"
      className={ui.editButton}
      data-move={`${way} ${theme.id}`}
      aria-label={fill(text[way], { name: theme.name })}
      aria-disabled={moving.pending || index === (way === 'up' ? 0 : themes.length - 1)}
      onClick={() => void move(index, way)}
    >
      {way === 'up' ? '↑' : '↓'}
    </button>
  );

  return (
    <>
      {themes.length === 0 ? (
        <p className={ui.text}>{text.empty}</p>
      ) : (
        <ol ref={list} className={styles.list}>
          {themes.map((theme, index) => (
            <li key={theme.id}>
              <ThemeName theme={theme} canChange={canChange} text={text}>
                {button(theme, index, 'up')}
                {button(theme, index, 'down')}
              </ThemeName>
              {theme.count === 0 ? null : (
                <details className={styles.doubts}>
                  <summary>
                    {theme.count === 1 ? text.one : fill(text.many, { count: String(theme.count) })}
                    <span className={ui.srOnly}>: {theme.name}</span>
                  </summary>
                  {theme.list}
                </details>
              )}
            </li>
          ))}
        </ol>
      )}
      <FormError message={moving.error} />
      <form method="post" className={styles.nameForm} onSubmit={(event) => void add(event)}>
        <NameField id={`${base}-nuevo`} label={text.add} />
        <button type="submit" className={ui.secondaryButton} aria-disabled={adding.pending}>
          {text.addSubmit}
        </button>
        <FormError message={adding.error} />
      </form>
    </>
  );
};
