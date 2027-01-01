import { css } from '@styled-system/css';

import { focusRing } from '@/ui/styles';

/** The content's own look, on top of ui/styles. A page's preview is the site's (@pauseai-es/site-ui). */

/** The editor beside its preview from a laptop's width; one under the other on a phone. */
export const editorLayout = css({
  marginBlockStart: '3',
  display: 'grid',
  gap: '6',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1fr)' },
  alignItems: 'start',
});

/** What is said of a page before its text, its cover beside the rest where there's room. */
export const head = css({
  display: 'grid',
  gap: '6',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1fr)' },
  alignItems: 'start',
});

/** The editor: its buttons, then the fields, or the page seen another way. */
export const editor = css({ display: 'flex', flexDirection: 'column', gap: '2' });
export const fields = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
  maxWidth: '40rem',
});

/** How it was written and how it was translated, side by side where they fit. */
export const made = css({
  display: 'grid',
  gap: '2',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(16rem, 100%), 1fr))',
});

/** The body as written: monospace, tall enough for a page, its lines kept. */
export const bodyInput = css({
  fontFamily: 'mono',
  fontSize: 'sm',
  height: '75vh',
  minHeight: '28rem',
  width: '100%',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  resize: 'vertical',
});

/** A shorter text's, as tall as its lines. */
export const textInput = css({
  fontFamily: 'mono',
  fontSize: 'sm',
  width: '100%',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.default',
  borderRadius: 'md',
  resize: 'vertical',
});
/** The buttons over a text (FormatBar.tsx). */
export const formatBar = css({ display: 'flex', flexWrap: 'wrap', gap: '1.5' });
export const texts = css({ display: 'flex', flexDirection: 'column', gap: '5', minWidth: '0' });

/** The page as the site shows it, beside its text and as tall; under it on a phone, whole. */
export const beside = css({
  // What is hidden in it but for a screen reader stays in it.
  position: 'relative',
  borderInlineWidth: '1px',
  borderBlockEndWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.subtle',
  overflowY: 'auto',
  lg: { height: '75vh', minHeight: '28rem' },
  _focusVisible: focusRing,
});
export const besideRoom = css({ paddingBlockEnd: '7' });

/** What would change on the site, one after another: struck through what goes, underlined what comes. */
export const changes = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  maxWidth: '50rem',
  listStyle: 'none',
  '& > li': {
    padding: '4',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border.subtle',
    borderRadius: 'md',
  },
  '& > li > p + p': { marginBlockStart: '1', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
});

/** Words that go and words that come, in the list and over the page. */
export const wordsRemoved = css({
  paddingInline: '0.5',
  borderRadius: 'sm',
  bg: 'bg.negative',
  color: 'fg.negative',
  textDecoration: 'line-through',
  '& + ins': { marginInlineStart: '1' },
});
export const wordsAdded = css({
  paddingInline: '0.5',
  borderRadius: 'sm',
  bg: 'bg.positive',
  color: 'fg.positive',
  fontWeight: 'bold',
  textDecoration: 'underline',
});

/** Whole blocks of the page that go, come or change: beside a rule, with what happens to them over it. */
export const blockMark = css({
  borderInlineStartWidth: '4px',
  borderInlineStartStyle: 'solid',
  borderInlineStartColor: 'border.default',
  paddingInlineStart: '3',
  '&[data-kind=removed]': { borderInlineStartColor: 'fg.negative' },
  '&[data-kind=added]': { borderInlineStartColor: 'fg.positive' },
  '&[data-kind=removed] > p': { bg: 'bg.negative', color: 'fg.negative' },
  '&[data-kind=added] > p': { bg: 'bg.positive', color: 'fg.positive' },
});
export const blockMarkLabel = css({
  width: 'fit-content',
  marginBlockEnd: '2',
  paddingInline: '1.5',
  borderRadius: 'sm',
  bg: 'bg.subtle',
  color: 'fg.default',
  fontSize: 'sm',
  fontWeight: 'bold',
  overflowWrap: 'anywhere',
});
export const blockMarkBody = css({
  display: 'block',
  'del&': { textDecoration: 'line-through' },
  'ins&': { textDecoration: 'none' },
  '& > * + *': { marginBlockStart: '4' },
});

