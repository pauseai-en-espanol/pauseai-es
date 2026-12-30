import { definePreset } from '@pandacss/dev';

import { siteColors } from './colors.js';

/**
 * The site's tokens, for its pages and for what this package draws. They join packages/brand with the rest of the
 * identity (PLAN, phase 3).
 */
export const siteTokens = definePreset({
  name: 'site-tokens',
  theme: {
    extend: {
      keyframes: {
        /** A list of the menu's, as it opens. */
        opens: { from: { opacity: '0', translate: '0 -6px' } },
      },
      tokens: {
        colors: Object.fromEntries(
          Object.entries(siteColors).map(([name, value]) => [name, { value }]),
        ),
        fonts: {
          // The site's next/font variables, or the faces' own names where an app loads them by those.
          body: { value: 'var(--font-body, "Roboto Slab"), "Roboto Slab", serif' },
          heading: {
            value: 'var(--font-heading, "Saira Condensed"), "Saira Condensed", Impact, sans-serif',
          },
          label: { value: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace' },
        },
        sizes: {
          /** A text's sheet: with its margins (the site's ui/styles.ts), its lines are about 80 characters. */
          sheet: { value: '50rem' },
          /** The page and the header. */
          wide: { value: '70rem' },
        },
      },
    },
  },
});
