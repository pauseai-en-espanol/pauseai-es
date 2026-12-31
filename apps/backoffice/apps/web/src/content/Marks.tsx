import type { BodyMark } from '@pauseai-es/site-ui/Body';

import { Fragment, type ReactNode } from 'react';

import { srOnly } from '@/ui/styles';

import type { Part } from './compare';
import type { ContentText } from './text';

import * as styles from './styles';

type MarkText = ContentText['changes'];

/** Words that go, struck through, or that come, underlined; said in words to a screen reader too. */
const WordsMark = ({
  kind,
  text,
  children,
}: {
  kind: 'added' | 'removed';
  text: Pick<MarkText, 'added' | 'removed'>;
  children: ReactNode;
}) =>
  kind === 'removed' ? (
    <del className={styles.wordsRemoved}>
      <span className={srOnly}>{text.removed} </span>
      {children}
    </del>
  ) : (
    <ins className={styles.wordsAdded}>
      <span className={srOnly}>{text.added} </span>
      {children}
    </ins>
  );

/** A text with what changes in it marked, the spaces around it left out. */
export const Parts = ({
  parts,
  text,
}: {
  parts: readonly Part[];
  text: Pick<MarkText, 'added' | 'removed'>;
}) =>
  parts.map(({ kind, text: words }, index) =>
    kind === 'same' || words.trim() === '' ? (
      <span key={index}>{words}</span>
    ) : (
      <Fragment key={index}>
        {words.slice(0, words.length - words.trimStart().length)}
        <WordsMark kind={kind} text={text}>
          {words.trim()}
        </WordsMark>
        {words.slice(words.trimEnd().length)}
      </Fragment>
    ),
  );

/**
 * What changes in a page's body, in its place (marked.ts): words, or whole blocks between a rule and what happens to
 * them, and how it was written where the words don't tell.
 */
export const Mark = ({
  mark: { kind, isBlock, was },
  text,
  children,
}: {
  mark: BodyMark;
  text: MarkText;
  children: ReactNode;
}) => {
  if (kind === 'changed') {
    return (
      <div className={styles.blockMark} data-kind={kind}>
        {was ? (
          <p className={styles.blockMarkLabel}>
            {text.blockChanged} <code>{was}</code>
          </p>
        ) : null}
        <div className={styles.blockMarkBody}>{children}</div>
      </div>
    );
  }
  if (!isBlock) {
    return (
      <WordsMark kind={kind} text={text}>
        {children}
      </WordsMark>
    );
  }
  return (
    <div className={styles.blockMark} data-kind={kind}>
      <p className={styles.blockMarkLabel}>
        {kind === 'removed' ? text.blockRemoved : text.blockAdded}
      </p>
      {kind === 'removed' ? (
        <del className={styles.blockMarkBody}>{children}</del>
      ) : (
        <ins className={styles.blockMarkBody}>{children}</ins>
      )}
    </div>
  );
};
