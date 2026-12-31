import assert from 'node:assert/strict';
import { test } from 'node:test';

import { latestTalks, withCovers, withPicture } from './share.js';

const talk = (slug, title, more = {}) => ({ slug, languages: { es: { title } }, ...more });

test('the landing’s picture has the latest talks, each title once and none unlisted', () => {
  const talks = [
    talk('sorpresa', 'Sin anunciar', { unlisted: true }),
    talk('a', 'Una'),
    talk('b', 'Otra'),
    talk('a-otra-vez', 'Una'),
    talk('sin-castellano', undefined),
    talk('c', 'Tercera'),
    talk('d', 'Cuarta'),
  ];
  assert.deepEqual(
    latestTalks(talks).map(({ slug }) => slug),
    ['a', 'b', 'c'],
  );
});

const SLIDEV = `<head><meta name="description" content="&quot;Una charla &amp; un debate.&quot;">
<meta property="og:title" content="Una charla">
<meta property="og:description" content="&quot;Una charla &amp; un debate.&quot;"></head><body></body>`;
const picture = {
  address: 'https://sitio.ejemplo.test/charla/compartir.jpg?v=1',
  alt: 'Los «$&» de "una" charla',
  lang: 'gl',
};

test('a page says which picture its link shows, once, and its description has no quotes around', () => {
  const html = withPicture(SLIDEV, picture);
  assert.match(
    html,
    /<meta property="og:image" content="https:\/\/sitio\.ejemplo\.test\/charla\/compartir\.jpg\?v=1">/,
  );
  assert.match(
    html,
    /<meta property="og:image:alt" content="Los «\$&amp;» de &quot;una&quot; charla">/,
  );
  assert.match(html, /<meta property="og:locale" content="gl_ES">/);
  assert.equal(html.split('</head>').length, 2);
  assert.equal(html.match(/content="Una charla &amp; un debate\."/g)?.length, 2);
  assert.equal(withPicture(html, { ...picture, address: 'https://otro.ejemplo.test' }), html);
});

test('a cover’s address on the landing says which one it is, in every language', () => {
  const versions = new Map([
    ['charla/portada.jpg', 'aaaa1111'],
    ['charla/ca/portada.jpg', 'bbbb2222'],
  ]);
  const landing = (root, path) =>
    `<img src="${root}logo.svg" alt=""><img src="${root}${path}" alt="">`;
  assert.equal(
    withCovers(landing('./', 'charla/portada.jpg'), versions),
    landing('./', 'charla/portada.jpg?v=aaaa1111'),
  );
  assert.equal(
    withCovers(landing('../', 'charla/ca/portada.jpg'), versions),
    landing('../', 'charla/ca/portada.jpg?v=bbbb2222'),
  );
  assert.equal(
    withCovers(landing('./', 'otra/portada.jpg'), versions),
    landing('./', 'otra/portada.jpg'),
  );
});
