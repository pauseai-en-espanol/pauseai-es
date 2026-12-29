import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/** The pictures' own look: the library, what is about to be uploaded, and where one is chosen. */

/** Behind a picture with see-through parts, so they are seen as such. */
const CHECKED =
  'repeating-conic-gradient(rgb(0 0 0 / 0.08) 0 25%, transparent 0 50%) 50% / 1rem 1rem';

/** A file input drawn as a button, by its label: the browser's own says «Browse» in the browser's language. */
export const fileButton = css({
  position: 'relative',
  width: 'fit-content',
  '&:has(:focus-visible)': focusRing,
});

/** Pictures not uploaded yet, each beside what is said of it. */
export const pending = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '4',
  listStyle: 'none',
});
export const pendingItem = css({
  display: 'grid',
  gap: '4',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', sm: '10rem minmax(0, 1fr)' },
  alignItems: 'start',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
});
/** The picture itself, whole, however wide or tall it is. */
export const frame = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  aspectRatio: '4 / 3',
  overflow: 'hidden',
  borderRadius: 'md',
  bg: 'bg.subtle',
  color: 'fg.muted',
  fontSize: 'sm',
  textAlign: 'center',
  overflowWrap: 'anywhere',
  '& img': {
    position: 'absolute',
    inset: '0',
    margin: 'auto',
    maxWidth: '100%',
    maxHeight: '100%',
    background: CHECKED,
  },
});
/** The word before whoever a picture is by, and their name beside it; under it where there's no room. */
export const credit = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '3',
  '& > :first-child': { flex: '0 1 9rem' },
  '& > :last-child': { flex: '1 1 14rem', minWidth: '0' },
  '& input, & select': { width: '100%', minWidth: '0' },
});

export const fields = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  minWidth: '0',
});

/** The library, under what adds to it. */
export const library = css({ marginBlockStart: '8' });
/** As many beside each other as there's room for. */
export const grid = css({
  display: 'grid',
  gap: '5',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 17rem), 1fr))',
  listStyle: 'none',
  marginBlockStart: '4',
});
export const card = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  minWidth: '0',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  borderRadius: 'lg',
  '& > a': { borderRadius: 'md', _focusVisible: focusRing },
});
export const places = css({
  display: 'flex',
  flexWrap: 'wrap',
  columnGap: '3',
  listStyle: 'none',
});

/** Where one is chosen: smaller, and each a button. */
export const choices = css({
  display: 'grid',
  gap: '3',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 9.5rem), 1fr))',
  listStyle: 'none',
  '& button': {
    display: 'grid',
    gap: '1.5',
    alignContent: 'start',
    width: '100%',
    height: '100%',
    padding: '1.5',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.subtle',
    borderRadius: 'md',
    textAlign: 'start',
    fontSize: 'sm',
    cursor: 'pointer',
    _hover: { bg: 'bg.subtle', borderColor: 'border.default' },
    _focusVisible: focusRing,
  },
});
export const choiceName = css({ lineClamp: 2, overflowWrap: 'anywhere' });

/** One chosen, beside what is still to say of it. */
export const chosen = css({ maxWidth: '16rem', width: '100%' });
export const portrait = css({ width: '32', aspectRatio: '1' });
