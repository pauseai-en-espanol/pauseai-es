'use client';

import { contentProblems } from '@backoffice/domain/content';
import { contentNarrow, paper } from '@pauseai-es/site-ui/look';
import { cx } from '@styled-system/css';
import { useRouter } from 'next/navigation';
import { type FormEvent, useDeferredValue, useMemo, useState } from 'react';

import { describedBy } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { Written } from './compare';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { Revision } from './types';

import { createContent, type RevisionFields, saveRevision } from './actions';
import { Changes } from './Changes';
import * as navigation from './navigation-styles';
import { PagePreview } from './PagePreview';
import { PageOnSite, ViewSwitch } from './PageViews';
import { SITE_PATH } from './path';
import { SiteSize } from './SiteFrame';
import * as styles from './styles';
import { type ContentText, problemText } from './text';
import { useSiteSize } from './use-site-size';
import { useChanges, useView, type View } from './use-view';

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/**
 * A page written in place (content spec §4, step C2): for a new one its address; then its title, description and
 * body, with what the API would refuse listed as it's typed, and beside it the page as the site would show it. The
 * same page can be seen whole, within the site, and by what it would change there, saved or not. Saving is a new
 * revision, which becomes the draft; publishing is separate (PublishButtons).
 */
export const ContentEditor = ({
  item,
  shown = null,
  around,
  text,
  siteText,
}: {
  /** The item edited, with its draft; none for a new one. */
  item: { id: string; path: string; draft: Revision } | null;
  /** The version the site shows; none where it shows none. */
  shown?: Written | null;
  around: SiteAround;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const [path, setPath] = useState(item?.path ?? '');
  const [title, setTitle] = useState(item?.draft.title ?? '');
  const [description, setDescription] = useState(item?.draft.description ?? '');
  const [body, setBody] = useState(item?.draft.body ?? '');
  // What stopped the last save, as it was then: the alert isn't rewritten (and re-announced) at every keystroke.
  const [stopped, setStopped] = useState<string>();
  const base = item ? `contenido-${item.id}` : 'contenido-nuevo';
  const words = text.editor;

  const views: View[] = shown === null ? ['texto', 'previa'] : ['texto', 'previa', 'cambios'];
  const [view, setView] = useView(views);
  const { narrow, setNarrow } = useSiteSize();
  // The preview and the changes follow the typing without holding it back.
  const written = useDeferredValue(
    useMemo(
      (): Written => ({ title: title.trim(), description: optional(description), body }),
      [title, description, body],
    ),
  );
  const changes = useChanges(shown, written);
  const isUnsaved =
    item !== null &&
    (title.trim() !== item.draft.title ||
      optional(description) !== item.draft.description ||
      body !== item.draft.body);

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
    const address = path.trim();
    const why =
      !item && address === ''
        ? words.pathMissing
        : !item && !SITE_PATH.test(address)
          ? words.pathInvalid
          : title.trim() === ''
            ? words.titleMissing
            : problems.length > 0
              ? `${words.problems} ${problems.map((problem) => problemText(problem, text.problem)).join(' ')}`
              : undefined;
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      setView('texto');
      return;
    }
    const fields: RevisionFields = {
      title: title.trim(),
      description: optional(description),
      body,
      // Kept as they are where there are any: articles' (content spec §3), which the editor no longer writes.
      happenedOn: item?.draft.happenedOn ?? null,
      byline: item?.draft.byline ?? null,
    };
    if (item) {
      await write.run(() => saveRevision(item.id, fields), { done: words.saved });
      return;
    }
    const answer = await write.run(
      () => createContent({ kind: 'page', path: address, ...fields }),
      { done: words.created, refresh: false },
    );
    const id = answer?.ok ? answer.body.id : undefined;
    if (typeof id === 'string') {
      router.push(`/contenido/${encodeURIComponent(id)}`);
    }
  };

  return (
    <form method="post" className={styles.editor} onSubmit={submit} noValidate>
      <div className={navigation.toolbar}>
        <ViewSwitch
          views={views}
          view={view}
          onView={setView}
          changes={changes}
          text={text.views}
        />
        {view === 'previa' ? (
          <SiteSize narrow={narrow} onChange={setNarrow} text={siteText} />
        ) : null}
        <div className={navigation.toolbarEnd}>
          <button type="submit" className={ui.button} aria-disabled={write.pending}>
            {item ? words.save : words.create}
          </button>
        </div>
        {isUnsaved ? <p className={navigation.state}>{words.unsaved}</p> : null}
      </div>
      <FormError id={errorId} message={error} />
      {view === 'previa' ? (
        <section aria-label={words.preview}>
          <PageOnSite
            path={path.trim()}
            page={written}
            around={around}
            narrow={narrow}
            text={text}
            siteText={siteText}
          />
        </section>
      ) : view === 'cambios' && changes ? (
        <section aria-label={text.changes.label}>
          <Changes changes={changes} text={text.changes} />
        </section>
      ) : (
        <>
          <div className={styles.fields}>
            {item ? null : (
              <div className={ui.field}>
                <label className={ui.label} htmlFor={`${base}-direccion`}>
                  {words.path}
                </label>
                <input
                  id={`${base}-direccion`}
                  name="path"
                  className={ui.input}
                  value={path}
                  onChange={(event) => setPath(event.target.value)}
                  required
                  maxLength={200}
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby={describedBy(
                    `${base}-direccion-pista`,
                    error ? errorId : undefined,
                  )}
                />
                <span id={`${base}-direccion-pista`} className={ui.hint}>
                  {words.pathHint}
                </span>
              </div>
            )}
            <div className={ui.field}>
              <label className={ui.label} htmlFor={`${base}-titulo`}>
                {words.titleLabel}
              </label>
              <input
                id={`${base}-titulo`}
                name="title"
                className={ui.input}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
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
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={300}
                aria-describedby={`${base}-descripcion-pista`}
              />
              <span id={`${base}-descripcion-pista`} className={ui.hint}>
                {words.descriptionHint}
              </span>
            </div>
          </div>
          <div className={styles.editorLayout}>
            <div className={ui.field}>
              <label className={ui.label} htmlFor={`${base}-texto`}>
                {words.body}
              </label>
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
              <span id={`${base}-texto-pista`} className={ui.hint}>
                {words.bodyHint}
              </span>
            </div>
            <section aria-labelledby={`${base}-vista-previa`} className={ui.field}>
              <h2 id={`${base}-vista-previa`} className={ui.label}>
                {words.preview}
              </h2>
              {body.trim() === '' ? (
                <p className={ui.hint}>{words.previewEmpty}</p>
              ) : (
                <div
                  className={cx(paper, styles.beside)}
                  role="group"
                  aria-labelledby={`${base}-vista-previa`}
                  // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable
                  tabIndex={0}
                >
                  <div className={cx(contentNarrow, styles.besideRoom)}>
                    <PagePreview
                      path={path.trim()}
                      page={written}
                      pages={around.pages}
                      narrow
                      onBody={changeBody}
                      text={text.blocks}
                    />
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </form>
  );
};
