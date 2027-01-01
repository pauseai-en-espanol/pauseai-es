'use client';

import type { Section } from '@backoffice/domain/section-pages';

import Link from 'next/link';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { TextsDraft } from './page-texts';
import type { ContentText } from './text';

import { MarkdownField } from './MarkdownField';
import { wordCount } from './page-texts';

/** What a page says besides its title, its description and its body (content spec §3d). */
interface Fields {
  id: string;
  draft: TextsDraft;
  onChange: (draft: TextsDraft) => void;
  text: ContentText['texts'];
}

/** What the last save was stopped by, and where a text's links may lead. */
interface Written {
  errorId: string | undefined;
  problems: Parameters<typeof MarkdownField>[0]['problems'];
  places: LinkPlaces;
  words: ContentText;
}

const LineField = ({
  id,
  name,
  label,
  hint,
  maxLength,
  draft,
  onChange,
}: Omit<Fields, 'text'> & {
  name: 'claim' | 'keywords';
  label: string;
  hint: string;
  maxLength: number;
}) => (
  <div className={ui.field}>
    <label className={ui.label} htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      className={ui.input}
      value={draft[name]}
      onChange={(event) => onChange({ ...draft, [name]: event.target.value })}
      maxLength={maxLength}
      aria-describedby={`${id}-pista`}
    />
    <span id={`${id}-pista`} className={ui.hint}>
      {hint}
    </span>
  </div>
);

/** How what the page answers is usually said. */
export const ClaimField = ({ id, text, ...fields }: Fields) => (
  <LineField
    id={`${id}-frase`}
    name="claim"
    label={text.claim}
    hint={text.claimHint}
    maxLength={200}
    {...fields}
  />
);

/** The words it's looked for with that are nowhere else in it. */
export const KeywordsField = ({ id, text, ...fields }: Fields) => (
  <LineField
    id={`${id}-palabras`}
    name="keywords"
    label={text.keywords}
    hint={text.keywordsHint}
    maxLength={300}
    {...fields}
  />
);

/** Which of its section's themes it's under, or none. */
export const ThemeField = ({
  id,
  draft,
  onChange,
  section,
  errorId,
  text,
}: Fields & { section: Section; errorId: string | undefined }) => (
  <div className={ui.field}>
    <label className={ui.label} htmlFor={`${id}-tema`}>
      {text.theme}
    </label>
    <select
      id={`${id}-tema`}
      className={ui.input}
      value={section.themes.some((theme) => theme.id === draft.themeId) ? draft.themeId : ''}
      onChange={({ target }) => onChange({ ...draft, themeId: target.value })}
      aria-describedby={describedBy(`${id}-tema-pista`, errorId)}
    >
      <option value="">{text.themeNone}</option>
      {section.themes.map((theme) => (
        <option key={theme.id} value={theme.id}>
          {theme.name}
        </option>
      ))}
    </select>
    <span id={`${id}-tema-pista`} className={ui.hint}>
      {text.themeHint}{' '}
      <Link href={`/contenido/${section.id}#paginas`} className={ui.link}>
        {section.title}
      </Link>
      .
    </span>
  </div>
);

/** The short answer: what is read where the page is listed as a question, and what its own page starts with. */
export const AnswerField = ({
  id,
  draft,
  onChange,
  text,
  errorId,
  problems,
  places,
  words,
}: Fields & Written) => (
  <MarkdownField
    id={`${id}-respuesta`}
    label={text.answer}
    hint={fill(text.answerHint, { count: String(wordCount(draft.answer)) })}
    value={draft.answer}
    onChange={(answer) => onChange({ ...draft, answer })}
    problems={problems}
    maxLength={3000}
    lines={9}
    errorId={errorId}
    places={places}
    text={words}
  />
);

/** Where it all comes from. */
export const SourcesField = ({
  id,
  draft,
  onChange,
  text,
  errorId,
  problems,
  places,
  words,
}: Fields & Written) => (
  <MarkdownField
    id={`${id}-fuentes`}
    label={text.sources}
    hint={text.sourcesHint}
    value={draft.sources}
    onChange={(sources) => onChange({ ...draft, sources })}
    problems={problems}
    maxLength={5000}
    lines={7}
    errorId={errorId}
    places={places}
    text={words}
  />
);
