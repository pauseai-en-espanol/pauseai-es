import { css } from '@styled-system/css';

/** The editor of the site's short texts in another language. */

export const group = css({ marginBlockStart: '8' });
export const block = css({ marginBlockStart: '5', color: 'fg.muted' });
export const rows = css({ listStyle: 'none', padding: '0' });
/** A text and its translation, side by side where there's room. */
export const row = css({
  display: 'grid',
  gap: '2',
  columnGap: '6',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
  alignItems: 'start',
  paddingBlock: '2',
  borderBlockEndWidth: '1px',
  borderColor: 'border.subtle',
  // What has the focus is never under the bar at the bottom (WCAG 2.4.11).
  '& :is(input, textarea, button)': { scrollMarginBlockEnd: '8rem' },
});
/** Level with what is written in its field. */
export const spanish = css({
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line',
  paddingBlockStart: { base: '0', md: '2.5' },
});
export const picture = css({
  maxWidth: '10rem',
  height: 'auto',
  borderRadius: 'md',
  marginBlockEnd: '2',
});
export const translation = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  minWidth: '0',
});
/** The field, and how it is beside it where there's room. */
export const written = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '2',
  '& :is(input, textarea)': { flex: '1 1 14rem', minWidth: '0' },
});
export const area = css({ resize: 'vertical', paddingBlock: '2' });
/** How many are left, and what is done with them: in sight all along. */
export const bar = css({
  position: 'sticky',
  insetBlockEnd: '0',
  zIndex: '1',
  marginBlockStart: '6',
  paddingBlock: '3',
  bg: 'bg.canvas',
  borderBlockStartWidth: '1px',
  borderColor: 'border.default',
});
export const actions = css({ display: 'flex', flexWrap: 'wrap', gap: '2', alignItems: 'center' });
export const count = css({ marginInlineEnd: '2' });

/** «Traducir con IA lo que falta», before the texts. */
export const translating = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  alignItems: 'flex-start',
  maxWidth: '65ch',
  marginBlockEnd: '4',
  '& > p': { margin: '0' },
});
/** How it's going, or what came of it. */
export const translatingSaid = css({ fontWeight: 'semibold', _empty: { display: 'none' } });
