'use client';

import { NOT_SAID } from '@backoffice/domain/authorship';
import { contentProblems, inSectionOrder, sectionOrderIn } from '@backoffice/domain/content';
import { type DoubtPage, doubtProblems } from '@backoffice/domain/doubts';
import { translationPath } from '@backoffice/domain/languages';
import { contentNarrow, paper } from '@pauseai-es/site-ui/look';
import { cx } from '@styled-system/css';
import { useRouter } from 'next/navigation';
import { type FormEvent, useDeferredValue, useMemo, useState } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useUnsaved } from '@/ui/use-unsaved';
import { useWrite } from '@/ui/useWrite';

import type { Against } from './against';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentKind, Revision } from './types';

import { createContent, createTranslation, type RevisionFields, saveRevision } from './actions';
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
import { TranslateWithAI } from './TranslateWithAI';
import { askForPage, type Texts } from './translating';
import { startOf, stillInSpanish, type Translation, wordChanges } from './translation';
import {
  OriginalChanges,
  OriginalHead,
  StillInSpanish,
  TranslatedField,
} from './TranslationFields';
import { useLater } from './use-later';
import { useSiteSize } from './use-site-size';
import { sayReplaced } from './use-to-publish';
import { useAgainst, useView, type View } from './use-view';

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** Where a new doubt's address starts: under the page that shows it. */
const doubtsRoot = (page: DoubtPage | undefined): string => (page ? `${page.path}/` : '');

/**
 * A page or a doubt written in place (content spec §4, step C2, and §3d): for a new one its address; then its title,
 * description and body, or a doubt's own fields, with what the API would refuse listed as it's typed, and beside it the page as the site would show it. The
 * same page can be seen whole, within the site, and by what changes in it from another version, saved or not. Saving is a new
 * revision, which becomes the draft; publishing is separate (PublishButtons).
 *
 * A translation (ADR-0005 of the repository) has its original beside it instead, with what changed there since; its
 * cover, its theme and how it was written are the original's.
 */
