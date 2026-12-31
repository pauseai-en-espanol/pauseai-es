'use client';

import { type DoubtPage, doubtProblems } from '@backoffice/domain/doubts';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { ContentText } from './text';

import { type DoubtDraft, doubtOf, themeIn, wordCount } from './doubt-draft';
import { MarkdownField } from './MarkdownField';
import * as styles from './styles';

interface Fields {
  id: string;
  draft: DoubtDraft;
  onChange: (draft: DoubtDraft) => void;
  errorId: string | undefined;
  text: ContentText;
}

/** How a doubt is usually said, and the theme it's under: one of those of the pages that show doubts, if it's its own. */
export const DoubtHead = ({
  id,
  draft,
  onChange,
  errorId,
  pages,
  text,
}: Fields & {
  /** None for a translation, which is under its original's theme. */
  pages: readonly DoubtPage[] | null;
}) => {
  const words = text.doubt;
  const withThemes = (pages ?? []).filter(({ themes }) => themes.length > 0);
  const options = ({ themes }: DoubtPage) =>
    themes.map((theme) => (
      <option key={theme.id} value={theme.id}>
        {theme.name}
      </option>
    ));
  return (
    <>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-frase`}>
          {words.claim}
        </label>
        <input
          id={`${id}-frase`}
          className={ui.input}
          value={draft.claim}
          onChange={(event) => onChange({ ...draft, claim: event.target.value })}
          maxLength={200}
          aria-describedby={`${id}-frase-pista`}
        />
        <span id={`${id}-frase-pista`} className={ui.hint}>
          {words.claimHint}
        </span>
      </div>
      {pages === null ? null : (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-tema`}>
            {words.theme}
          </label>
          <select
            id={`${id}-tema`}
            className={ui.input}
            value={draft.themeId}
            onChange={({ target }) =>
              onChange({
                ...draft,
                themeId: target.value,
                theme: themeIn(pages, target.value)?.theme.name ?? '',
              })
            }
            required
            aria-describedby={describedBy(`${id}-tema-pista`, errorId)}
          >
            {draft.themeId === '' ? <option value="">{words.themeChoose}</option> : null}
            {withThemes.length > 1
              ? withThemes.map((page) => (
                  <optgroup key={page.id} label={page.title}>
                    {options(page)}
                  </optgroup>
                ))
              : withThemes.map(options)}
          </select>
          <span id={`${id}-tema-pista`} className={ui.hint}>
            {words.themeHint}{' '}
            {pages.map((page, index) => (
              <Fragment key={page.id}>
                {index === 0 ? null : ', '}
                <Link href={`/contenido/${page.id}#dudas`} className={ui.link}>
                  {page.title}
                </Link>
              </Fragment>
            ))}
            .
          </span>
        </div>
      )}
    </>
  );
};

/** A doubt's texts: its short answer, its long one (`body`), its sources and the words it's looked for with. */
export const DoubtTexts = ({
  id,
  draft,
  onChange,
  errorId,
  body,
  places,
  text,
}: Fields & { body: ReactNode; places: LinkPlaces }) => {
  const words = text.doubt;
  const problems = doubtProblems(doubtOf(draft));
  return (
    <div className={styles.texts}>
      <MarkdownField
        id={`${id}-respuesta`}
        label={words.answer}
        hint={fill(words.answerHint, { count: String(wordCount(draft.answer)) })}
        value={draft.answer}
        onChange={(answer) => onChange({ ...draft, answer })}
        problems={problems.answer ?? []}
        maxLength={3000}
        lines={9}
        errorId={errorId}
        places={places}
        text={text}
      />
      {body}
      <MarkdownField
        id={`${id}-fuentes`}
        label={words.sources}
        hint={words.sourcesHint}
        value={draft.sources}
        onChange={(sources) => onChange({ ...draft, sources })}
        problems={problems.sources ?? []}
        maxLength={5000}
        lines={7}
        errorId={errorId}
        places={places}
        text={text}
      />
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-palabras`}>
          {words.keywords}
        </label>
        <input
          id={`${id}-palabras`}
          className={ui.input}
          value={draft.keywords}
          onChange={(event) => onChange({ ...draft, keywords: event.target.value })}
          maxLength={300}
          aria-describedby={`${id}-palabras-pista`}
        />
        <span id={`${id}-palabras-pista`} className={ui.hint}>
          {words.keywordsHint}
        </span>
      </div>
    </div>
  );
};
