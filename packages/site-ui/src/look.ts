import { css, cx } from '../styled-system/css/index.js';

/** What this package's styles hang from: on the header, the footer and whatever shows them outside the site. */
const ROOT = 'sitio';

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
