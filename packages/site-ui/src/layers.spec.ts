import { parseContent } from '@backoffice/domain/content';
import { describe, expect, it } from 'vitest';

import type { BodyNode } from './Body.js';

import { hasOpening, layerOf, layersIn, openingOf, passed, pointOf } from './layers.js';

const ONE = '0193b3c2-0000-7000-8000-000000000001';
const layer = (attributes = ''): string => `::capa{imagen="imagen:${ONE}" ${attributes}}`;
const scene = (...layers: string[]): string =>
  [':::escena{descripcion="Un dibujo"}', ...(layers.length > 0 ? layers : [layer()]), ':::'].join(
    '\n',
  );
const nodes = (body: string): BodyNode[] => (parseContent(body) as BodyNode).children ?? [];
const first = (body: string): BodyNode => nodes(body)[0] as BodyNode;
const read = (attributes: string) =>
  layerOf(layersIn(first(scene(layer(attributes))))[0] ?? { type: '' });

describe('a layer of a scene (content spec §4b)', () => {
  it('stays in its place, all the time there is, where its line says nothing else', () => {
    expect(read('')).toEqual({
      image: ONE,
      does: 'quieta',
      x: -100,
      y: 0,
      from: 0,
      to: 1,
      at: '50 50',
    });
  });

  it('goes as far as it says, to the side it says', () => {
    const from = (side: string) => {
      const { x, y } = read(`hace="entra" por="${side}" cuanto="27"`) ?? { x: 0, y: 0 };
      return [x, y].map((far) => far + 0);
    };
    expect(from('izquierda')).toEqual([-27, 0]);
    expect(from('derecha')).toEqual([27, 0]);
    expect(from('arriba')).toEqual([0, -27]);
    expect(from('abajo')).toEqual([0, 27]);
    expect(read('hace="sale" por="derecha" cuanto="0"')?.x).toBe(0);
  });

  it('has a time of its own that is never none, though it ends before it starts', () => {
    expect(read('de="5" a="95"')).toMatchObject({ from: 0.05, to: 0.95 });
    const { from = 0, to = 0 } = read('de="80" a="20"') ?? {};
    expect(from).toBe(0.8);
    expect(to).toBeGreaterThan(from);
  });

  it('is none without a picture of the site’s, nor one that a mark says is gone', () => {
    expect(layerOf(first('::capa{imagen="https://ejemplo.test/a.png"}'))).toBeUndefined();
    const [a, b] = [first(layer()), first(layer('hace="aparece"'))];
    const marked: BodyNode = {
      type: 'containerDirective',
      name: 'escena',
      children: [
        { type: 'mark', mark: { kind: 'removed', isBlock: true }, children: [a] },
        { type: 'mark', mark: { kind: 'added', isBlock: true }, children: [b] },
      ],
    };
    expect(layersIn(marked)).toEqual([b]);
  });

  it('is uncovered from a point, as styles have one', () => {
    expect(pointOf('33 14')).toBe('33% 14%');
  });
});

describe('what a page starts with', () => {
  it('is its scenes, and nothing that has words before', () => {
    const body = `${scene()}\n\nTexto.\n\n${scene()}`;
    const { opening, rest } = openingOf(nodes(body));
    expect(opening.map(({ name }) => name)).toEqual(['escena']);
    expect(rest.map(({ name, type }) => name ?? type)).toEqual(['paragraph', 'escena']);
    expect(hasOpening(body)).toBe(true);
    expect(hasOpening(`Texto.\n\n${scene()}`)).toBe(false);
    expect(hasOpening('')).toBe(false);
  });

  it('is told from the text that came with it, where both are marked as one change', () => {
    const [drawing, words] = nodes(`${scene()}\n\nTexto.`) as [BodyNode, BodyNode];
    const added = (...children: BodyNode[]): BodyNode => ({
      type: 'mark',
      mark: { kind: 'added', isBlock: true },
      children,
    });
    expect(openingOf([added(drawing, words), words])).toEqual({
      opening: [added(drawing)],
      rest: [added(words), words],
    });
    expect(openingOf([added(drawing), words])).toEqual({
      opening: [added(drawing)],
      rest: [words],
    });
    expect(openingOf([added(words)]).opening).toEqual([]);
  });
});

describe('how much of a scene has passed', () => {
  // A screen 800 tall whose page goes on for long, with a header of 100 over it.
  const at = (top: number, gone: number, height = 400, most = 5000) =>
    passed({ top: top - gone, height, room: 800, gone, most, covered: 100 });

  it('is none as the page opens, though it’s all in sight already', () => {
    expect(at(350, 0)).toBe(0);
    expect(at(200, 0, 100)).toBe(0);
  });

  it('is all once its top is under the header, and stays so', () => {
    expect(at(350, 125)).toBeCloseTo(0.5);
    expect(at(350, 250)).toBe(1);
    expect(at(350, 2000)).toBe(1);
  });

  it('starts, further down, once most of it is in sight', () => {
    expect(at(3000, 2300)).toBe(0);
    expect(at(3000, 2440)).toBe(0);
    expect(at(3000, 2670)).toBeCloseTo(0.5);
    expect(at(3000, 2900)).toBe(1);
  });

  it('takes a while even where it’s right under the header', () => {
    expect(at(110, 80)).toBeCloseTo(0.5);
  });

  it('gets there on a page that ends before, and isn’t anywhere on one that doesn’t move', () => {
    expect(at(350, 100, 400, 100)).toBe(1);
    expect(at(350, 0, 400, 0)).toBeUndefined();
  });
});
