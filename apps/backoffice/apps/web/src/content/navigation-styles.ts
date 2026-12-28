import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/**
 * Menú y pie's own look: the marks of what is edited, over the site's drawing (@pauseai-es/site-ui), and the panel
 * beside it. `--marca` is the marks' colour, clear of what each part of the site has behind them.
 */

/** The buttons over the site's drawing, in sight while its foot is edited. */
export const toolbar = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '3',
  paddingBlock: '3',
  bg: 'bg.canvas',
  md: { position: 'sticky', insetBlockStart: '0', zIndex: '15' },
});
export const toolbarEnd = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  md: { marginInlineStart: 'auto' },
});
export const state = css({ width: '100%', color: 'fg.muted', fontSize: 'sm' });

/** Two or more buttons of which one is pressed. */
export const segments = css({
  display: 'inline-flex',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  '& button, & label': {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: '11',
    paddingInline: '4',
    fontWeight: 'bold',
    cursor: 'pointer',
    borderRadius: 'sm',
    _focusVisible: focusRing,
  },
  '& label:has(:focus-visible)': focusRing,
  '& [aria-pressed="true"], & label:has(:checked)': { bg: 'bg.inverse', color: 'fg.inverse' },
});
export const segmentsSmall = css({
  alignSelf: 'start',
  flexWrap: 'wrap',
  fontSize: 'sm',
  '& label': { minHeight: '8!', paddingInline: '2.5!' },
});

/** What the panel is placed in, beside the thing it is about. */
export const stage = css({ position: 'relative' });

export const frame = css({
  '--marca': '#1f5fd1',
  borderInlineWidth: '1px',
  borderBlockEndWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  '& footer': { '--marca': '#9cc2ff' },
  // The site never has a menu wider than its page (its ui/Header.tsx): one that long is worth seeing whole here.
  '& header nav > ul': { flexWrap: 'wrap' },
  '&[data-narrow]': { width: '390px', maxWidth: '100%', marginInline: 'auto' },
  '&[data-narrow] header nav > ul': { flexWrap: 'nowrap' },
  '&[data-dragging], &[data-dragging] button': { cursor: 'grabbing' },
});

/** The page the header and the footer go around: bars in the place of its words. */
export const page = css({
  display: 'grid',
  alignContent: 'start',
  gap: '4',
  maxWidth: '50rem',
  minHeight: '15rem',
  marginInline: 'auto',
  padding: { base: '6', md: '10' },
  '& span': { height: '3.5', borderRadius: 'full', bg: '#e9dfcf' },
  '& span:first-child': { height: '9', width: '55%' },
  '& span:last-child': { width: '70%' },
});

/** Under a page, before the footer: what the site leaves. */
export const pageRoom = css({ paddingBlockEnd: '16' });

/** A thing of the menu's or the footer's that is pressed to change it, and dragged to move it. */
export const item = css({
  position: 'relative',
  columnGap: '2',
  textAlign: 'start',
  cursor: 'grab',
  userSelect: 'none',
  // Clear of the window's edge, or of the toolbar, when it's brought into sight.
  scrollMarginBlock: '24',
  outlineOffset: '1px',
  '[data-editing]:hover &': { outline: '1.5px dashed var(--marca)' },
  '@media (hover: none)': { outline: '1.5px dashed var(--marca)' },
  '&:hover, &[data-on]': { outline: '3px solid var(--marca)!' },
  // While something is dragged, only the place it would go to stands out.
  '[data-dragging] &': {
    '&:hover:not([data-drop=inside]), &[data-on]:not([data-drop=inside])': {
      outline: '1.5px dashed var(--marca)!',
    },
  },
  '&:focus-visible': { outline: '3px solid var(--marca)!', outlineOffset: '3px' },
  '&[data-dragged]': { opacity: 0.45 },
  '&[data-unnamed] > span:first-child': { fontStyle: 'italic' },
  '&[data-drop=inside]': { outline: '4px solid var(--marca)!' },
  '&[data-drop=before]::before, &[data-drop=after]::before': {
    content: '""',
    position: 'absolute',
    borderRadius: 'full',
    bg: 'var(--marca)',
    zIndex: '1',
    insetInline: '0',
    height: '5px',
  },
  '&[data-drop=before]::before': { insetBlockStart: '-3px' },
  '&[data-drop=after]::before': { insetBlockEnd: '-3px' },
  '&[data-across][data-drop]::before': {
    insetInline: 'auto',
    insetBlock: '2px',
    height: 'auto',
    width: '5px',
  },
  '&[data-across][data-drop=before]::before': { insetInlineStart: '-5px' },
  '&[data-across][data-drop=after]::before': { insetInlineEnd: '-5px' },
});
/** In the menu, as wide as its line of the list. */
export const itemInMenu = css({ width: '100%' });

/** A column's name, small as it is, with room around it to press. */
export const itemTitle = css({
  '&::after': { content: '""', position: 'absolute', insetBlock: '-7px', insetInline: '-10px' },
  '[data-narrow] header &': { '&::after': { insetInline: '0' } },
});

