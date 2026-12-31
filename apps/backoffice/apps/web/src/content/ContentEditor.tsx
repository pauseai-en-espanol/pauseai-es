'use client';

import { NOT_SAID } from '@backoffice/domain/authorship';
import { contentProblems, inSectionOrder, sectionOrderIn } from '@backoffice/domain/content';
import { type DoubtPage, doubtProblems } from '@backoffice/domain/doubts';
import { contentNarrow, paper } from '@pauseai-es/site-ui/look';
import { cx } from '@styled-system/css';
import { useRouter } from 'next/navigation';
import { type FormEvent, useDeferredValue, useMemo, useState } from 'react';

import { describedBy } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useUnsaved } from '@/ui/use-unsaved';
import { useWrite } from '@/ui/useWrite';

import type { Against } from './against';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentKind, Revision } from './types';

import { createContent, type RevisionFields, saveRevision } from './actions';
import { coverChange, madeChanges, type Written } from './compare';
import { ComparedChanges } from './ComparedChanges';
import { CoverField } from './CoverField';
import {
  type DoubtDraft,
  doubtMissing,
  doubtOf,
  draftOf,
  isSameDoubt,
  themeIn,
} from './doubt-draft';
import { DoubtHead, DoubtTexts } from './DoubtFields';
import { linkPlaces } from './link-places';
import { LinkWarnings } from './LinkWarnings';
import { MadeFields } from './MadeFields';
import { MarkdownField } from './MarkdownField';
import * as navigation from './navigation-styles';
import { PageOnSite } from './PageOnSite';
import { PagePreview } from './PagePreview';
import { ViewSwitch } from './PageViews';
import { SITE_PATH } from './path';
import { SiteSize } from './SiteFrame';
import * as styles from './styles';
import { type ContentText, problemText } from './text';
import { useLater } from './use-later';
import { useSiteSize } from './use-site-size';
import { useAgainst, useView, type View } from './use-view';

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** Where a new doubt's address starts: under the page that shows it. */
const doubtsRoot = (page: DoubtPage | undefined): string => (page ? `${page.path}/` : '');

/**
 * A page or a doubt written in place (content spec §4, step C2, and §3d): for a new one its address; then its title,
 * description and body, or a doubt's own fields, with what the API would refuse listed as it's typed, and beside it the page as the site would show it. The
 * same page can be seen whole, within the site, and by what changes in it from another version, saved or not. Saving is a new
 * revision, which becomes the draft; publishing is separate (PublishButtons).
 */
