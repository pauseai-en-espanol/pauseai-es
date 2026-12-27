import { definePreset } from '@pandacss/dev';

/**
 * The site's look (Dani, 2026-12-27: the "Explorar las dudas" prototype's design): ink on warm paper, white sheets
 * with a thin rule, the brand's orange for what is pressed. The tokens move to packages/brand with the rest of the
 * identity (PLAN, phase 3). Light only.
 */
export const siteColors = {
  /** The brand's orange: buttons, marks and accents on ink; never text on paper (2.0:1). */
  brand: '#ff9416',
  /** An orange button's edge. */
  brandEdge: '#b66c11',
  /** Links and the focus ring on the light surfaces. */
  link: '#985100',
  /** The info box and highlights. */
  subtle: '#ffdfb8',
  subtleEdge: '#db9d56',
  /** Text, and the dark bands. */
  text: '#221c16',
  /** Secondary text. */
  muted: '#594e42',
  /** The page. */
  background: '#f8f2e7',
  /** Sheets, cards and buttons, and text on ink. */
  surface: '#fffdf8',
  /** Dividers and cards' edges. */
  border: '#d8cab9',
} as const;

export const sitePreset = definePreset({
  name: 'site',
  theme: {
    extend: {
      tokens: {
        colors: Object.fromEntries(
          Object.entries(siteColors).map(([name, value]) => [name, { value }]),
        ),
        fonts: {
          // next/font/local's variables (src/app/fonts.ts).
          body: { value: 'var(--font-body), "Roboto Slab", serif' },
          heading: { value: 'var(--font-heading), "Saira Condensed", Impact, sans-serif' },
          label: { value: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace' },
        },
        sizes: {
          /** A text's sheet: with its margins (ui/styles.ts), its lines are about 80 characters. */
          sheet: { value: '50rem' },
          /** The page and the header. */
          wide: { value: '70rem' },
        },
      },
    },
  },
  globalCss: {
    html: {
      fontSize: '1.0625rem',
      color: 'text',
      bg: 'background',
      fontFamily: 'body',
      lineHeight: '1.58',
      borderTop: '8px solid',
      borderTopColor: 'brand',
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
    ':focus-visible': { outline: '3px solid', outlineColor: 'link', outlineOffset: '3px' },
  },
});
