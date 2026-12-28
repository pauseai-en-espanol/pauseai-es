import { parseContent } from '@backoffice/domain/content';
import { describe, expect, it } from 'vitest';

import type { BodyNode } from './Body.js';

import { picturesOf } from './images.js';

const first = (body: string): BodyNode =>
  (parseContent(body) as BodyNode).children?.[0] as BodyNode;

describe('a paragraph of pictures', () => {
  it('has nothing but them', () => {
    expect(picturesOf(first('![una](a) ![otra](b)\n![más](c)')).map(({ url }) => url)).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect(picturesOf(first('![una](a) y texto'))).toEqual([]);
    expect(picturesOf(first('[![una](a)](/pausa)'))).toEqual([]);
    expect(picturesOf(first('Texto.'))).toEqual([]);
    expect(picturesOf(first('# ![una](a)'))).toEqual([]);
  });
});
