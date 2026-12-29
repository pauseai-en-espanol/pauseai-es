import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/**
 * Portada's own look: the marks of what is edited, over the site's drawing (@pauseai-es/site-ui), and the panel docked
 * beside it. `--marca` is the marks' colour (navigation-styles.ts), and `--inversa` undoes the size the page is drawn
 * at, for what isn't the site's to be read.
 */

/** The page and its panel, side by side on a computer. */
export const work = css({
  display: 'grid',
  gap: '6',
  gridTemplateColumns: 'minmax(0, 1fr)',
  lg: {
    alignItems: 'start',
    '&:not([data-visitor])': { gridTemplateColumns: 'minmax(0, 1fr) 22.5rem' },
  },
  // Room to scroll the page's foot above the panel, where it covers the window's.
  lgDown: { '&[data-open]': { paddingBlockEnd: '62dvh' } },
});

/** The page, drawn at a computer's or a phone's width and made as small as its room. */
export const page = css({
  // What a «+» opens is placed in it, beside it.
  position: 'relative',
  minWidth: '0',
  lg: { gridColumn: '1', gridRow: '1' },
});
/** Under the page, beside the panel still: at the page's foot it would else be pushed out of the window's top. */
export const below = css({ minWidth: '0', lg: { gridColumn: '1', gridRow: '2' } });
/** `clip`, not `hidden`: photos within stay in sight as the window scrolls, as on the site. */
export const room = css({ position: 'relative', overflow: 'clip' });
export const scaled = css({ transformOrigin: '0 0' });

/** A block of the page that is pressed to change it. */
export const block = css({
  position: 'relative',
  cursor: 'pointer',
  outlineOffset: '6px',
  // Clear of the toolbar when it's brought into sight.
  scrollMarginBlock: '32',
  // Of two, one over the other, the one pressed is the one on top.
  '&:hover:not(:has([data-block]:hover))': {
    outline: 'calc(2px * var(--inversa)) dashed var(--marca)',
  },
  // Photos go from side to side: their mark is within.
  '&[data-photos]': { outlineOffset: 'calc(-4px * var(--inversa))' },
  '&[data-on]': { outline: 'calc(3px * var(--inversa)) solid var(--marca)' },
  // Out of the site and still there to read: on stripes and without its colours, never faint.
  '&[data-hidden]': {
    backgroundImage:
      'repeating-linear-gradient(135deg, transparent 0 14px, rgb(0 0 0 / 0.06) 14px 28px)',
    boxShadow: '0 0 0 6px rgb(0 0 0 / 0.06)',
    borderRadius: 'sm',
  },
  '&[data-hidden] > [data-content]': { filter: 'grayscale(1)' },
});
/** What kind of block it is, and the way to it for a keyboard. */
export const blockName = css({
  position: 'absolute',
  zIndex: '2',
  insetBlockStart: '0',
  insetInlineEnd: '0',
  paddingInline: '0.75em',
  paddingBlock: '0.25em',
  borderRadius: 'full',
  bg: 'var(--marca)',
  color: '#fff',
  fontFamily: 'body',
  fontSize: 'calc(0.8rem * var(--inversa))',
  fontWeight: 'bold',
  lineHeight: '1.4',
  cursor: 'pointer',
  opacity: 0,
  '[data-block]:hover > &, [data-block][data-on] > &, [data-block][data-hidden] > &, [data-photos] > &':
    { opacity: 1 },
  // Clear of the name of what is over them.
  '[data-photos] > &': { insetInlineStart: '0', insetInlineEnd: 'auto', borderStartRadius: '0' },
  _focusVisible: { opacity: 1, outline: '3px solid var(--marca)', outlineOffset: '3px' },
});

/** Said beside its kind when it's out of the site. */
export const hiddenTag = css({
  position: 'absolute',
  zIndex: '2',
  insetBlockStart: '0',
  insetInlineStart: '0',
  paddingInline: '0.75em',
  paddingBlock: '0.25em',
  borderRadius: 'full',
  bg: '#1f1b16',
  color: '#fff',
  fontFamily: 'body',
  fontSize: 'calc(0.8rem * var(--inversa))',
  fontWeight: 'bold',
  lineHeight: '1.4',
});

