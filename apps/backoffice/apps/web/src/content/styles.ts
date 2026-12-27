import { css } from '@styled-system/css';

/** The content's own look, on top of ui/styles. The preview is plain until the site's design exists (PLAN, phase 4). */

/** The editor beside its preview from a laptop's width; one under the other on a phone. */
export const editorLayout = css({
  display: 'grid',
  gap: '6',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1fr)' },
  alignItems: 'start',
});

/** The body as written: monospace, tall enough for a page, its lines kept. */
export const bodyInput = css({
  fontFamily: 'mono',
  fontSize: 'sm',
  minHeight: '28rem',
  width: '100%',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  resize: 'vertical',
});

/** The preview: the page as the site would read it, in plain type. */
export const preview = css({
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  borderRadius: 'md',
  bg: 'bg.subtle',
  overflowWrap: 'anywhere',
  '& > * + *': { marginBlockStart: '3' },
  '& h3, & h4, & h5, & h6': { fontWeight: 'bold', marginBlockStart: '5' },
  '& h3': { fontSize: 'xl' },
  '& h4': { fontSize: 'lg' },
  '& ul': { listStyle: 'disc', paddingInlineStart: '5' },
  '& ol': { listStyle: 'decimal', paddingInlineStart: '5' },
  '& blockquote': {
    borderInlineStartWidth: '4px',
    borderColor: 'border.default',
    paddingInlineStart: '3',
  },
  '& pre': {
    fontFamily: 'mono',
    fontSize: 'sm',
    whiteSpace: 'pre-wrap',
    padding: '2',
    bg: 'bg.default',
  },
  '& code': { fontFamily: 'mono', fontSize: 'sm' },
  '& table': { borderCollapse: 'collapse' },
  '& th, & td': { borderWidth: '1px', borderColor: 'border.subtle', padding: '1' },
  '& a': { textDecoration: 'underline' },
});

/** A block of the site's, as the preview marks it: a box with its own edge. */
export const block = css({
  padding: '3',
  borderWidth: '2px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  bg: 'bg.default',
});

/** What the site puts in place (the join form, a video, an image): said in words, not loaded. */
export const placeholder = css({
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'dashed',
  borderColor: 'border.default',
  borderRadius: 'md',
  fontStyle: 'italic',
});

/** What stops a body from being saved, a line each. */
export const problems = css({ paddingInlineStart: '5', listStyle: 'disc' });

/** The revisions, the latest first. */
export const revisions = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  listStyle: 'none',
  padding: '0',
});

/** Menú y pie: a list's things, each framed with its fields and its buttons; a group's links are framed within it. */
export const editList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  listStyle: 'none',
});
export const editItem = css({
  display: 'flex',
  flexDirection: 'column',
  minWidth: '0',
  // A list of pages is as wide as its longest title unless told otherwise.
  '& select, & input': { width: '100%', minWidth: '0' },
  gap: '3',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  borderRadius: 'md',
});

/** One thing's fields, side by side where there is room: its name and where it leads, whose address goes below. */
export const editFields = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
  gap: '3',
  '& > :nth-child(3)': { gridColumn: '1 / -1' },
});

/** What stays in view beside a long form on a computer: the preview, what to correct, and saving. */
export const beside = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  lg: {
    position: 'sticky',
    insetBlockStart: '4',
    maxHeight: 'calc(100vh - 2rem)',
    overflowY: 'auto',
    // Room for the focus ring, which a scrolling box would cut.
    padding: '1',
  },
});

/** The preview's lists, a step in. */
export const shownList = css({ listStyle: 'disc', paddingInlineStart: '5' });

/** A page's title in the list, a step in for each page it hangs from. */
export const treeTitle = css({
  '&[data-depth="1"]': { paddingInlineStart: '6' },
  '&[data-depth="2"]': { paddingInlineStart: '12' },
  '&[data-depth="3"]': { paddingInlineStart: '18' },
});
