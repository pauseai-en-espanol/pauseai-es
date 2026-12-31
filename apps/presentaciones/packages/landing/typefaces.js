// The typefaces of the pictures (share.js), from their packages: the build draws the same with internet and without.
import { readFile } from 'node:fs/promises';

/** The ones of the presentations (their `fonts:` and style.css) and of the site, each with where its package is. */
const PACKAGES = {
  'Fira Code': import.meta.resolve('@fontsource/fira-code/package.json'),
  Montserrat: import.meta.resolve('@fontsource/montserrat/package.json'),
  'Roboto Slab': import.meta.resolve('@fontsource/roboto-slab/package.json'),
  'Saira Condensed': import.meta.resolve('@fontsource/saira-condensed/package.json'),
};

export const isOurs = (family) => Object.hasOwn(PACKAGES, family);

/** The families and weights a Google Fonts address asks for: `css2?family=Roboto+Slab:wght@300;700&family=…` */
export const familiesAsked = (address) =>
  new URL(address).searchParams.getAll('family').map((asked) => {
    const [family, axes = ''] = asked.split(':');
    const weights = axes.match(/\b\d{3}\b/g) ?? ['400'];
    return { family, weights: [...new Set(weights)] };
  });

/** A typeface in one weight, as CSS with its file inside. Nothing for a weight it doesn't have. */
export const typeface = async (family, weight) => {
  const at = PACKAGES[family];
  const name = at.split('/').at(-2);
  const file = new URL(`files/${name}-latin-${weight}-normal.woff2`, at);
  const bytes = await readFile(file).catch((error) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
  return bytes
    ? `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${bytes.toString('base64')})}`
    : '';
};

/** What Google Fonts would answer to an address, from the packages. */
export const stylesheet = async (address) =>
  (
    await Promise.all(
      familiesAsked(address).flatMap(({ family, weights }) => {
        if (!isOurs(family)) throw new Error(`${family} isn't in typefaces.js: add its package`);
        return weights.map((weight) => typeface(family, weight));
      }),
    )
  ).join('\n');
