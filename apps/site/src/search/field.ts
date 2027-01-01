import { css } from '@styled-system/css';

/** What the header's search and the results' page have in common: where what is looked for is written. */
export const label = css({ display: 'block', mb: '2', fontWeight: '700' });
export const field = css({
  position: 'relative',
  '& svg': {
    position: 'absolute',
    left: '4',
    top: '50%',
    translate: '0 -50%',
    color: 'muted',
    pointerEvents: 'none',
  },
});
export const input = css({
  w: 'full',
  minH: '52px',
  pl: '12',
  pr: '3',
  bg: 'surface',
  color: 'text',
  border: '1px solid',
  // An edge that shows what can be written in: 3:1 at least.
  borderColor: 'muted',
  borderRadius: 'lg',
  fontSize: '1.1rem',
});
