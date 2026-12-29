import { describe, expect, it } from 'vitest';

import { linkedOf } from './linked.js';

const version = (id: string, path: string, body: string) => ({
  id,
  path,
  texts: [body, null, null],
});

describe('what each version says of its links', () => {
  it('is its headings’ addresses and where its links lead', async () => {
    const body =
      '# Una parte\n\n[aquí](#una-parte), [allí](/otra#algo) y [fuera](https://ejemplo.test/#a)';
    expect(await linkedOf([version('1', '/esta', body)])).toEqual([
      {
        anchors: ['una-parte'],
        links: [
          { path: '/esta', anchor: 'una-parte' },
          { path: '/otra', anchor: 'algo' },
        ],
        outside: ['https://ejemplo.test/'],
      },
    ]);
  });

  it('is read once for each, and again for a new one or where its page has moved', async () => {
    const [one, other] = [version('1', '/una', '[a](#x)'), version('2', '/dos', '[b](/una)')];
    const [first, second] = await linkedOf([one, other]);
    const again = await linkedOf([other, one]);
    expect(again[0]).toBe(second);
    expect(again[1]).toBe(first);
    expect((await linkedOf([{ ...one, path: '/movida' }]))[0]?.links).toEqual([
      { path: '/movida', anchor: 'x' },
    ]);
    // What no page has any more isn't kept.
    expect((await linkedOf([one]))[0]).not.toBe(first);
  });
});
