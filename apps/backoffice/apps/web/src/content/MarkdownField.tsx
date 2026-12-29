import type { ContentProblem } from '@backoffice/domain/content';

import { useRef } from 'react';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { ImageLibrary } from './types';

import { FormatBar } from './FormatBar';
import * as styles from './styles';
import { type ContentText, problemText } from './text';

/** A text in Markdown (content spec §4), with what the API would refuse in it listed as it's typed. */
export const MarkdownField = ({
  id,
  label,
  hint,
  value,
  onChange,
  problems,
  maxLength,
  lines,
  errorId,
  library,
  places,
  text,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  problems: readonly ContentProblem[];
  maxLength: number;
  /** How tall it is; as tall as the screen where it isn't said, a page's text. */
  lines?: number;
  /** The form's error, while there is one. */
  errorId: string | undefined;
  /** The pictures to put in it, where it takes them, and blocks with them. */
  library?: ImageLibrary;
  places: LinkPlaces;
  text: ContentText;
}) => {
  const field = useRef<HTMLTextAreaElement>(null);
  const problemsId = `${id}-problemas`;
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {label}
      </label>
      <FormatBar
        of={label}
        field={field}
        value={value}
        onChange={onChange}
        places={places}
        library={library}
        text={text}
      />
      <textarea
        ref={field}
        id={id}
        className={lines === undefined ? styles.bodyInput : styles.textInput}
        rows={lines}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        spellCheck
        aria-invalid={problems.length > 0}
        aria-describedby={describedBy(`${id}-pista`, problems.length > 0 && problemsId, errorId)}
      />
      {problems.length > 0 ? (
        <div id={problemsId}>
          <p className={ui.label}>{text.editor.problems}</p>
          <ul className={styles.problems}>
            {problems.map((problem) => (
              <li key={`${problem.kind}-${problem.line}-${'name' in problem ? problem.name : ''}`}>
                {problemText(problem, text.problem)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <span id={`${id}-pista`} className={ui.hint}>
        {hint}
      </span>
    </div>
  );
};
