import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';

import type { IconDrawing } from './icons.js';

/** The drawing of an icon the code itself uses, imported on its own: the catalogue (icons.ts) is too heavy for that. */
export const drawing = ({ icon: [width, height, , , path] }: IconDefinition): IconDrawing => ({
  width,
  height,
  paths: Array.isArray(path) ? [...path] : [String(path)],
});
