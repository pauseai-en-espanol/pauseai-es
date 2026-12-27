import { css } from '@styled-system/css';

/** What several pages share: the small label over a title, the buttons, the white sheet and its dark band. */

/** A section's or a page's label, over its title. */
export const kicker = css({
  fontFamily: 'label',
  fontWeight: '700',
  fontSize: '0.72rem',
  lineHeight: '1.4',
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: 'muted',
});

/** The same on ink. */
export const kickerOnInk = css({
  fontFamily: 'label',
  fontWeight: '700',
  fontSize: '0.72rem',
  lineHeight: '1.4',
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: 'brand',
});

const button = {
  display: 'inline-flex',
  alignItems: 'center',
  minH: '48px',
  px: '5',
  py: '2',
  border: '1px solid',
  borderRadius: 'lg',
  fontWeight: '700',
  color: 'text',
  textDecoration: 'none',
  _hover: { color: 'text', borderColor: 'text' },
} as const;

export const primaryButton = css({ ...button, bg: 'brand', borderColor: 'brandEdge' });
export const secondaryButton = css({ ...button, bg: 'surface', borderColor: 'border' });

/** A white sheet with a thin rule, as wide as a line that reads well: a text's page, which fills it. */
export const sheet = css({
  maxW: 'sheet',
  mx: 'auto',
  bg: 'surface',
  border: '1px solid',
  borderColor: 'border',
  borderRadius: '2xl',
  overflow: 'hidden',
});

/** The sheet's dark band, with its title. */
export const band = css({
  bg: 'text',
  color: 'surface',
  px: { base: '5', md: '14' },
  py: { base: '6', md: '10' },
  '& h1': { mt: '2', fontSize: 'clamp(1.9rem, 4.6vw, 3.2rem)', lineHeight: '1.08' },
});

export const sheetBody = css({
  px: { base: '5', md: '14' },
  py: { base: '6', md: '10' },
});
