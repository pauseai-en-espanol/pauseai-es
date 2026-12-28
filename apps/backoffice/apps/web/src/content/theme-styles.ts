import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/** A page's themes, one under another, each with its doubts folded. */
export const list = css({
  display: 'grid',
  gap: '3',
  gridTemplateColumns: 'minmax(0, 1fr)',
  listStyle: 'none',
  marginBlockStart: '4',
  marginBlockEnd: '6',
  '& > li': {
    display: 'grid',
    gap: '1',
    gridTemplateColumns: 'minmax(0, 1fr)',
    padding: '4',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.subtle',
    borderRadius: 'lg',
  },
});
export const head = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '3',
  // At an end of the list there's nothing to wait for.
  '& [data-move][aria-disabled="true"]': { cursor: 'default', opacity: 0.4 },
});
export const name = css({
  flex: '1 1 14rem',
  minWidth: '0',
  overflowWrap: 'anywhere',
  '& h3': { fontWeight: 'bold', fontSize: 'lg' },
});
export const doubts = css({
  '& summary': {
    display: 'list-item',
    width: 'fit-content',
    paddingBlock: '2',
    cursor: 'pointer',
    fontWeight: 'bold',
    _focusVisible: focusRing,
  },
});
/** A name to write and its button beside it, level with the box. */
export const nameForm = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: '3',
  '& > div': { flex: '1 1 16rem', maxWidth: '30rem' },
});

/** What can be created, each a link as big as its card. */
export const kinds = css({
  display: 'grid',
  gap: '4',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
  maxWidth: '50rem',
  listStyle: 'none',
  '& > li': {
    position: 'relative',
    padding: '5',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.default',
    borderRadius: 'lg',
    _hover: { bg: 'bg.subtle' },
  },
  '& a': {
    fontWeight: 'bold',
    fontSize: 'lg',
    textDecoration: 'underline',
    _focusVisible: focusRing,
    _after: { content: '""', position: 'absolute', inset: '0' },
  },
});