export const ContentEditor = ({
  kind = 'page',
  item,
  doubtPageId,
  against = null,
  around,
  text,
  siteText,
}: {
  kind?: ContentKind;
  /** For a new doubt, the page that will show it, where one was chosen. */
  doubtPageId?: string | undefined;
  /** The item edited, with its draft; none for a new one. */
  item: { id: string; path: string; draft: Revision } | null;
  /** What it's compared with; none for a new one. */
  against?: Against | null;
  around: SiteAround;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const isDoubt = kind === 'doubt';
  const { doubtPages } = around;
  const links = useLater(around.links);
  const [path, setPath] = useState(
    item?.path ??
      (isDoubt ? doubtsRoot(doubtPages.find(({ id }) => id === doubtPageId) ?? doubtPages[0]) : ''),
  );
  const [title, setTitle] = useState(item?.draft.title ?? '');
  const [description, setDescription] = useState(item?.draft.description ?? '');
  const [descriptionShown, setDescriptionShown] = useState(item?.draft.descriptionShown ?? true);
  const [body, setBody] = useState(item?.draft.body ?? '');
  const [cover, setCover] = useState(item?.draft.cover ?? null);
  const [authorship, setAuthorship] = useState(item?.draft.authorship ?? NOT_SAID);
  const [doubt, setDoubt] = useState(() => draftOf(item?.draft.doubt ?? null, doubtPages));
  // What stopped the last save, as it was then: the alert isn't rewritten (and re-announced) at every keystroke.
  const [stopped, setStopped] = useState<string>();
  const base = item ? `contenido-${item.id}` : 'contenido-nuevo';
  const words = text.editor;

  const views: View[] = against === null ? ['texto', 'previa'] : ['texto', 'previa', 'cambios'];
  const [view, setView] = useView(views);
  const { narrow, setNarrow } = useSiteSize();
  // The preview and the changes follow the typing without holding it back.
  const written = useDeferredValue(
    useMemo(
      (): Written => ({
        title: title.trim(),
        description: optional(description),
        descriptionShown,
        body,
        cover,
        authorship,
        doubt: isDoubt ? doubtOf(doubt) : null,
      }),
      [title, description, descriptionShown, body, cover, authorship, isDoubt, doubt],
    ),
  );
  const compared = useAgainst(against, written);
  const isUnsaved =
    item !== null &&
    (title.trim() !== item.draft.title ||
      optional(description) !== item.draft.description ||
      descriptionShown !== item.draft.descriptionShown ||
      body !== item.draft.body ||
      coverChange(item.draft.cover, cover) !== undefined ||
      madeChanges(item.draft.authorship, authorship).length > 0 ||
      (isDoubt && !isSameDoubt(doubt, draftOf(item.draft.doubt, doubtPages))));

  /** A new one's, which is unsaved from its first word. */
  const isBegun =
    item === null &&
    (cover !== null ||
      [title, description, body, doubt.claim, doubt.answer, doubt.sources, doubt.keywords].some(
        (one) => one.trim() !== '',
      ));
  useUnsaved(isUnsaved || isBegun, words.leave);

  const changeBody = (next: string) => {
    setStopped(undefined);
    setBody(next);
  };

  const changeDoubt = (next: DoubtDraft) => {
    setStopped(undefined);
    setDoubt(next);
    // A new one's address goes under the page its theme is of, unless it's written already.
    const page = themeIn(doubtPages, next.themeId)?.page;
    if (!item && page && doubtPages.some((one) => path === doubtsRoot(one))) {
      setPath(doubtsRoot(page));
    }
  };

  const address = path.trim();
  const above = (one: string) => one.slice(0, one.lastIndexOf('/'));
  const shown = around.pages.filter((page) => page.kind === 'page' && page.published);
  const order = isDoubt ? undefined : sectionOrderIn(written.body);
  const under =
    order === undefined
      ? null
      : inSectionOrder(
          shown.filter((page) => above(page.path) === address),
          order,
        ).flatMap((page) => page.cover ?? []);

  const problems = contentProblems(body);
  const ofDoubt = isDoubt ? doubtProblems(doubtOf(doubt)) : {};
  const errorId = `${base}-error`;
  const error = stopped ?? write.error;

  /** What stops the save, the first of it, in the order of the form. */
  const refusal = (): string | undefined => {
    if (!item && address === '') {
      return words.pathMissing;
    }
    if (!item && !SITE_PATH.test(address)) {
      return words.pathInvalid;
    }
    if (title.trim() === '') {
      return isDoubt ? text.doubt.questionMissing : words.titleMissing;
    }
    const missing = isDoubt ? doubtMissing(doubt) : undefined;
    if (missing) {
      return text.doubt.missing[missing];
    }
    const wrong = [...(ofDoubt.answer ?? []), ...problems, ...(ofDoubt.sources ?? [])];
    return wrong.length === 0
      ? undefined
      : `${words.problems} ${wrong.map((problem) => problemText(problem, text.problem)).join(' ')}`;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const why = refusal();
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      setView('texto');
      return;
    }
    const fields: RevisionFields = {
      title: title.trim(),
      description: optional(description),
      descriptionShown,
      body,
      // Kept as they are where there are any: articles' (content spec §3), which the editor no longer writes.
      happenedOn: item?.draft.happenedOn ?? null,
      byline: item?.draft.byline ?? null,
      cover,
      authorship,
      doubt: isDoubt ? doubtOf(doubt) : null,
    };
    if (item) {
      await write.run(() => saveRevision(item.id, fields), { done: words.saved });
      return;
    }
    const answer = await write.run(() => createContent({ kind, path: address, ...fields }), {
      done: isDoubt ? text.doubt.created : words.created,
      refresh: false,
    });
    const id = answer?.ok ? answer.body.id : undefined;
    if (typeof id === 'string') {
      router.push(`/contenido/${encodeURIComponent(id)}`);
    }
  };

  const linkWarnings =
    links === null ? null : (
      <LinkWarnings id={base} path={address} page={written} site={links} text={text.links} />
    );

  const places = linkPlaces(address, body, around.pages, links);

  const bodyField = (
    <MarkdownField
      id={`${base}-texto`}
      label={isDoubt ? text.doubt.body : words.body}
      hint={isDoubt ? text.doubt.bodyHint : words.bodyHint}
      value={body}
      onChange={changeBody}
      problems={problems}
      maxLength={200_000}
      {...(isDoubt ? { lines: 14 } : {})}
      errorId={error ? errorId : undefined}
      library={around.library}
      places={places}
      text={text}
    />
  );

  return (
    <form method="post" className={styles.editor} onSubmit={submit} noValidate>
      <div className={navigation.toolbar}>
        <ViewSwitch
          views={views}
          view={view}
          onView={setView}
          changes={compared.changes}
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
            path={address}
            page={written}
            around={around}
            narrow={narrow}
            text={text}
            siteText={siteText}
          />
        </section>
      ) : view === 'cambios' && against ? (
        <section aria-label={text.changes.label}>
          <ComparedChanges
            {...{ against, compared, around, narrow, text, siteText }}
            path={address}
            page={written}
            onNarrow={setNarrow}
          />
        </section>
      ) : (
        <>
          <div className={isDoubt ? undefined : styles.head}>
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
                    {isDoubt ? text.doubt.pathHint : words.pathHint}
                  </span>
                </div>
              )}
              <div className={ui.field}>
                <label className={ui.label} htmlFor={`${base}-titulo`}>
                  {isDoubt ? text.doubt.question : words.titleLabel}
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
              {isDoubt ? (
                <DoubtHead
                  id={base}
                  draft={doubt}
                  onChange={changeDoubt}
                  errorId={error ? errorId : undefined}
                  pages={doubtPages}
                  text={text}
                />
              ) : (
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
                  <label className={ui.checkbox}>
                    <input
                      type="checkbox"
                      checked={descriptionShown}
                      onChange={(event) => setDescriptionShown(event.target.checked)}
                    />
                    {words.descriptionShown}
                  </label>
                </div>
              )}
              <MadeFields
                id={`${base}-hecha`}
                authorship={authorship}
                onChange={setAuthorship}
                isAssistants={item?.draft.byAssistant ?? false}
                text={text.made}
              />
            </div>
            {isDoubt ? null : (
              <CoverField
                id={`${base}-imagen`}
                cover={cover}
                onChange={setCover}
                title={written.title}
                kicker={
                  shown.find((page) => page.path === above(address))?.title ?? text.cover.site
                }
                under={under}
                library={around.library}
                text={text}
              />
            )}
          </div>
          <div className={styles.editorLayout}>
            <div>
              {isDoubt ? (
                <DoubtTexts
                  id={base}
                  draft={doubt}
                  onChange={changeDoubt}
                  errorId={error ? errorId : undefined}
                  body={bodyField}
                  places={places}
                  text={text}
                />
              ) : (
                bodyField
              )}
              {linkWarnings}
            </div>
            <section aria-labelledby={`${base}-vista-previa`} className={ui.field}>
              <h2 id={`${base}-vista-previa`} className={ui.label}>
                {words.preview}
              </h2>
              {body.trim() === '' && (!isDoubt || doubt.answer.trim() === '') ? (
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
                      path={address}
                      page={written}
                      pages={around.pages}
                      doubts={around.doubts}
                      images={around.library.images}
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
