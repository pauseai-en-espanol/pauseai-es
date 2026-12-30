import type { CSSProperties } from 'react';

import { siteColors } from './colors.js';

/** The brand's mark alone, the pause: with inline styles, so the drawing of a shared link's card knows it too. */
export const Mark = ({ width, style }: { width: number; style?: CSSProperties }) => (
  <svg
    viewBox="0 0 905 929"
    width={width}
    height={(width * 929) / 905}
    style={style}
    aria-hidden="true"
  >
    <circle cx="452.5" cy="464.5" r="452.5" fill={siteColors.brand} />
    <rect fill="#ffffff" x="317.63" y="308.56" width="103.96" height="363.58" />
    <rect fill="#ffffff" x="507.17" y="308.54" width="103.96" height="363.6" />
    <path
      fill="#ffffff"
      d="M 542.42 186.22 A 0.32 0.31 -76.6 0 1 542.83 185.96 L 585.37 200.27 A 0.70 0.69 -77.1 0 1 585.84 201.03 C 581.81 230.98 563.22 258.02 533.94 267.94 C 523.52 271.47 512.87 271.20 501.97 269.39 Q 487.03 266.90 473.10 257.93 C 461.28 250.32 454.11 245.45 440.80 237.97 C 433.35 233.79 420.34 230.80 411.51 233.12 C 398.63 236.50 391.50 247.18 389.91 259.94 A 0.32 0.32 0.0 0 1 389.49 260.20 L 346.88 245.87 A 0.53 0.52 -76.6 0 1 346.53 245.30 C 350.25 216.96 368.24 189.40 395.55 178.78 C 411.33 172.65 430.23 174.07 445.15 181.62 Q 459.09 188.68 465.77 193.00 C 473.23 197.81 484.38 205.36 493.30 208.95 C 501.34 212.18 512.37 214.79 520.70 212.66 C 533.23 209.46 540.93 198.61 542.42 186.22 Z"
    />
  </svg>
);
