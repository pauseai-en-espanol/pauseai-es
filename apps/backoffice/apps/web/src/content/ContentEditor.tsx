'use client';

import { contentProblems } from '@backoffice/domain/content';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { PageOption } from './navigation-draft';
import type { Revision } from './types';

import { createContent, type RevisionFields, saveRevision } from './actions';
import { SITE_PATH } from './path';
import { Preview } from './Preview';
import * as styles from './styles';
import { type ContentText, problemText } from './text';

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/**
 * A page written in place (content spec §4, step C2): for a new one its address; then its title, description and
 * body, with what the API would refuse listed as it's typed, and beside it the body as the site would show it. Saving is a new revision, which becomes the
 * draft; publishing is separate (PublishButtons).
 */
export const ContentEditor = ({
  item,
  subpages = [],
  text,
}: {
  /** The item edited, with its draft; none for a new one. */
  item: { id: string; draft: Revision } | null;
  /** The pages right under it, which its preview shows and puts in order. */
  subpages?: readonly PageOption[];
  text: ContentText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const [body, setBody] = useState(item?.draft.body ?? '');
  // What stopped the last save, as it was then: the alert isn't rewritten (and re-announced) at every keystroke.
  const [stopped, setStopped] = useState<string>();
  const base = item ? `contenido-${item.id}` : 'contenido-nuevo';
  const words = text.editor;

  const changeBody = (next: string) => {
    setStopped(undefined);
    setBody(next);
  };

  const problems = contentProblems(body);
  const problemsId = `${base}-problemas`;
  const errorId = `${base}-error`;
  const error = stopped ?? write.error;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const path = item ? '' : formText(form, 'path').trim();
    const title = formText(form, 'title').trim();
    const why =
      !item && path === ''
        ? words.pathMissing
        : !item && !SITE_PATH.test(path)
          ? words.pathInvalid
          : title === ''
            ? words.titleMissing
            : problems.length > 0
              ? `${words.problems} ${problems.map((problem) => problemText(problem, text.problem)).join(' ')}`
              : undefined;
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      return;
    }
    const fields: RevisionFields = {
      title,
      description: optional(formText(form, 'description')),
      body,
      // Kept as they are where there are any: articles' (content spec §3), which the editor no longer writes.
      happenedOn: item?.draft.happenedOn ?? null,
      byline: item?.draft.byline ?? null,
    };
    if (item) {
      await write.run(() => saveRevision(item.id, fields), { done: words.saved });
      return;
    }
    const answer = await write.run(() => createContent({ kind: 'page', path, ...fields }), {
      done: words.created,
      refresh: false,
    });
    const id = answer?.ok ? answer.body.id : undefined;
    if (typeof id === 'string') {
      router.push(`/contenido/${encodeURIComponent(id)}`);
    }
  };

  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      {item ? null : (
        <>
          <div className={ui.field}>
            <label className={ui.label} htmlFor={`${base}-direccion`}>
              {words.path}
            </label>
            <input
              id={`${base}-direccion`}
              name="path"
              className={ui.input}
              required
              maxLength={200}
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={describedBy(`${base}-direccion-pista`, error ? errorId : undefined)}
            />
            <span id={`${base}-direccion-pista`} className={ui.hint}>
              {words.pathHint}
            </span>
          </div>
        </>
      )}
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-titulo`}>
          {words.titleLabel}
        </label>
        <input
          id={`${base}-titulo`}
          name="title"
          className={ui.input}
          defaultValue={item?.draft.title ?? ''}
          required
          maxLength={200}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-descripcion`}>
          {words.description}
        </label>
        <input
          id={`${base}-descripcion`}
          name="description"
          className={ui.input}
          defaultValue={item?.draft.description ?? ''}
          maxLength={300}
          aria-describedby={`${base}-descripcion-pista`}
        />
        <span id={`${base}-descripcion-pista`} className={ui.hint}>
          {words.descriptionHint}
        </span>
      </div>
      <div className={styles.editorLayout}>
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${base}-texto`}>
            {words.body}
          </label>
          <span id={`${base}-texto-pista`} className={ui.hint}>
            {words.bodyHint}
          </span>
          <textarea
            id={`${base}-texto`}
            className={styles.bodyInput}
            value={body}
            onChange={(event) => changeBody(event.target.value)}
            maxLength={200_000}
            spellCheck
            aria-invalid={problems.length > 0}
            aria-describedby={describedBy(
              `${base}-texto-pista`,
              problems.length > 0 && problemsId,
              error ? errorId : undefined,
            )}
          />
          {problems.length > 0 ? (
            <div id={problemsId}>
              <p className={ui.label}>{words.problems}</p>
              <ul className={styles.problems}>
                {problems.map((problem) => (
                  <li
                    key={`${problem.kind}-${problem.line}-${'name' in problem ? problem.name : ''}`}
                  >
                    {problemText(problem, text.problem)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <section aria-labelledby={`${base}-vista-previa`}>
          <h2 id={`${base}-vista-previa`} className={ui.h2}>
            {words.preview}
          </h2>
          {body.trim() === '' ? (
            <p className={ui.hint}>{words.previewEmpty}</p>
          ) : (
            <Preview body={body} subpages={subpages} onBody={changeBody} text={text.blocks} />
          )}
        </section>
      </div>
      <FormError id={errorId} message={error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {item ? words.save : words.create}
        </button>
      </div>
    </form>
  );
};
