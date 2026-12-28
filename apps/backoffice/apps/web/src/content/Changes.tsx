import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { Change } from './compare';
import type { ContentText } from './text';

import * as styles from './styles';

const whereOf = ({ what, under }: Change, text: ContentText['changes']): string =>
  what === 'text'
    ? under === null
      ? text.start
      : fill(text.under, { heading: under })
    : text[what];

/**
 * What would change on the site (content spec §4): each change under the heading it's in, what goes struck through and
 * what comes underlined, each said in words to a screen reader too.
 */
export const Changes = ({
  changes,
  text,
}: {
  changes: readonly Change[];
  text: ContentText['changes'];
}) =>
  changes.length === 0 ? (
    <p className={ui.text}>{text.none}</p>
  ) : (
    <>
      <p className={ui.text}>{text.intro}</p>
      <ol className={styles.changes}>
        {changes.map((change, index) => (
          <li key={index}>
            <p className={ui.hint}>{whereOf(change, text)}</p>
            <p>
              {change.parts.map((part, place) =>
                part.kind === 'same' ? (
                  <span key={place}>{part.text}</span>
                ) : part.kind === 'removed' ? (
                  <del key={place}>
                    <span className={ui.srOnly}>{text.removed} </span>
                    {part.text}
                  </del>
                ) : (
                  <ins key={place}>
                    <span className={ui.srOnly}>{text.added} </span>
                    {part.text}
                  </ins>
                ),
              )}
            </p>
          </li>
        ))}
      </ol>
    </>
  );
