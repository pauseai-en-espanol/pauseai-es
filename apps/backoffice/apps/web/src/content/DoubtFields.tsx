'use client';

import { doubtProblems } from '@backoffice/domain/doubts';
import { type ReactNode, useState } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { ContentText } from './text';

import { type DoubtDraft, doubtOf, wordCount } from './doubt-draft';
import { MarkdownField } from './MarkdownField';
import * as styles from './styles';

interface Fields {
  id: string;
  draft: DoubtDraft;
  onChange: (draft: DoubtDraft) => void;
  errorId: string | undefined;
  text: ContentText;
}

/** The list's own value for a theme that isn't in it: no theme has a comma. */
const OTHER = ',';

/** How a doubt is usually said, and the theme it's under: one there is already, or a new one. */
export const DoubtHead = ({
  id,
  draft,
  onChange,
  errorId,
  themes,
  text,
}: Fields & {
  /** Those the doubts have, by their letters. */
  themes: readonly string[];
}) => {
  const words = text.doubt;
  const [isNew, setNew] = useState(themes.length === 0);
  const themeInput = (
    <input
      id={isNew && themes.length > 0 ? `${id}-tema-nuevo` : `${id}-tema`}
      className={ui.input}
      value={draft.theme}
      onChange={(event) => onChange({ ...draft, theme: event.target.value })}
      maxLength={60}
      required
      aria-describedby={describedBy(`${id}-tema-pista`, errorId)}
    />
  );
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
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-tema`}>
          {words.theme}
        </label>
        {themes.length === 0 ? (
          themeInput
        ) : (
          <select
            id={`${id}-tema`}
            className={ui.input}
            value={isNew ? OTHER : draft.theme}
            onChange={(event) => {
              setNew(event.target.value === OTHER);
              onChange({ ...draft, theme: event.target.value === OTHER ? '' : event.target.value });
            }}
            required
            aria-describedby={describedBy(`${id}-tema-pista`, errorId)}
          >
            {draft.theme === '' && !isNew ? <option value="">{words.themeChoose}</option> : null}
            {themes.map((theme) => (
              <option key={theme}>{theme}</option>
            ))}
            <option value={OTHER}>{words.themeOther}</option>
          </select>
        )}
        {isNew && themes.length > 0 ? (
          <>
            <label className={ui.label} htmlFor={`${id}-tema-nuevo`}>
              {words.themeNew}
            </label>
            {themeInput}
          </>
        ) : null}
        <span id={`${id}-tema-pista`} className={ui.hint}>
          {words.themeHint}
        </span>
      </div>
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
  text,
}: Fields & { body: ReactNode }) => {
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
