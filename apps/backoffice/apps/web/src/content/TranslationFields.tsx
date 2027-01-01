import { TRANSLATED_BY, type TranslatedBy } from '@backoffice/domain/authorship';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { Change } from './compare';
import type { ContentText } from './text';
import type { Revision } from './types';

import { Changes } from './Changes';
import * as styles from './styles';

/** What the editor of a translation has that a page's doesn't (ADR-0005 of the repository). */

/** What the original says now that it didn't when it was translated, and whether the translation says it already. */
export const OriginalChanges = ({
  id,
  changes,
  isUpToDate,
  onUpToDate,
  text,
}: {
  id: string;
  changes: readonly Change[];
  isUpToDate: boolean;
  onUpToDate: (isUpToDate: boolean) => void;
  text: ContentText;
}) => (
  <section className={styles.originalChanges} aria-labelledby={`${id}-cambios-original`}>
    <h3 id={`${id}-cambios-original`} className={ui.label}>
      {text.translation.changed}
    </h3>
    <p className={ui.text}>{text.translation.changedIntro}</p>
    <Changes changes={changes} text={text.changes} />
    <div className={ui.field}>
      <label className={ui.checkbox}>
        <input
          type="checkbox"
          checked={isUpToDate}
          onChange={(event) => onUpToDate(event.target.checked)}
          aria-describedby={`${id}-al-dia-pista`}
        />
        {text.translation.upToDate}
      </label>
      <span id={`${id}-al-dia-pista`} className={ui.hint}>
        {text.translation.upToDateHint}
      </span>
    </div>
  </section>
);

/** How it was translated, which each one says: how it was written is the original's. */
export const TranslatedField = ({
  id,
  translated,
  onChange,
  errorId,
  isAssistants,
  text,
}: {
  id: string;
  translated: TranslatedBy | null;
  onChange: (translated: TranslatedBy | null) => void;
  errorId: string | undefined;
  /** Whether the version it starts from is the assistant's. */
  isAssistants: boolean;
  text: ContentText;
}) => (
  <div className={ui.field}>
    <label className={ui.label} htmlFor={id}>
      {text.made.translatedLabel}
    </label>
    <select
      id={id}
      className={ui.input}
      value={translated ?? ''}
      onChange={({ target }) => onChange(TRANSLATED_BY.find((by) => by === target.value) ?? null)}
      required
      aria-describedby={describedBy(`${id}-pista`, errorId)}
    >
      {translated === null ? <option value="">{text.translation.madeChoose}</option> : null}
      {TRANSLATED_BY.map((by) => (
        <option key={by} value={by}>
          {text.made.translated[by]}
        </option>
      ))}
    </select>
    <span id={`${id}-pista`} className={ui.hint}>
      {isAssistants
        ? `${text.translation.madeHint} ${text.made.hintAssistant}`
        : text.translation.madeHint}
    </span>
  </div>
);

/** The original's texts that aren't in its page's drawing, beside their fields. */
export const OriginalHead = ({
  original,
  isQuestion,
  text,
}: {
  original: Revision;
  /** Whether its section shows its pages as questions. */
  isQuestion: boolean;
  text: ContentText;
}) => {
  const said = [
    [isQuestion ? text.texts.question : text.editor.titleLabel, original.title],
    [text.texts.claim, original.claim],
    [text.editor.description, original.description],
    [text.texts.keywords, original.keywords],
  ] as const;
  return (
    <div className={styles.originalHead}>
      <h3 className={ui.label}>{text.translation.inSpanish}</h3>
      <dl lang="es">
        {said.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt className={ui.hint}>{name}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </div>
  );
};

/** So many are shown; the rest are counted. */
const SOME = 3;
const MOST_LETTERS = 140;

/** A piece of the text without its links' addresses, cut short. */
const inBrief = (piece: string): string => {
  const words = piece.replaceAll(/\[([^\]]*)\]\([^)]*\)/gu, '$1');
  return words.length > MOST_LETTERS ? `${words.slice(0, MOST_LETTERS).trimEnd()}…` : words;
};

/** What of the text nobody has translated yet: it stops nothing, since a quote may be left as it is. */
export const StillInSpanish = ({
  id,
  pieces,
  text,
}: {
  id: string;
  pieces: readonly string[];
  text: ContentText['translation'];
}) =>
  pieces.length === 0 ? null : (
    <section className={styles.linkWarnings} aria-labelledby={`${id}-sin-traducir`}>
      <h3 id={`${id}-sin-traducir`} className={ui.label}>
        {text.still}
      </h3>
      <p>
        {pieces.length === 1
          ? text.stillOne
          : fill(text.stillMany, { count: String(pieces.length) })}
      </p>
      <ul className={styles.problems} lang="es">
        {pieces.slice(0, SOME).map((piece, index) => (
          <li key={index}>{inBrief(piece)}</li>
        ))}
      </ul>
      {pieces.length > SOME ? (
        <p>{fill(text.stillMore, { count: String(pieces.length - SOME) })}</p>
      ) : null}
    </section>
  );
