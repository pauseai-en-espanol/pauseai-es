import { LAYER_MOVES, LAYER_SIDES, parseContent } from '@backoffice/domain/content';
import { imageIdOf } from '@backoffice/domain/images';

import type { BodyNode } from './Body.js';

/**
 * A scene as its block says it (backoffice content spec §4b): a drawing in layers, each doing one thing as the page goes
 * by. All of it hangs from one number, how much of the scene has passed, from 0 to 1.
 */
export interface Layer {
  /** The picture's id. */
  image: string;
  does: (typeof LAYER_MOVES)[number];
  /** How far from its place it comes from or goes to, across and down, in % of the scene. */
  x: number;
  y: number;
  /** From where to where of the scene's own time, from 0 to 1. */
  from: number;
  to: number;
  /** Where it's uncovered from. */
  at: string;
}

const isScene = ({ type, name }: BodyNode): boolean =>
  type === 'containerDirective' && name === 'escena';

/** A scene's layers, those within a mark of what changes (Body.tsx) too, but what is no longer in it. */
export const layersIn = (node: BodyNode): BodyNode[] =>
  (node.children ?? []).flatMap((child) => {
    if (child.mark) {
      return child.mark.kind === 'removed' ? [] : layersIn(child);
    }
    return child.type === 'leafDirective' && child.name === 'capa' ? [child] : [];
  });

const among = <T extends string>(values: readonly T[], value: unknown, otherwise: T): T =>
  values.find((one) => one === value) ?? otherwise;
const percent = (value: string | null | undefined, otherwise: number): number =>
  value ? Number(value) : otherwise;
/** The least there is between a layer's start and its end: it never gets there in no time. */
const LEAST = 0.01;

/** What a layer does, with what its line leaves unsaid; undefined for one without a picture. */
export const layerOf = ({ attributes }: BodyNode): Layer | undefined => {
  const image = imageIdOf(attributes?.imagen);
  if (image === undefined) {
    return undefined;
  }
  const side = among(LAYER_SIDES, attributes?.por, 'izquierda');
  const far = percent(attributes?.cuanto, 100) * (side === 'derecha' || side === 'abajo' ? 1 : -1);
  const isAcross = side === 'izquierda' || side === 'derecha';
  const from = percent(attributes?.de, 0) / 100;
  return {
    image,
    does: among(LAYER_MOVES, attributes?.hace, 'quieta'),
    x: isAcross ? far : 0,
    y: isAcross ? 0 : far,
    from,
    to: Math.max(from + LEAST, percent(attributes?.a, 100) / 100),
    at: attributes?.desde || '50 50',
  };
};

/** A point as CSS has it: `33 14` is `33% 14%`. */
export const pointOf = (point: string): string => point.replace(/^(\d+) (\d+)$/u, '$1% $2%');

/**
 * What a page starts with, before its text: its scenes, which go as wide as the page, and the rest of it. A mark of what
 * changes that has both is one on each side.
 */
export const openingOf = (
  nodes: readonly BodyNode[],
): { opening: BodyNode[]; rest: BodyNode[] } => {
  const [first, ...others] = nodes;
  if (first === undefined) {
    return { opening: [], rest: [] };
  }
  const within = first.mark ? openingOf(first.children ?? []) : undefined;
  const isWhole = within === undefined ? isScene(first) : within.rest.length === 0;
  if (isWhole) {
    const { opening, rest } = openingOf(others);
    return { opening: [first, ...opening], rest };
  }
  return within === undefined || within.opening.length === 0
    ? { opening: [], rest: [...nodes] }
    : {
        opening: [{ ...first, children: within.opening }],
        rest: [{ ...first, children: within.rest }, ...others],
      };
};

/** A body's tree, as it's written or parsed already. */
export const rootOf = (body: string | BodyNode): BodyNode =>
  typeof body === 'string' ? (parseContent(body) as unknown as BodyNode) : body;

/** Whether a page starts with a scene, which goes over its text (Page.tsx). */
export const hasOpening = (body: string | BodyNode): boolean =>
  openingOf(rootOf(body).children ?? []).opening.length > 0;

/** Where a scene is on the screen, or in what it goes by in, and how far that has gone, in pixels. */
export interface Place {
  /** From the top of what it goes by in, now. */
  top: number;
  height: number;
  /** What it goes by in: how tall it is, how far it has gone, and the furthest it goes. */
  room: number;
  gone: number;
  most: number;
  /** What the header covers of it. */
  covered: number;
}
/** How much of it is in sight as it starts, and the least it takes. */
const IN_SIGHT = 0.6;
const SHORTEST = 160;

/**
 * How much of a scene has passed: none until most of it is in sight, or as the page opens, whichever comes last, and all
 * by the time its top is under the header, or where the page ends. The page never waits for it. Undefined where nothing
 * goes by, so there's nothing to move it.
 */
export const passed = ({ top, height, room, gone, most, covered }: Place): number | undefined => {
  const at = top + gone;
  const start = Math.max(0, at + height * IN_SIGHT - room);
  const end = Math.min(most, Math.max(start + SHORTEST, at - covered));
  return end <= start ? undefined : Math.min(1, Math.max(0, (gone - start) / (end - start)));
};
