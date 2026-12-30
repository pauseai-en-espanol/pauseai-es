import { css, cx } from '../styled-system/css/index.js';

/** What this package's styles hang from: on the header, the footer and whatever shows them outside the site. */
export const ROOT = 'sitio';

/** The page behind the header and the footer, for an app that shows them as the site would: what the site's html has. */
export const paper = cx(
  ROOT,
  css({
    bg: 'background',
    color: 'text',
    fontFamily: 'body',
    fontSize: '1.0625rem',
    lineHeight: '1.58',
    borderTop: '8px solid',
    borderTopColor: 'brand',
  }),
);
export const header = cx(
  ROOT,
  css({
    bg: 'background',
    color: 'text',
    borderBottom: '1px solid',
    borderColor: 'border',
    position: 'relative',
    zIndex: '5',
  }),
);
export const footer = cx(
  ROOT,
  css({ bg: 'text', color: 'surface', '& :focus-visible': { outlineColor: 'brand' } }),
);

/** All there is between them, from side to side: what a photo as wide as the page is measured by. */
export const between = css({ containerType: 'inline-size' });
/** In it, a page's or the home page's, as wide as the header; `Narrow` as on a phone. `--above`, the room over it. */
export const content = cx(
  ROOT,
  css({
    '--above': { base: 'spacing.7', md: 'spacing.10' },
    w: 'full',
    maxW: 'wide',
    mx: 'auto',
    px: { base: '4', md: '9' },
    pt: 'var(--above)',
  }),
);
export const contentNarrow = cx(
  ROOT,
  css({ '--above': 'spacing.7', w: 'full', px: '4', pt: 'var(--above)' }),
);

/** What every thing of the menu has in common: room for a finger, and bold type. */
export const entry = {
  display: 'flex',
  alignItems: 'center',
  minH: '44px',
  px: '3',
  borderRadius: 'lg',
  color: 'text',
  fontWeight: '700',
  textDecoration: 'none',
  // Within it: they are side by side, and one around it would be over the next.
  _focusVisible: { outline: '2px solid', outlineColor: 'link', outlineOffset: '-2px' },
} as const;
/** One that looks like a button: the ring of the others wouldn't be seen on it. */
export const entryAction = {
  ...entry,
  bg: 'brand',
  _hover: { color: 'text' },
  _focusVisible: { ...entry._focusVisible, outlineColor: 'text' },
} as const;
/** The one button the menu is where it doesn't fit in a line. */
export const menuButton = css({
  ...entry,
  gap: '2',
  bg: 'surface',
  border: '1px solid',
  borderColor: 'border',
  _hover: { color: 'text' },
});

const kicker = {
  fontFamily: 'label',
  fontWeight: '700',
  fontSize: '0.72rem',
  lineHeight: '1.4',
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
} as const;
/** A label over a title: the section a page is in, a card's number. */
export const cardLabel = css({ ...kicker, color: 'muted' });
/** A list's name: a group's where the menu is one list, a column's in the footer. */
export const groupTitle = css({ ...kicker, color: 'muted', px: '3', py: '1' });
export const groupTitleAction = css({
  ...kicker,
  display: 'inline-block',
  px: '3',
  py: '1',
  borderRadius: 'lg',
  bg: 'brand',
  color: 'text',
});
export const columnTitle = css({ ...kicker, color: 'brand' });

/** Every title's type; its size and its lines' height are its own. */
export const title = css({
  fontFamily: 'heading',
  fontWeight: '700',
  textWrap: 'balance',
  // Clear of the sticky header.
  scrollMarginTop: '6rem',
});
/** A link in a page's text. */
export const textLink = css({
  color: 'link',
  textDecoration: 'underline',
  textUnderlineOffset: '0.2em',
  _hover: { color: 'text' },
});
