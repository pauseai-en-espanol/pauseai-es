import { describe, expect, it } from 'vitest';

import { pageTree } from './page-tree';

const tree = (...paths: string[]) =>
  pageTree(paths.map((path) => ({ path }))).map(({ page, depth }) => [page.path, depth]);

describe('the pages by their address', () => {
  it('puts each page after the one it hangs from, one step in', () => {
    expect(tree('/riesgos/empleo', '/riesgos-futuros', '/pausa', '/riesgos')).toEqual([
      ['/pausa', 0],
      ['/riesgos', 0],
      ['/riesgos/empleo', 1],
      ['/riesgos-futuros', 0],
    ]);
  });

  it('counts only the pages that exist above it', () => {
    expect(tree('/a/b/c', '/a')).toEqual([
      ['/a', 0],
      ['/a/b/c', 1],
    ]);
    expect(tree('/a/b')).toEqual([['/a/b', 0]]);
  });
});
