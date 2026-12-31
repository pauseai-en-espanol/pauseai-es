/** Of how many people a percentage is drawn: as many as it takes to count them at a glance. */
export const PEOPLE = 10;

/** The percentage a figure says, "86 %" or "7,5%", or undefined when it's another figure. */
export const percentageIn = (figure: string): number | undefined => {
  const [, digits] = /^(\d{1,3}(?:[.,]\d+)?)\s*%$/u.exec(figure.trim()) ?? [];
  const percentage = digits === undefined ? Number.NaN : Number(digits.replace(',', '.'));
  return percentage <= 100 ? percentage : undefined;
};

/**
 * How far a row of people is filled for a percentage, with people `width` wide and `gap` between them. The last one
 * goes as far as their share, so 86 % is eight and six tenths of the ninth, whatever the gaps take.
 */
export const filledUpTo = (percentage: number, width: number, gap: number): number => {
  const people = (percentage / 100) * PEOPLE;
  const whole = Math.floor(people);
  return whole * (width + gap) + (people - whole) * width;
};

/** What a logo takes of the page, in rem², and the most it may measure. */
const LOGO = { area: 13, tallest: 2.75, widest: 12 } as const;

/**
 * The size of an outlet's logo, in rem, for them all to look as big: a long one is lower than a square one, since at
 * the same height it would weigh much more.
 */
export const outletLogo = ({ width, height }: { width: number; height: number }) => {
  const ratio = width / height;
  const tall = Math.min(Math.sqrt(LOGO.area / ratio), LOGO.tallest, LOGO.widest / ratio);
  return { height: `${tall.toFixed(2)}rem`, width: `${(tall * ratio).toFixed(2)}rem` };
};
