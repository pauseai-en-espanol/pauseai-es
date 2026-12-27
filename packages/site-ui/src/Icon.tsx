import type { IconDrawing } from './icons.js';

/** An icon in the text's colour, without a name: what holds it has one. */
export const Icon = ({ drawing, height = 20 }: { drawing: IconDrawing; height?: number }) => (
  <svg
    viewBox={`0 0 ${drawing.width} ${drawing.height}`}
    height={height}
    fill="currentColor"
    aria-hidden
  >
    {drawing.paths.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);
