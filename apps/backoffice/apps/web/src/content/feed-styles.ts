import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/** Fuentes' own look: each feed in a box of its own, folded. */
export const list = css({ display: 'grid', gap: '4', gridTemplateColumns: 'minmax(0, 1fr)' });
export const adding = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '3',
  marginBlockEnd: '6',
});
export const adder = css({
  display: 'grid',
  gap: '4',
  maxWidth: '44rem',
  marginBlockEnd: '6',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'lg',
});
export const finder = css({ display: 'grid', gap: '3', '& input': { width: '100%' } });
export const found = css({ _focusVisible: focusRing });

export const feed = css({
  display: 'grid',
  gap: '3',
  gridTemplateColumns: 'minmax(0, 1fr)',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  borderRadius: 'lg',
});
export const head = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '3',
});
export const icon = css({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: '11',
  height: '11',
  borderRadius: 'md',
  bg: 'bg.subtle',
});
export const names = css({
  flex: '1 1 14rem',
  minWidth: '0',
  overflowWrap: 'anywhere',
  '& h2': { fontWeight: 'bold', fontSize: 'lg' },
});
export const facts = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '5',
  rowGap: '2',
  listStyle: 'none',
});
export const more = css({
  display: 'grid',
  gap: '5',
  gridTemplateColumns: 'minmax(0, 1fr)',
  paddingBlockStart: '4',
  borderBlockStartWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
});
export const rename = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: '3',
  // Level with the box, under its label.
  '& > button': { sm: { marginBlockStart: '1.875rem' } },
});
export const items = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  listStyle: 'none',
  '& > li': {
    display: 'flex',
    flexWrap: { base: 'wrap', sm: 'nowrap' },
    alignItems: 'center',
    gap: '3',
    paddingBlock: '2',
    borderBlockEndWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.subtle',
  },
  '& > li > button': { marginInlineStart: 'auto', flex: 'none' },
  '& > [data-hidden] img': { opacity: 0.4 },
});
export const picture = css({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: '20',
  aspectRatio: '16 / 9',
  overflow: 'hidden',
  borderRadius: 'sm',
  bg: 'bg.subtle',
  '& img': { width: '100%', height: '100%', objectFit: 'cover' },
});
export const itemText = css({
  display: 'grid',
  flex: '1',
  minWidth: '0',
  justifyItems: 'start',
  overflowWrap: 'anywhere',
});