/** Words that can be changed: pressed, their field has the focus. */
export const words = css({
  cursor: 'text',
  borderRadius: 'sm',
  boxDecorationBreak: 'clone',
  '&:hover': { boxShadow: '0 0 0 4px color-mix(in srgb, var(--marca) 25%, transparent)' },
  '&[data-blank]': { fontStyle: 'italic', textDecoration: 'underline dotted' },
});
/** A link that leads nowhere yet, or to a page the site doesn't show. */
export const unready = css({
  borderStyle: 'dashed!',
  textDecorationStyle: 'dashed!',
});
export const unreadyTag = css({
  display: 'inline-block',
  marginInlineStart: '0.5em',
  paddingInline: '0.6em',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: '#985100',
  borderRadius: 'full',
  bg: '#fff',
  color: '#7a3b00',
  fontFamily: 'body',
  fontSize: 'calc(0.75rem * var(--inversa))',
  fontWeight: 'bold',
  lineHeight: '1.5',
  verticalAlign: 'middle',
});
/** In the place of what a block of feeds would show. */
export const nothing = css({
  padding: '6',
  borderWidth: '2px',
  borderStyle: 'dashed',
  borderColor: '#c9b89a',
  borderRadius: 'lg',
  fontSize: 'calc(0.95rem * var(--inversa))',
});

/** In the place of photos that are hidden. */
export const noPhotos = css({
  marginBlock: '4',
  paddingBlock: '4',
  paddingInline: '4',
  paddingBlockStart: '10',
  borderWidth: '2px',
  borderStyle: 'dashed',
  borderColor: '#c9b89a',
  borderRadius: 'lg',
  fontSize: 'calc(0.95rem * var(--inversa))',
});

/** «+» between two blocks. */
export const insert = css({
  position: 'relative',
  zIndex: '1',
  display: 'grid',
  placeItems: 'center',
  // Over the line between them, half in each.
  alignContent: 'center',
  height: '0',
  '& button': {
    // Clear of the window's edge when it's brought above a phone's panel.
    scrollMarginBlock: '8',
    display: 'grid',
    placeItems: 'center',
    width: 'calc(2rem * var(--inversa))',
    height: 'calc(2rem * var(--inversa))',
    borderWidth: '2px',
    borderStyle: 'solid',
    borderColor: 'var(--marca)',
    borderRadius: 'full',
    bg: '#fff',
    color: 'var(--marca)',
    fontFamily: 'body',
    fontSize: 'calc(1.25rem * var(--inversa))',
    fontWeight: 'bold',
    lineHeight: '1',
    cursor: 'pointer',
    opacity: 0.55,
    '&:hover, &[data-on]': { opacity: 1, bg: 'var(--marca)', color: '#fff' },
    '&:focus-visible': { opacity: 1, outline: '3px solid var(--marca)', outlineOffset: '3px' },
  },
});

/** The panel: beside the page, in sight as it scrolls; along the foot of a narrow window while something is changed. */
export const panel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  minWidth: '0',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'lg',
  bg: 'bg.canvas',
  '& h2': { fontSize: 'lg', fontWeight: 'bold' },
  '& > *': { flex: 'none' },
  '& input:not([type=checkbox], [type=radio]), & select, & textarea': {
    width: '100%',
    minWidth: '0',
  },
  lg: {
    gridColumn: '2',
    gridRow: '1 / span 2',
    position: 'sticky',
    insetBlockStart: '7.5rem',
    maxHeight: 'calc(100dvh - 8.5rem)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
  },
  lgDown: {
    '&[data-open]': {
      position: 'fixed',
      zIndex: '20',
      insetInline: '0',
      insetBlockEnd: '0',
      maxHeight: '62dvh',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      borderEndRadius: '0',
      boxShadow: 'xl',
    },
  },
});
/** What the panel is on and the way back, in sight however long it is. */
export const panelHead = css({
  position: 'sticky',
  zIndex: '1',
  insetBlockStart: '-4',
  display: 'grid',
  gap: '3',
  justifyItems: 'start',
  marginBlockStart: '-4',
  marginInline: '-4',
  padding: '4',
  paddingBlockEnd: '2',
  bg: 'bg.canvas',
});
export const area = css({
  minHeight: '6.5rem',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  bg: 'bg.canvas',
  resize: 'vertical',
  '&[data-tall]': { minHeight: '16rem', fontFamily: 'mono', fontSize: 'sm' },
  '&[aria-invalid=true]': { borderWidth: '3px' },
  _focusVisible: focusRing,
});
export const problem = css({ color: 'fg.negative', fontWeight: 'bold', fontSize: 'sm' });

