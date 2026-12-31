import type { Authorship, TranslatedBy, WrittenBy } from '@backoffice/domain/authorship';

import { faLanguage } from '@fortawesome/free-solid-svg-icons/faLanguage';
import { faMicrochip } from '@fortawesome/free-solid-svg-icons/faMicrochip';
import { faPen } from '@fortawesome/free-solid-svg-icons/faPen';

import type { IconDrawing } from './icons.js';

import { css } from '../styled-system/css/index.js';
import { drawing } from './drawing.js';
import { Icon } from './Icon.js';

const PEN = drawing(faPen);
const LANGUAGE = drawing(faLanguage);
const CHIP = drawing(faMicrochip);

const styles = {
  list: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    mt: '4',
    p: '0',
    listStyle: 'none',
    '& li': {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '2',
      px: '3',
      py: '1',
      bg: 'surface',
      border: '1px solid',
      borderColor: 'border',
      borderRadius: 'full',
      fontSize: '0.9rem',
      lineHeight: '1.4',
    },
    // One of two lines keeps its icon as it is, and by the first.
    '& svg': { flexShrink: '0' },
  }),
};

export interface MadeWords {
  written: Record<WrittenBy, string>;
  translated: Record<TranslatedBy, string>;
}

/** Whoever began it: people, by hand, or the AI. */
const WRITTEN: Record<WrittenBy, IconDrawing> = {
  people: PEN,
  people_with_ai: PEN,
  ai_reviewed: CHIP,
  ai: CHIP,
};

/** How a text was made (content spec §3e), under its title: how it was written and, if it was, translated. */
export const Made = ({
  authorship: { written, translated },
  words,
}: {
  authorship: Authorship;
  words: MadeWords;
}) =>
  written === null && translated === null ? null : (
    <ul className={styles.list}>
      {written === null ? null : (
        <li>
          <Icon drawing={WRITTEN[written]} height={14} />
          {words.written[written]}
        </li>
      )}
      {translated === null ? null : (
        <li>
          <Icon drawing={LANGUAGE} height={14} />
          {words.translated[translated]}
        </li>
      )}
    </ul>
  );
