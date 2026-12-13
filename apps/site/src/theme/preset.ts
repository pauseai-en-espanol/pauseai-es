import { definePreset } from '@pandacss/dev';

/**
 * The current site's look (pauseai-website-es's styles.css), carried over as tokens while the new design waits
 * (Dani, 2026-12-13: "use the legacy design for now"). They move to packages/brand with the rest of the identity
 * (PLAN, phase 3). Light only: the current site's dark scheme isn't carried over.
 */
export const legacyColors = {
  /** The brand's orange: buttons and accents, never text on white (2.4:1). */
  brand: '#f68b1e',
  /** The logo's and the home hero's orange. */
  logo: '#ff9416',
  /** Links and accented text on white: the current site's darker orange, hsl(32 100% 35%). */
  link: '#b35f00',
  /** The info box's background, hsl(32 100% 90%). */
  subtle: '#ffe7cc',
  text: '#000000',
  /** Secondary text, hsl(32 0% 25%). */
  muted: '#404040',
  background: '#ffffff',
  /** Dividers. */
  border: '#dddddd',
} as const;

export const sitePreset = definePreset({
  name: 'site-legacy',
  theme: {
    extend: {
      tokens: {
        colors: Object.fromEntries(
          Object.entries(legacyColors).map(([name, value]) => [name, { value }]),
        ),
        fonts: {
          // next/font/local's variables (src/app/fonts.ts), with the current site's fallbacks.
          body: { value: 'var(--font-body), "Roboto Slab", serif' },
          heading: { value: 'var(--font-heading), "Saira Condensed", Impact, sans-serif' },
        },
        sizes: {
          // The reading column and the header's, a little wider so the menu fits beside the logo.
          page: { value: '40rem' },
          header: { value: '48rem' },
        },
      },
    },
  },
  globalCss: {
    html: {
      fontSize: '1.2rem',
      color: 'text',
      bg: 'background',
      fontFamily: 'body',
      lineHeight: '1.5',
    },
    'h1, h2, h3, h4, h5': {
      fontFamily: 'heading',
      fontWeight: '700',
      lineHeight: '1.1',
      scrollMarginTop: '3rem',
    },
    h1: { fontSize: { base: '2rem', md: '3rem' } },
    h2: { fontSize: { base: '1.5rem', md: '2rem' } },
    a: { color: 'link', textDecoration: 'underline', _hover: { color: 'text' } },
    '::selection': { bg: 'brand', color: 'text' },
    ':focus-visible': { outline: '3px solid', outlineColor: 'link', outlineOffset: '2px' },
  },
});