export const ContentEditor = ({
  kind = 'page',
  item,
  doubtPageId,
  against = null,
  translation = null,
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
  /** What it translates; none for what is in Spanish. */
  translation?: Translation | null;
  around: SiteAround;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const isDoubt = kind === 'doubt';
  const { doubtPages } = around;
  const links = useLater(around.links);
  const original = translation?.original;
  const start = !item && translation ? startOf(translation) : null;
  const draft = item?.draft ?? start?.draft;
  const [path, setPath] = useState(
    item?.path ??
      start?.path ??
      (isDoubt ? doubtsRoot(doubtPages.find(({ id }) => id === doubtPageId) ?? doubtPages[0]) : ''),
  );
  // A new translation's follows its title until someone writes another.
  const [isPathWritten, setPathWritten] = useState(false);
  const [title, setTitle] = useState(draft?.title ?? '');
  const [description, setDescription] = useState(draft?.description ?? '');
  const [descriptionShown, setDescriptionShown] = useState(draft?.descriptionShown ?? true);
  const [body, setBody] = useState(draft?.body ?? '');
  const [cover, setCover] = useState(draft?.cover ?? null);
  const [authorship, setAuthorship] = useState(draft?.authorship ?? NOT_SAID);
  /** A doubt's fields as saved, under the theme its original has where it's a translation. */
  const doubtSaved = () =>
    draftOf(
      draft?.doubt
        ? { ...draft.doubt, ...(original && { themeId: original.current.doubt?.themeId ?? null }) }
        : null,
      doubtPages,
    );
  const [doubt, setDoubt] = useState(doubtSaved);
  /** Whether the translation says what the original says now; for whoever translates to say. */
  const [isUpToDate, setUpToDate] = useState(false);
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
      isUpToDate ||
      (isDoubt && !isSameDoubt(doubt, doubtSaved())));

  /** A new one's, which is unsaved from its first word. */
  const isBegun =
    item === null &&
    (start
      ? title !== start.draft.title ||
        body !== start.draft.body ||
        optional(description) !== start.draft.description ||
        (isDoubt && !isSameDoubt(doubt, doubtSaved()))
      : cover !== null ||
        [title, description, body, doubt.claim, doubt.answer, doubt.sources, doubt.keywords].some(
          (one) => one.trim() !== '',
        ));
  useUnsaved(isUnsaved || isBegun, words.leave);

  const changeBody = (next: string) => {
    setStopped(undefined);
    setBody(next);
  };

  const changeTitle = (next: string) => {
    setTitle(next);
    if (start && translation && !isPathWritten) {
      setPath(translationPath(translation.language, translation.section, next));
    }
  };

  const changePath = (next: string) => {
    setPathWritten(true);
    setPath(next);
  };

  const changeDoubt = (next: DoubtDraft) => {
    setStopped(undefined);
    setDoubt(next);
    // A new one's address goes under the page its theme is of, unless it's written already.
    const page = themeIn(doubtPages, next.themeId)?.page;
    if (!item && !translation && page && doubtPages.some((one) => path === doubtsRoot(one))) {
      setPath(doubtsRoot(page));
    }
  };

  const address = path.trim();
  // The site has the pages around a translation that its original has around it.
  const place = original?.path ?? address;
  const madeFrom = translation?.madeFrom ?? null;
  const now = original?.current;
  const originalChanges = useMemo(
    () => (madeFrom && now ? wordChanges(madeFrom, now) : []),
    [madeFrom, now],
  );
  const untranslated = useMemo(
    () => (translation ? stillInSpanish(translation, written) : []),
    [translation, written],
  );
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

  /** «Traducir con IA» (ADR-0009): what it fills, and what goes back with it when it's undone. */
  const translatable = {
    texts: {
      title,
      description,
      claim: doubt.claim,
      answer: doubt.answer,
      body,
      sources: doubt.sources,
      keywords: doubt.keywords,
    } satisfies Texts,
    translated: authorship.translated,
    isUpToDate,
  };
  const isBehind = originalChanges.length > 0;
  const fillWith = ({ texts, translated, isUpToDate: is }: typeof translatable) => {
    const { title: nextTitle, description: nextDescription, body: nextBody, ...ofTheDoubt } = texts;
    setStopped(undefined);
    changeTitle(nextTitle);
    setDescription(nextDescription);
    setBody(nextBody);
    setDoubt({ ...doubt, ...ofTheDoubt });
    setAuthorship({ ...authorship, translated });
    setUpToDate(is);
  };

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
    // A translation's theme is its original's, not for whoever translates it to put right.
    if (missing && !(translation && missing === 'theme')) {
      return text.doubt.missing[missing];
    }
    if (translation && authorship.translated === null) {
      return text.translation.madeMissing;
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
      // With nothing new in Spanish, it's made from what is there now, whatever version it is.
      const translatedFrom =
        now && (isUpToDate || originalChanges.length === 0) ? { translatedFrom: now.id } : {};
      const saved = await write.run(() => saveRevision(item.id, { ...fields, ...translatedFrom }), {
        done: words.saved,
      });
      if (saved?.ok) {
        sayReplaced(item.draft.id);
        setUpToDate(false);
      }
      return;
    }
    const answer = await write.run(
      () =>
        translation && now
          ? createTranslation(translation.original.id, {
              ...fields,
              language: translation.language,
              path: address,
              translatedFrom: now.id,
            })
          : createContent({ kind, path: address, ...fields }),
      {
        done: translation ? text.translation.created : isDoubt ? text.doubt.created : words.created,
        refresh: false,
      },
    );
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
      hint={
        translation ? text.translation.bodyHint : isDoubt ? text.doubt.bodyHint : words.bodyHint
      }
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
            path={place}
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
            path={place}
            page={written}
            onNarrow={setNarrow}
          />
        </section>
      ) : (
        <>
          {start ? <p className={ui.text}>{text.translation.start}</p> : null}
          {originalChanges.length === 0 ? null : (
            <OriginalChanges
              id={base}
              changes={originalChanges}
              isUpToDate={isUpToDate}
              onUpToDate={setUpToDate}
              text={text}
            />
          )}
          {translation?.translates && now ? (
            <TranslateWithAI
              id={`${base}-ia`}
              isUpdate={isBehind && !isUpToDate}
              isReplacing={item !== null || isBegun}
              now={translatable}
              ask={(isWanted) =>
                askForPage(
                  {
                    language: translation.language,
                    originalId: translation.original.id,
                    originalRevisionId: now.id,
                    ...(isBehind && !isUpToDate && madeFrom
                      ? {
                          update: { madeFromId: madeFrom.id, translation: translatable.texts },
                        }
                      : {}),
                  },
                  isWanted,
                )
              }
              onTexts={(texts) => fillWith({ texts, translated: 'ai', isUpToDate: isBehind })}
              onUndo={fillWith}
              text={text.translating}
            />
          ) : null}
          <div className={isDoubt && !translation ? undefined : styles.head}>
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
                    onChange={(event) => changePath(event.target.value)}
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
                    {translation
                      ? fill(text.translation.pathHint, { language: translation.language })
                      : isDoubt
                        ? text.doubt.pathHint
                        : words.pathHint}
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
                  onChange={(event) => changeTitle(event.target.value)}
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
                  pages={translation ? null : doubtPages}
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
                  {translation ? null : (
                    <label className={ui.checkbox}>
                      <input
                        type="checkbox"
                        checked={descriptionShown}
                        onChange={(event) => setDescriptionShown(event.target.checked)}
                      />
                      {words.descriptionShown}
                    </label>
                  )}
                </div>
              )}
              {translation ? (
                <TranslatedField
                  id={`${base}-traducida`}
                  translated={authorship.translated}
                  onChange={(translated) => setAuthorship({ ...authorship, translated })}
                  errorId={error ? errorId : undefined}
                  isAssistants={item?.draft.byAssistant ?? false}
                  text={text}
                />
              ) : (
                <MadeFields
                  id={`${base}-hecha`}
                  authorship={authorship}
                  onChange={setAuthorship}
                  isAssistants={item?.draft.byAssistant ?? false}
                  text={text.made}
                />
              )}
            </div>
            {original ? (
              <OriginalHead original={original.current} text={text} />
            ) : isDoubt ? null : (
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
              <StillInSpanish id={base} pieces={untranslated} text={text.translation} />
              {linkWarnings}
            </div>
            <section aria-labelledby={`${base}-vista-previa`} className={ui.field}>
              <h2 id={`${base}-vista-previa`} className={ui.label}>
                {original ? text.translation.inSpanish : words.preview}
              </h2>
              {!original && body.trim() === '' && (!isDoubt || doubt.answer.trim() === '') ? (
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
                      path={place}
                      page={original?.current ?? written}
                      pages={around.pages}
                      doubts={around.doubts}
                      images={around.library.images}
                      narrow
                      onBody={original ? undefined : changeBody}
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
