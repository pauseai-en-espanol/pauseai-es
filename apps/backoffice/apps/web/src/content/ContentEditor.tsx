'use client';

import { NOT_SAID } from '@backoffice/domain/authorship';
import { contentProblems, inSectionOrder, sectionShownIn } from '@backoffice/domain/content';
import { translationPath } from '@backoffice/domain/languages';
import { textProblems } from '@backoffice/domain/section-pages';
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
import type { Revision } from './types';

import { createContent, createTranslation, type RevisionFields, saveRevision } from './actions';
import { coverChange, madeChanges, type Written } from './compare';
import { ComparedChanges } from './ComparedChanges';
import { CoverField } from './CoverField';
import { linkPlaces } from './link-places';
import { LinkWarnings } from './LinkWarnings';
import { MadeFields } from './MadeFields';
import { MarkdownField } from './MarkdownField';
import * as navigation from './navigation-styles';
import { draftOf, isSameSaid, saidOf, saysMore, type TextsDraft } from './page-texts';
import { PageOnSite } from './PageOnSite';
import { PagePreview } from './PagePreview';
import { ViewSwitch } from './PageViews';
import { SITE_PATH } from './path';
import { SiteSize } from './SiteFrame';
import * as styles from './styles';
import { type ContentText, problemText } from './text';
import { AnswerField, ClaimField, KeywordsField, SourcesField, ThemeField } from './TextFields';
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
import { WhereField } from './WhereField';

const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * A page written in place (content spec §4, step C2, and §3d): for a new one where it goes and its address; then its
 * title, its texts and its body, those its section needs first and the others folded, with what the API would refuse
 * listed as it's typed, and beside it the page as the site would show it. The same page can be seen whole, within the
 * site, and by what changes in it from another version, saved or not. Saving is a new revision, which becomes the
 * draft; publishing is separate (PublishButtons).
 *
 * A translation (ADR-0005 of the repository) has its original beside it instead, with what changed there since; its
 * cover, its theme and how it was written are the original's.
 */
