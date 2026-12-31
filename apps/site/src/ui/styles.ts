import { css } from '@styled-system/css';

/** What several pages share: the button. A text's page and the home page's blocks are @pauseai-es/site-ui's. */

export const primaryButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  minH: '48px',
  px: '5',
  py: '2',
  border: '1px solid',
  borderColor: 'brandEdge',
  borderRadius: 'lg',
  fontWeight: '700',
  color: 'text',
  bg: 'brand',
  textDecoration: 'none',
  _hover: { color: 'text', borderColor: 'text' },
});

/** For whoever listens alone. */
export const hidden = css({ srOnly: true });
