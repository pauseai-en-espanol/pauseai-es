/**
 * The site's icons, for whatever reads no SVG or asks for a fixed address (DuckDuckGo, and through it Plausible):
 * public/favicon.png (192 px) and public/favicon.ico (16, 32 and 48 px), on a transparent background.
 *
 * Drawn from the chapter's mark, which is a little taller than wide: it's centred on a square, never stretched. Re-run
 * after changing the mark; the .ico needs ImageMagick (`magick`):
 *
 *   pnpm --filter @pauseai-es/merch-web icons
 */
import { Resvg } from '@resvg/resvg-js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const MARK = join(import.meta.dirname, '../../../brand/logos/pauseai-es-mark.svg');
const OUT = join(import.meta.dirname, '..', 'public');

const mark = readFileSync(MARK, 'utf8');
const [, width = 0, height = 0] = (/\sviewBox="0 0 (\d+) (\d+)"/.exec(mark) ?? []).map(Number);
if (!width || !height) throw new Error('No viewBox in the mark');
const side = Math.max(width, height);
const square = mark.replace(
  /\sviewBox="[^"]+"/,
  ` viewBox="${(width - side) / 2} ${(height - side) / 2} ${side} ${side}"`,
);

const png = (size: number): Buffer =>
  new Resvg(square, { fitTo: { mode: 'width', value: size } }).render().asPng();

writeFileSync(join(OUT, 'favicon.png'), png(192));

const dir = mkdtempSync(join(tmpdir(), 'merch-icons-'));
try {
  const files = [16, 32, 48].map((size) => {
    const file = join(dir, `${size}.png`);
    writeFileSync(file, png(size));
    return file;
  });
  execFileSync('magick', [...files, join(OUT, 'favicon.ico')]);
} finally {
  rmSync(dir, { force: true, recursive: true });
}
console.log('wrote public/favicon.png and public/favicon.ico');
