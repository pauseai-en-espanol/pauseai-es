import { css } from '@styled-system/css';

/** What several pages share: the small label over a title, and the buttons. A text's page is @pauseai-es/site-ui's. */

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
