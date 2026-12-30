/**
 * The site's icons, for whatever reads no SVG or asks for a fixed address (DuckDuckGo, and through it Plausible):
 * public/favicon.png (192 px) and public/favicon.ico (16, 32 and 48 px), on a transparent background.
 *
 * Drawn from icon/icon.svg, which the pages link too, and at 16 px from icon/icon-16.svg: the same tee on whole pixels,
 * as the other one's bars blur into a block there. Re-run after changing either; the .ico needs ImageMagick (`magick`):
 *
 *   pnpm --filter @pauseai-es/merch-web icons
 */
import { Resvg } from '@resvg/resvg-js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const WEB = join(import.meta.dirname, '..');
const OUT = join(WEB, 'public');

const png = (size: number): Buffer =>
  new Resvg(readFileSync(join(WEB, 'icon', size === 16 ? 'icon-16.svg' : 'icon.svg'), 'utf8'), {
    fitTo: { mode: 'width', value: size },
  })
    .render()
    .asPng();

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
