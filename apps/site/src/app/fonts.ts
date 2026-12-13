import localFont from 'next/font/local';

// The current site's two families, self-hosted from @fontsource as it does: no visitor's browser asks a font service
// for them (ADR-0004, privacy). Latin covers Spanish.
export const body = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/roboto-slab/files/roboto-slab-latin-400-normal.woff2',
      weight: '400',
    },
    {
      path: '../../node_modules/@fontsource/roboto-slab/files/roboto-slab-latin-700-normal.woff2',
      weight: '700',
    },
  ],
  variable: '--font-body',
  display: 'swap',
});

export const heading = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-700-normal.woff2',
      weight: '700',
    },
  ],
  variable: '--font-heading',
  display: 'swap',
});
