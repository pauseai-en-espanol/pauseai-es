import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { drawPicture } from './picture.js';

const photo = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#ff9416' } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'Persona de ejemplo' } })
    .toBuffer();

describe('drawPicture (content spec §3c)', () => {
  it('draws a photo anew, small, as WebP, with nothing else the file carried', async () => {
    const file = await photo(2000, 1000);
    expect(file.toString('latin1')).toContain('Persona de ejemplo');
    const drawn = await drawPicture(file);
    const { format, width, height, exif } = await sharp(drawn).metadata();
    expect({ format, width, height, exif }).toEqual({
      format: 'webp',
      width: 800,
      height: 400,
      exif: undefined,
    });
  });

  it('never makes one bigger', async () => {
    expect((await sharp(await drawPicture(await photo(120, 90))).metadata()).width).toBe(120);
  });

  it('gives none of what isn’t a picture', async () => {
    expect(await drawPicture(Buffer.from('<html>No</html>'))).toBeUndefined();
    expect(
      await drawPicture(
        Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><path d="M0 0h9v9z"/></svg>',
        ),
      ),
    ).toBeUndefined();
    expect(await drawPicture(Buffer.alloc(0))).toBeUndefined();
    expect(await drawPicture((await photo(400, 400)).subarray(0, 300))).toBeUndefined();
  });
});