/** The blocks, in the page's order. */
export const blockList = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '2',
  listStyle: 'none',
});
/** Photos and what is over them, as one thing. */
export const blockBand = css({
  padding: '1.5',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'lg',
  bg: 'bg.subtle',
  '& > ol': { marginBlockStart: '2', marginInlineStart: '4' },
});
export const blockRow = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'stretch',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  bg: 'bg.canvas',
  '&[data-dragged]': { opacity: 0.45 },
  '&[data-drop]::before': {
    content: '""',
    position: 'absolute',
    insetInline: '0',
    height: '5px',
    borderRadius: 'full',
    bg: '#1f5fd1',
    zIndex: '1',
  },
  '&[data-drop=before]::before': { insetBlockStart: '-7px' },
  '&[data-drop=after]::before': { insetBlockEnd: '-7px' },
});
const pressed = {
  borderRadius: 'md',
  cursor: 'pointer',
  _hover: { bg: 'bg.subtle' },
  _focusVisible: focusRing,
} as const;
/** The block itself, to open it. */
export const blockButton = css({
  ...pressed,
  flex: '1',
  minWidth: '0',
  padding: '2',
  textAlign: 'start',
  '& strong': { display: 'flex', alignItems: 'center', gap: '2' },
  '& small': {
    display: 'block',
    color: 'fg.muted',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});
/** What is done to it from the list. */
export const blockAction = css({
  ...pressed,
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: '9',
  minHeight: '11',
  '&[aria-disabled=true]': { opacity: 0.3, cursor: 'default' },
});
export const grip = css({
  display: 'grid',
  placeItems: 'center',
  width: '7',
  color: 'fg.muted',
  cursor: 'grab',
  touchAction: 'none',
  '@media (hover: none)': { display: 'none' },
});
/** A word about a block in the list: hidden, or not finished. */
export const rowTag = css({
  paddingInline: '2',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'full',
  fontSize: 'xs',
  fontWeight: 'bold',
  '&[data-problem]': { borderColor: 'border.negative', color: 'fg.negative' },
});

/** A block's things, each folded under its name. */
export const items = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '2',
  listStyle: 'none',
});
export const itemBox = css({
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
});
export const itemHead = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  width: '100%',
  minHeight: '11',
  paddingInline: '3',
  textAlign: 'start',
  fontWeight: 'bold',
  cursor: 'pointer',
  borderRadius: 'md',
  _hover: { bg: 'bg.subtle' },
  _focusVisible: focusRing,
  '& > span:nth-child(2)': {
    flex: '1',
    minWidth: '0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});
export const itemBody = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '4',
  padding: '3',
  paddingBlockStart: '1',
});

export const stepper = css({
  display: 'inline-flex',
  alignItems: 'center',
  '& button': {
    width: '11',
    height: '11',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.default',
    borderRadius: 'md',
    fontSize: 'xl',
    fontWeight: 'bold',
    cursor: 'pointer',
    _hover: { bg: 'bg.subtle' },
    _focusVisible: focusRing,
    '&[aria-disabled=true]': { opacity: 0.3, cursor: 'default' },
  },
  '& output': { minWidth: '12', textAlign: 'center', fontWeight: 'bold', fontSize: 'lg' },
});
/** What each feed is, beside its box. */
export const feedChoice = css({
  '& label': { display: 'flex', alignItems: 'center', gap: '3', paddingBlock: '1' },
  '& label > span': { display: 'grid', lineHeight: '1.35' },
  '& small': { color: 'fg.muted', fontWeight: 'normal' },
  '& svg': { flex: 'none', width: '1.5rem' },
});
export const row = css({ display: 'flex', flexWrap: 'wrap', gap: '2' });
export const foot = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  paddingBlockStart: '4',
  borderBlockStartWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
});

/** The kinds of block to add. */
export const choices = css({
  display: 'grid',
  gap: '1.5',
  '& button': {
    display: 'block',
    paddingInline: '3',
    paddingBlock: '2',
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