/** What a document changes, under its editor: come to from a link, its title stays clear of the bar over the drawing. */
export const documentChanges = css({ '& > h2': { scrollMarginBlockStart: '7.5rem' } });

/** The bar over the changes: what they are compared with, and how they are seen. */
export const changesBar = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'end',
  gap: '3',
  marginBlockEnd: '3',
  '& > div': { minWidth: '0', maxWidth: '100%' },
  '& select': { width: '100%', minWidth: '0' },
});

/** What the site puts in place (the join form, a video, an image): said in words, not loaded. */
export const placeholder = css({
  display: 'inline-block',
  padding: '3',
  borderWidth: '1px',
  borderStyle: 'dashed',
  borderColor: 'border.default',
  borderRadius: 'md',
  fontStyle: 'italic',
});

/** What the page is about, after how what it answers is usually said, as the site has it. */
export const afterClaim = css({ display: 'block', marginBlockStart: '2' });

/** The links to look at under a page's text: they don't stop it from being saved. */
export const linkWarnings = css({
  marginBlockStart: '3',
  paddingInline: '4',
  paddingBlock: '3',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.attention',
  borderRadius: 'md',
  bg: 'bg.attention',
  color: 'fg.default',
  '& li': { overflowWrap: 'anywhere' },
});

/** What changed in Spanish since a page was translated, before its fields: what there is to do in it. */
export const originalChanges = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  padding: '4',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border.attention',
  borderRadius: 'md',
  bg: 'bg.attention',
  color: 'fg.default',
  marginBlockEnd: '4',
  '& > ol > li': { bg: 'bg.canvas' },
});
/** «Traducir con IA», before the fields it fills. */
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

/** The original's title and the rest, beside the fields they are translated in. */
export const originalHead = css({
  '& > dl': { display: 'flex', flexDirection: 'column', gap: '5', marginBlockStart: '2' },
  '& dd': { overflowWrap: 'anywhere' },
});
/** A page's languages, in its row. */
export const languages = css({ listStyle: 'none', padding: '0' });
export const languageName = css({
  display: 'inline-block',
  _firstLetter: { textTransform: 'uppercase' },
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

/** The buttons that move a section's page, in its card: over the link the card is. */
export const sectionMoves = css({
  position: 'relative',
  zIndex: '1',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '1',
  marginBlockStart: '3',
  // At an end of the list there's nothing to wait for.
  '& > button[aria-disabled="true"]': { cursor: 'default', opacity: 0.4 },
});

/** What a section's screen has of its pages: those of no theme, and its themes. */
export const sectionPart = css({ marginBlockStart: '6' });

/** The pages of a section shown as questions, to put in order, folded over them. */
export const sectionOrder = css({
  display: 'grid',
  gap: '1',
  listStyle: 'none',
  paddingInlineStart: '0',
  '& > li': { display: 'flex', alignItems: 'center', gap: '1' },
  '& > li > span': { marginInlineStart: '2', overflowWrap: 'anywhere' },
  // At an end of its theme's there's nothing to wait for.
  '& button[aria-disabled="true"]': { cursor: 'default', opacity: 0.4 },
});

/** What few pages have, folded until it's wanted. */
export const more = css({
  marginBlock: '3',
  '& > summary': {
    display: 'list-item',
    width: 'fit-content',
    paddingBlock: '2',
    cursor: 'pointer',
    fontWeight: 'bold',
    _focusVisible: focusRing,
  },
});

/** A page's title in the list, a step in for each page it hangs from. */
export const treeTitle = css({
  '&[data-depth="1"]': { paddingInlineStart: '6' },
  '&[data-depth="2"]': { paddingInlineStart: '12' },
  '&[data-depth="3"]': { paddingInlineStart: '18' },
});

/** How many questions a section has, after its title. */
export const questionsLink = css({
  fontWeight: 'normal',
  textDecoration: 'underline',
  _focusVisible: focusRing,
});

/** A page's address after its title, in the list a link chooses it from. */
export const targetPath = css({
  display: 'block',
  color: 'fg.muted',
  fontSize: 'sm',
  fontWeight: 'normal',
  overflowWrap: 'anywhere',
});
