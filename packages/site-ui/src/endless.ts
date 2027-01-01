/**
 * Where the things of a line without an end are (EndlessLine.tsx). Each is there once: what has gone out of sight at one
 * end comes in at the other, so a screen reader and the keyboard find it where it is, and no one sees it twice.
 */

export interface Endless {
  things: readonly Placed[];
  /** How far it goes before it's as it was. */
  around: number;
}
/** One of them where the page puts it, from the line's start, in pixels. */
export interface Placed {
  at: number;
  width: number;
}

const modulo = (value: number, by: number): number => ((value % by) + by) % by;

/** Whether they are all in sight, and so have nowhere to go. */
export const fits = (things: readonly Placed[], width: number): boolean => {
  const last = things.at(-1);
  return last === undefined || last.at + last.width <= width;
};

/**
 * The line of these things, `gap` apart, seen through `width` and `edge` more at each end. Where they are barely more
 * than fit, they go further apart: one would otherwise come in at one end before it's out at the other.
 */
export const endless = (
  things: readonly Placed[],
  gap: number,
  width: number,
  edge: number,
): Endless => {
  const last = things.at(-1);
  const taken = last === undefined ? 0 : last.at + last.width + gap;
  const widest = Math.max(0, ...things.map((thing) => thing.width));
  const around = Math.max(taken, width + 2 * edge + widest);
  const apart = (around - taken) / Math.max(1, things.length);
  return {
    things: things.map(({ at, width: wide }, index) => ({ at: at + index * apart, width: wide })),
    around,
  };
};

/** Where each is once the line has gone `gone` to the left, from its start. */
export const placesAt = ({ things, around }: Endless, gone: number, edge: number): number[] =>
  things.map(({ at, width }) => modulo(at - gone + width + edge, around) - width - edge);

/** How far the line has to go for a thing at `place` to be whole in sight: nowhere, where it is. */
export const toSight = (place: number, thing: number, width: number): number =>
  place < 0 ? place : Math.max(0, Math.min(place, place + thing - width));
