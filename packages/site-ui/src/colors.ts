/**
 * The site's colours (Dani, 2026-12-27: the "Explorar las dudas" prototype's design): ink on warm paper, white sheets
 * with a thin rule, the brand's orange for what is pressed. Light only.
 */
export const siteColors = {
  /** The brand's orange: buttons, marks and accents on ink; never text on paper (2.0:1). */
  brand: '#ff9416',
  /** An orange button's edge. */
  brandEdge: '#b66c11',
  /** The scroll bars: as intense an orange as is told from the page (3:1). */
  scroll: '#d15f00',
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

/**
 * How dark a photo is made under words, in the ink's colour, from 0 to 1: enough for them to be read over a white one
 * (contrast.spec.ts). From its left to where the words end, and what is left past them, for the photo to be seen.
 */
export const photoVeil = { start: 0.84, words: 0.64, past: 0.2, credit: 0.72 } as const;
/** The ink's colour, that much of it. */
export const veil = (amount: number): string =>
  `color-mix(in srgb, ${siteColors.text} ${Math.round(amount * 100)}%, transparent)`;
