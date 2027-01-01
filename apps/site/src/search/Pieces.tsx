import { css } from '@styled-system/css';

import type { Piece } from './find';

const styles = {
  text: css({
    bg: 'subtle',
    color: 'inherit',
    borderRadius: 'sm',
    px: '0.12em',
    boxDecorationBreak: 'clone',
  }),
  /** Under a title's words, as a marker would. */
  title: css({
    color: 'inherit',
    bg: 'transparent',
    backgroundImage:
      'linear-gradient(transparent 62%, color-mix(in srgb, {colors.brand} 60%, {colors.surface}) 62% 90%, transparent 90%)',
  }),
};

/** A text with what is looked for marked in it. */
export const Pieces = ({
  pieces,
  isTitle = false,
}: {
  pieces: readonly Piece[];
  isTitle?: boolean;
}) =>
  pieces.map(({ text, isHit }, index) =>
    isHit ? (
      <mark key={index} className={isTitle ? styles.title : styles.text}>
        {text}
      </mark>
    ) : (
      text
    ),
  );