export const ContentEditor = ({
  item,
  sectionId,
  against = null,
  translation = null,
  around,
  text,
  siteText,
}: {
  /** For a new one, the section it goes in, where one was chosen. */
  sectionId?: string | undefined;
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
  const { sections } = around;
  const links = useLater(around.links);
  const original = translation?.original;
  const start = !item && translation ? startOf(translation) : null;
  const draft = item?.draft ?? start?.draft;
  const chosen = sections.find(({ id }) => id === sectionId);
  const [path, setPath] = useState(item?.path ?? start?.path ?? (chosen ? `${chosen.path}/` : ''));
  // A new translation's follows its title until someone writes another.
  const [isPathWritten, setPathWritten] = useState(false);
  const [title, setTitle] = useState(draft?.title ?? '');
  const [description, setDescription] = useState(draft?.description ?? '');
  const [descriptionShown, setDescriptionShown] = useState(draft?.descriptionShown ?? true);
  const [findable, setFindable] = useState(draft?.findable ?? true);
  const [body, setBody] = useState(draft?.body ?? '');
  const [cover, setCover] = useState(draft?.cover ?? null);
  const [authorship, setAuthorship] = useState(draft?.authorship ?? NOT_SAID);
  const [texts, setTexts] = useState(() => draftOf(draft ?? null));
  /** Whether the translation says what the original says now; for whoever translates to say. */
  const [isUpToDate, setUpToDate] = useState(false);
  // What few pages have is folded, but where there's something in it already.
  const [isSayingFirst] = useState(
    () =>
      (draft !== undefined && saysMore(draft)) ||
      (original !== undefined && saysMore(original.current)),
  );
  const [isAbout] = useState(() => draft?.description != null || draft?.cover != null);
  // What stopped the last save, as it was then: the alert isn't rewritten (and re-announced) at every keystroke.
  const [stopped, setStopped] = useState<string>();
  const base = item ? `contenido-${item.id}` : 'contenido-nuevo';
  const words = text.editor;

  const address = path.trim();
  // The site has the pages around a translation that its original has around it.
  const place = original?.path ?? address;
  const section = sections.find((one) => one.path === above(place));
  /** Whether its section shows its pages as questions, and this is one. */
  const isQuestion = section?.view === 'questions';
  const themes = section?.themes;
  // A translation is under its original's theme.
  const themeId = original ? (original.current.themeId ?? '') : texts.themeId;
  const said = useMemo(() => saidOf({ ...texts, themeId }, themes ?? []), [texts, themeId, themes]);
  const saved = saidOf({ ...draftOf(draft ?? null), ...(original && { themeId }) }, themes ?? []);
  const isSaidSame = isSameSaid(said, saved);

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
        findable,
        body,
        cover,
        authorship,
        ...said,
      }),
      [title, description, descriptionShown, findable, body, cover, authorship, said],
    ),
  );
  const compared = useAgainst(against, written);
  const isUnsaved =
    item !== null &&
    (title.trim() !== item.draft.title ||
      optional(description) !== item.draft.description ||
      descriptionShown !== item.draft.descriptionShown ||
      findable !== item.draft.findable ||
      body !== item.draft.body ||
      coverChange(item.draft.cover, cover) !== undefined ||
      madeChanges(item.draft.authorship, authorship).length > 0 ||
      isUpToDate ||
      !isSaidSame);

  /** A new one's, which is unsaved from its first word. */
  const isBegun =
    item === null &&
    (start
      ? title !== start.draft.title ||
        body !== start.draft.body ||
        optional(description) !== start.draft.description ||
        !isSaidSame
      : cover !== null ||
        saysMore(said) ||
        [title, description, body].some((one) => one.trim() !== ''));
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

  const changeTexts = (next: TextsDraft) => {
    setStopped(undefined);
    setTexts(next);
  };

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
  const shownPages = around.pages.filter((page) => page.published);
  const sectionShown = sectionShownIn(written.body);
  const under =
    sectionShown === undefined
      ? null
      : inSectionOrder(
          shownPages.filter((page) => above(page.path) === address),
          sectionShown.order,
        ).flatMap((page) => page.cover ?? []);

  /** «Traducir con IA» (ADR-0009): what it fills, and what goes back with it when it's undone. */
  const translatable = {
    texts: {
      title,
      description,
      claim: texts.claim,
      answer: texts.answer,
      body,
      sources: texts.sources,
      keywords: texts.keywords,
    } satisfies Texts,
    translated: authorship.translated,
    isUpToDate,
  };
  const isBehind = originalChanges.length > 0;
  const fillWith = ({ texts: next, translated, isUpToDate: is }: typeof translatable) => {
    const { title: nextTitle, description: nextDescription, body: nextBody, ...others } = next;
    setStopped(undefined);
    changeTitle(nextTitle);
    setDescription(nextDescription);
    setBody(nextBody);
    setTexts({ ...texts, ...others });
    setAuthorship({ ...authorship, translated });
    setUpToDate(is);
  };

  const problems = contentProblems(body);
  const inTexts = textProblems(said);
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
      return isQuestion ? text.texts.questionMissing : words.titleMissing;
    }
    if (said.answer === null && (original ? original.current.answer !== null : isQuestion)) {
      return text.texts.answerMissing;
    }
    if (translation && authorship.translated === null) {
      return text.translation.madeMissing;
    }
    const wrong = [...(inTexts.answer ?? []), ...problems, ...(inTexts.sources ?? [])];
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
    const { theme: _theme, ...saying } = said;
    const fields: RevisionFields = {
      title: title.trim(),
      description: optional(description),
      descriptionShown,
      findable,
      body,
      // Kept as they are where there are any, from before (content spec §3): the editor no longer writes them.
      happenedOn: item?.draft.happenedOn ?? null,
      byline: item?.draft.byline ?? null,
      cover,
      authorship,
      ...saying,
    };
    if (item) {
      // With nothing new in Spanish, it's made from what is there now, whatever version it is.
      const translatedFrom =
        now && (isUpToDate || originalChanges.length === 0) ? { translatedFrom: now.id } : {};
      const answer = await write.run(
        () => saveRevision(item.id, { ...fields, ...translatedFrom }),
        { done: words.saved },
      );
      if (answer?.ok) {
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
          : createContent({ path: address, ...fields }),
      {
        done: translation ? text.translation.created : words.created,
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

  /** What every field of its texts has (TextFields.tsx). */
  const ofTexts = {
    id: base,
    draft: texts,
    onChange: changeTexts,
    text: text.texts,
    errorId: error ? errorId : undefined,
  };
  const inMarkdown = { ...ofTexts, places, words: text };
  const claimField = (
    <ClaimField id={base} draft={texts} onChange={changeTexts} text={text.texts} />
  );
  const answerField = <AnswerField {...inMarkdown} problems={inTexts.answer ?? []} />;
  const sourcesFields = (
    <>
      <SourcesField {...inMarkdown} problems={inTexts.sources ?? []} />
      <KeywordsField id={base} draft={texts} onChange={changeTexts} text={text.texts} />
    </>
  );
  const bodyField = (
    <MarkdownField
      id={`${base}-texto`}
      label={isQuestion ? text.texts.longAnswer : words.body}
      hint={
        translation
          ? text.translation.bodyHint
          : isQuestion
            ? text.texts.longAnswerHint
            : words.bodyHint
      }
      value={body}
      onChange={changeBody}
      problems={problems}
      maxLength={200_000}
      {...(isQuestion ? { lines: 14 } : {})}
      errorId={error ? errorId : undefined}
      library={around.library}
      places={places}
      text={text}
    />
  );

  const descriptionField = (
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
        {isQuestion ? text.texts.descriptionHint : words.descriptionHint}
      </span>
      {translation ? null : (
        <>
          <label className={ui.checkbox}>
            <input
              type="checkbox"
              checked={descriptionShown}
              onChange={(event) => setDescriptionShown(event.target.checked)}
            />
            {words.descriptionShown}
          </label>
          <label className={ui.checkbox}>
            <input
              type="checkbox"
              checked={findable}
              onChange={(event) => setFindable(event.target.checked)}
            />
            {words.findable}
          </label>
        </>
      )}
    </div>
  );
  const coverField = (
    <CoverField
      id={`${base}-imagen`}
      cover={cover}
      onChange={setCover}
      title={written.title}
      kicker={shownPages.find((page) => page.path === above(address))?.title ?? text.cover.site}
      under={under}
      library={around.library}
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
          <div className={isQuestion && !translation ? undefined : styles.head}>
            <div className={styles.fields}>
              {item || translation || sections.length === 0 ? null : (
                <WhereField
                  id={`${base}-donde`}
                  path={path}
                  onPath={changePath}
                  sections={sections}
                  text={words}
                />
              )}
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
                      : words.pathHint}
                  </span>
                </div>
              )}
              <div className={ui.field}>
                <label className={ui.label} htmlFor={`${base}-titulo`}>
                  {isQuestion ? text.texts.question : words.titleLabel}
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
              {isQuestion ? claimField : null}
              {translation || !section || section.themes.length === 0 ? null : (
                <ThemeField {...ofTexts} section={section} />
              )}
              {isQuestion && !(original && original.current.description !== null)
                ? null
                : descriptionField}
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
              <OriginalHead original={original.current} isQuestion={isQuestion} text={text} />
            ) : isQuestion ? null : (
              coverField
            )}
          </div>
          <div className={styles.editorLayout}>
            <div>
              <div className={styles.texts}>
                {isQuestion ? answerField : null}
                {bodyField}
                {isQuestion ? (
                  <>
                    {sourcesFields}
                    {translation ? null : (
                      <details className={styles.more} open={isAbout}>
                        <summary>{text.texts.about}</summary>
                        <div className={styles.texts}>
                          {descriptionField}
                          {coverField}
                        </div>
                      </details>
                    )}
                  </>
                ) : (
                  <details className={styles.more} open={isSayingFirst}>
                    <summary>{text.texts.more}</summary>
                    <div className={styles.texts}>
                      {claimField}
                      {answerField}
                      {sourcesFields}
                    </div>
                  </details>
                )}
              </div>
              <StillInSpanish id={base} pieces={untranslated} text={text.translation} />
              {linkWarnings}
            </div>
            <section aria-labelledby={`${base}-vista-previa`} className={ui.field}>
              <h2 id={`${base}-vista-previa`} className={ui.label}>
                {original ? text.translation.inSpanish : words.preview}
              </h2>
              {!original && body.trim() === '' && !saysMore(said) ? (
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
                      sections={sections}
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
