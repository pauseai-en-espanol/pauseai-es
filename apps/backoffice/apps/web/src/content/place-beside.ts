/** A thing's edges in the window, as `getBoundingClientRect` gives them. */
export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
interface Size {
  width: number;
  height: number;
}

const GAP = 12;
const MARGIN = 8;

const within = (at: number, size: number, room: number): number =>
  Math.max(MARGIN, Math.min(at, room - size - MARGIN));

/**
 * Where a panel goes so that it doesn't cover the thing it is about, in the window: under it or over it, where there's
 * room for all of the panel; or else at its side. `sideways`, its side first: for a menu's group, whose open list is
 * under it. Under it, whatever the room, when there's none anywhere: the page scrolls.
 */
export const placeBeside = (
  thing: Box,
  panel: Size,
  window: Size,
  sideways = false,
): { left: number; top: number } => {
  const left = within(thing.left, panel.width, window.width);
  const top = within(thing.top, panel.height, window.height);
  const under = thing.bottom + GAP;
  const over = thing.top - GAP - panel.height;
  const upright = [
    ...(under + panel.height + MARGIN <= window.height ? [{ left, top: under }] : []),
    ...(over >= MARGIN ? [{ left, top: over }] : []),
  ];
  const right = thing.right + GAP;
  const before = thing.left - GAP - panel.width;
  const beside = [
    ...(right + panel.width + MARGIN <= window.width ? [{ left: right, top }] : []),
    ...(before >= MARGIN ? [{ left: before, top }] : []),
  ];
  const [best = { left, top: under }] = sideways
    ? [...beside, ...upright]
    : [...upright, ...beside];
  return best;
};
