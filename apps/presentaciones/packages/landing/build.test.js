import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdir, readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';
import { promisify } from 'node:util';

import { LANGS, loadPresentations, pagePath } from './talks.js';

const DIST = new URL('dist/', import.meta.url);

test('the landing asks nobody else for anything, and has all it names', async () => {
  await promisify(execFile)(process.execPath, ['build.js'], { cwd: import.meta.dirname });
  const css = await readFile(new URL('style.css', DIST), 'utf8');
  const fonts = [...css.matchAll(/url\('([^']+)'\)/g)].map(([, path]) => path);
  assert.equal(fonts.length, (await readdir(new URL('fonts/', DIST))).length);
  for (const path of fonts) assert.ok((await stat(new URL(path, DIST))).size > 0, path);

  const listed = (await loadPresentations()).filter(({ unlisted }) => !unlisted);
  for (const lang of LANGS) {
    const at = new URL(pagePath(lang), DIST);
    const html = await readFile(new URL('index.html', at), 'utf8');
    const loaded = [
      ...html.matchAll(/<(?:img|script)[^>]* src="([^"]+)"/g),
      ...html.matchAll(/<link rel="(?:icon|stylesheet)"[^>]* href="([^"]+)"/g),
    ].map(([, address]) => address);
    const covers = loaded.filter((address) => address.endsWith('/portada.jpg'));
    assert.equal(covers.length, listed.length, `${lang}: a cover for each talk`);
    for (const address of loaded) {
      assert.match(address, /^\.{1,2}\//, address);
      if (!covers.includes(address)) assert.ok((await stat(new URL(address, at))).size > 0);
    }
  }
});
