import type { ContentProblem } from '@backoffice/domain/content';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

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
  text: ContentText;
}) => {
  const problemsId = `${id}-problemas`;
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {label}
      </label>
      <textarea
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
