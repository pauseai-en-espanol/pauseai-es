import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { Change, Part } from './compare';
import type { ContentText } from './text';

import { Parts } from './Marks';
import * as styles from './styles';

const whereOf = ({ what, under }: Change, text: ContentText['changes']): string =>
  what === 'text'
    ? under === null
      ? text.start
      : fill(text.under, { heading: under })
    : text[what];

/** What a change says: in words of its own, or its words with what goes and what comes. */
const Said = ({
  change: { what, said, made, parts },
  text,
}: {
  change: Change;
  text: ContentText['changes'];
}) => {
  if (said) {
    return text[said];
  }
  if (made) {
    const words: Partial<Record<string, string>> =
      what === 'translated' ? text.made.translated : text.made.written;
    const way = (kind: Part['kind'], by: string | null): Part => ({
      kind,
      text: words[by ?? 'none'] ?? '',
    });
    return <Parts parts={[way('removed', made.before), way('added', made.after)]} text={text} />;
  }
  return <Parts parts={parts} text={text} />;
};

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
          <Said change={change} text={text} />
        </p>
      </li>
    ))}
  </ol>
);
