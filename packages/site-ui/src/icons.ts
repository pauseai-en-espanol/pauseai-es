import { fab } from '@fortawesome/free-brands-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fas } from '@fortawesome/free-solid-svg-icons';

/**
 * The icons there are to choose from: Font Awesome's whole free catalogue (icons CC BY 4.0, code MIT), brands among
 * them. It weighs over a megabyte: a server reads it to draw the few a page has, and a browser loads it only to choose
 * one. An icon's name is its style and Font Awesome's own (`brands/whatsapp`, `solid/envelope`), as a menu keeps it
 * (@backoffice/domain/navigation).
 */
const STYLES = { brands: fab, solid: fas, regular: far };
export type IconStyle = keyof typeof STYLES;

/** An icon's drawing: its box and its outlines. */
export interface IconDrawing {
  width: number;
  height: number;
  paths: string[];
}

const CATALOGUE: ReadonlyMap<string, IconDrawing> = new Map(
  Object.entries(STYLES).flatMap(([style, pack]) =>
    // A pack has each icon under every name it has had; `iconName` is the one it has now.
    Object.values(pack).map(({ iconName, icon: [width, height, , , path] }) => [
      `${style}/${iconName}`,
      { width, height, paths: Array.isArray(path) ? path : [path] },
    ]),
  ),
);

/** Every icon's name, by style and then by Font Awesome's name. */
export const iconNames: readonly string[] = [...CATALOGUE.keys()].sort();

/** An icon's drawing, or undefined when the catalogue no longer has it. */
export const drawingOf = (icon: string): IconDrawing | undefined => CATALOGUE.get(icon);
