import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { Change } from './compare';
import type { ContentText } from './text';

import { Parts } from './Marks';
import * as styles from './styles';

const whereOf = ({ what, under }: Change, text: ContentText['changes']): string =>
  what === 'text'
    ? under === null
      ? text.start
      : fill(text.under, { heading: under })
    : text[what];

/**
 * What changes from one version to another (content spec §4), one after another: each under the heading it's in, what
 * goes struck through and what comes underlined.
 */
export const Changes = ({
  changes,
  text,
}: {
  changes: readonly Change[];
  text: ContentText['changes'];
}) => (
  <ol className={styles.changes}>
    {changes.map((change, index) => (
      <li key={index}>
        <p className={ui.hint}>{whereOf(change, text)}</p>
        <p>
          {change.what === 'descriptionShown' ? (
            text[change.parts[0]?.kind === 'removed' ? 'underTitleNo' : 'underTitleYes']
          ) : (
            <Parts parts={change.parts} text={text} />
          )}
        </p>
      </li>
    ))}
  </ol>
);
