import { css } from '@styled-system/css';

/** A place's fields side by side while they fit, each its own height (PLAN R75): never squeezed into one line. */
export const row = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
  gap: '4',
  alignItems: 'start',
});