/** What is said of a thing beside its name: that it isn't finished, or that the site won't show it. */
export const tag = css({
  display: 'inline-block',
  flex: 'none',
  marginInlineStart: '1.5',
  paddingInline: '2',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: '#985100',
  borderRadius: 'full',
  bg: '#fff',
  color: '#7a3b00',
  fontFamily: 'body',
  fontSize: '0.7rem',
  fontWeight: 'bold',
  lineHeight: '1.5',
  letterSpacing: 'normal',
  textTransform: 'none',
  whiteSpace: 'nowrap',
  '&[data-problem]': { borderColor: '#a61b1b', color: '#a61b1b' },
  // An icon has no room beside it: a mark on its corner, and the words in its name.
  '&[data-corner]': {
    position: 'absolute',
    insetBlockStart: '-7px',
    insetInlineEnd: '-7px',
    marginInlineStart: '0',
    paddingInline: '1.5',
  },
});

/** «+»: something can be added here. */
export const plus = css({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: '8',
  minHeight: '8',
  marginBlock: '1',
  paddingInline: '2.5',
  borderWidth: '1.5px',
  borderStyle: 'dashed',
  borderColor: 'currentColor',
  borderRadius: 'md',
  fontFamily: 'body',
  fontSize: 'sm',
  fontWeight: 'bold',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  '&:hover': { outline: '2px solid var(--marca)' },
  '&:focus-visible': { outline: '3px solid var(--marca)', outlineOffset: '2px' },
  '&[data-drop]': { outline: '4px solid var(--marca)' },
});

/** What follows the pointer while a thing is dragged. */
export const ghost = css({
  position: 'fixed',
  zIndex: '30',
  insetBlockStart: '0',
  insetInlineStart: '0',
  maxWidth: '16rem',
  paddingInline: '3',
  paddingBlock: '1.5',
  borderRadius: 'md',
  bg: 'bg.inverse',
  color: 'fg.inverse',
  fontWeight: 'bold',
  boxShadow: 'lg',
  pointerEvents: 'none',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

/** The panel: beside what it is about, or along the foot of a narrow window. */
export const panel = css({
  position: 'absolute',
  zIndex: '20',
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  width: '21rem',
  maxWidth: 'calc(100vw - 1rem)',
  maxHeight: 'calc(100dvh - 1rem)',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'lg',
  bg: 'bg.canvas',
  boxShadow: 'xl',
  '& input:not([type=checkbox], [type=radio]), & select': { width: '100%', minWidth: '0' },
  _focusVisible: focusRing,
  // The icons' panel, for more of them to be in sight.
  '&[data-wide]:not([data-sheet])': { width: '29rem' },
  // Taller than the window, it scrolls: nothing in it is squeezed.
  '& > *': { flex: 'none' },
  '&[data-sheet]': {
    position: 'fixed',
    insetInline: '0',
    insetBlockEnd: '0',
    width: 'auto',
    maxWidth: 'none',
    maxHeight: '62dvh',
    borderEndRadius: '0',
  },
});
/** Room to scroll the site's foot above that panel. */
export const roomForSheet = css({ paddingBlockEnd: '62dvh' });
export const panelHead = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  '& h3': { fontWeight: 'bold', fontSize: 'lg' },
});
export const close = css({
  display: 'inline-grid',
  placeItems: 'center',
  width: '11',
  height: '11',
  margin: '-2',
  borderRadius: 'md',
  fontSize: '2xl',
  lineHeight: '1',
  cursor: 'pointer',
  _hover: { bg: 'bg.subtle' },
  _focusVisible: focusRing,
});
export const panelProblem = css({ color: 'fg.negative', fontWeight: 'bold', fontSize: 'sm' });
export const panelActions = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  paddingBlockStart: '3',
  borderBlockStartWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  '& > :last-child': { marginInlineStart: 'auto' },
});
export const addChoices = css({
  display: 'grid',
  gap: '2',
  '& button': {
    display: 'block',
    padding: '3',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.default',
    borderRadius: 'md',
    textAlign: 'start',
    cursor: 'pointer',
    _hover: { bg: 'bg.subtle' },
    _focusVisible: focusRing,
  },
  '& strong, & small': { display: 'block' },
});

/** The icons to choose from, a few rows in sight. */
export const iconGrid = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(2.75rem, 1fr))',
  gap: '1',
  // The same however many are found, so the panel stays put while a word is typed.
  height: '14rem',
  alignContent: 'start',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: '1',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  borderRadius: 'md',
});
export const iconChoice = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  height: '11',
  borderRadius: 'md',
  cursor: 'pointer',
  '& input': { position: 'absolute', inset: '0', opacity: 0, cursor: 'pointer' },
  '& svg': { maxWidth: '1.75rem' },
  _hover: { bg: 'bg.subtle' },
  '&:has(:checked)': { bg: 'bg.inverse', color: 'fg.inverse' },
  '&:has(:focus-visible)': { ...focusRing, outlineOffset: '0' },
});

/** What to look at before publishing, under the site's foot. */
export const warnings = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  marginBlockStart: '4',
  listStyle: 'none',
  '& li': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    padding: '3',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.attention',
    borderRadius: 'md',
    bg: 'bg.attention',
  },
  '& li > span': { flex: '1 1 18rem' },
});

/** A version's links and where each leads, in two columns where there's room. */
export const targets = css({
  display: 'grid',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', sm: 'max-content minmax(0, 1fr)' },
  columnGap: '6',
  rowGap: { base: '0', sm: '1' },
  overflowWrap: 'anywhere',
  '& dt': { fontWeight: 'bold' },
  '& dd': { color: 'fg.muted', marginBlockEnd: { base: '2', sm: '0' } },
});
