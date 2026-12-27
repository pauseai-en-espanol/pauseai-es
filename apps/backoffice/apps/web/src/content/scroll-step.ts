/** How near the window's top or foot the page goes along with what is being dragged, and how fast at the very edge. */
const EDGE = 64;
const FASTEST = 16;

/**
 * How far the page goes in a frame, down or, negative, up, with the pointer at `y` of a window that tall: little by
 * little where the edge starts, so what is about to be dropped on stays under the pointer, and faster nearer to it.
 */
export const scrollStep = (y: number, height: number): number => {
  const near = (distance: number) =>
    distance >= EDGE ? 0 : Math.ceil(FASTEST * (1 - Math.max(distance, 0) / EDGE) ** 2);
  return near(height - y) || -near(y);
};
