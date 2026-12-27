/**
 * The site's colours (Dani, 2026-12-27: the "Explorar las dudas" prototype's design): ink on warm paper, white sheets
 * with a thin rule, the brand's orange for what is pressed. Light only.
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
