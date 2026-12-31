import {
  type Authorship,
  TRANSLATED_BY,
  type TranslatedBy,
  WRITTEN_BY,
  type WrittenBy,
} from '@backoffice/domain/authorship';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

import type { ContentText } from './text';

import * as styles from './styles';

/** What isn't said, among the options. */
const NONE = '';

/**
 * How a version was made (content spec §3e): how it was written and, where it's a translation, translated. After one of
 * the writing assistant's, which never says that people wrote it or read it through, the hint asks whoever has.
 */
export const MadeFields = ({
  id,
  authorship,
  onChange,
  isAssistants,
  text,
}: {
  id: string;
  authorship: Authorship;
  onChange: (authorship: Authorship) => void;
  /** Whether the version it starts from is the assistant's. */
  isAssistants: boolean;
  text: ContentText['made'];
}) => {
  const option = (by: TranslatedBy | WrittenBy, label: string) => (
    <option key={by} value={by}>
      {label}
    </option>
  );
  return (
    <div role="group" aria-labelledby={`${id}-nombre`} className={ui.field}>
      <span id={`${id}-nombre`} className={ui.label}>
        {text.label}
      </span>
      <span id={`${id}-pista`} className={ui.hint}>
        {isAssistants ? `${text.hint} ${text.hintAssistant}` : text.hint}
      </span>
      <div className={styles.made}>
        <select
          aria-label={text.writtenLabel}
          aria-describedby={describedBy(`${id}-pista`)}
          className={ui.input}
          value={authorship.written ?? NONE}
          onChange={({ target }) =>
            onChange({
              ...authorship,
              written: WRITTEN_BY.find((by) => by === target.value) ?? null,
            })
          }
        >
          <option value={NONE}>{text.written.none}</option>
          {WRITTEN_BY.map((by) => option(by, text.written[by]))}
        </select>
        <select
          aria-label={text.translatedLabel}
          className={ui.input}
          value={authorship.translated ?? NONE}
          onChange={({ target }) =>
            onChange({
              ...authorship,
              translated: TRANSLATED_BY.find((by) => by === target.value) ?? null,
            })
          }
        >
          <option value={NONE}>{text.translated.none}</option>
          {TRANSLATED_BY.map((by) => option(by, text.translated[by]))}
        </select>
      </div>
    </div>
  );
};
