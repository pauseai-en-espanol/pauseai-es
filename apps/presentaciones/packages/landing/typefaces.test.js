import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { familiesAsked, isOurs, stylesheet } from './typefaces.js';

const PRESENTATIONS = new URL('../../presentations/', import.meta.url);

test('an address of Google Fonts is answered from the packages, with the weights it asks for', async () => {
  const address =
    'https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@300;700&family=Fira+Code:wght@700;900&display=swap';
  assert.deepEqual(familiesAsked(address), [
    { family: 'Roboto Slab', weights: ['300', '700'] },
    { family: 'Fira Code', weights: ['700', '900'] },
  ]);
  const css = await stylesheet(address);
  // Fira Code has no 900.
  assert.deepEqual(
    [...css.matchAll(/font-family:'([^']+)';font-weight:(\d+)/g)].map(([, ...face]) => face),
    [
      ['Roboto Slab', '300'],
      ['Roboto Slab', '700'],
      ['Fira Code', '700'],
    ],
  );
});

test('a typeface without a package stops it', async () => {
  await assert.rejects(
    stylesheet('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@700'),
    /Comic Neue/,
  );
});

test('every typeface of the presentations has its package', async () => {
  const used = new Map();
  const note = (family, where) => used.set(family, where);
  for (const slug of await readdir(PRESENTATIONS)) {
    const files = await readdir(new URL(`${slug}/`, PRESENTATIONS)).catch(() => []);
    for (const name of files.filter((each) => /^(?:slides.*\.md|style\.css)$/.test(each))) {
      const text = await readFile(new URL(`${slug}/${name}`, PRESENTATIONS), 'utf8');
      const where = `${slug}/${name}`;
      for (const [address] of text.matchAll(/https:\/\/fonts\.googleapis\.com\/[^'")\s]+/g))
        for (const { family } of familiesAsked(address)) note(family, where);
      const [, fonts = ''] = text.match(/^fonts:\n((?: .*\n)+)/m) ?? [];
      for (const [, families] of fonts.matchAll(/^ {2}(?:sans|serif|mono):(.*)$/gm))
        for (const family of families.split(',')) note(family.trim().replace(/['"]/g, ''), where);
    }
  }
  assert.ok(used.has('Montserrat') && used.has('Saira Condensed'), 'it reads them');
  assert.deepEqual(
    [...used].filter(([family]) => !isOurs(family)),
    [],
  );
});
