import { definePreset } from '@pandacss/dev';

/** The site's own pages, on top of the shared tokens (@pauseai-es/site-ui): the type, the links, the orange line. */
export const sitePreset = definePreset({
  name: 'site',
  globalCss: {
    html: {
      fontSize: '1.0625rem',
      color: 'text',
      bg: 'background',
      fontFamily: 'body',
      lineHeight: '1.58',
      borderTop: '8px solid',
      borderTopColor: 'brand',
      // The page's, and whatever scrolls within it. Not `::-webkit-scrollbar`, which would keep them in sight on a Mac.
      scrollbarColor: 'token(colors.scroll) transparent',
    },
    'h1, h2, h3, h4, h5': {
      fontFamily: 'heading',
      fontWeight: '700',
      lineHeight: '1.1',
      textWrap: 'balance',
      // Clear of the sticky header.
      scrollMarginTop: '6rem',
    },
    h1: { fontSize: 'clamp(2.4rem, 6.4vw, 4.6rem)', lineHeight: '1.02' },
    h2: { fontSize: 'clamp(1.6rem, 3.4vw, 2.2rem)' },
    h3: { fontSize: 'clamp(1.4rem, 2.6vw, 1.7rem)' },
    h4: { fontSize: '1.25rem' },
    a: {
      color: 'link',
      textDecoration: 'underline',
      textUnderlineOffset: '0.2em',
      _hover: { color: 'text' },
    },
    '::selection': { bg: 'brand', color: 'text' },
    ':focus-visible': { outline: '2px solid', outlineColor: 'link', outlineOffset: '2px' },
  },
});
