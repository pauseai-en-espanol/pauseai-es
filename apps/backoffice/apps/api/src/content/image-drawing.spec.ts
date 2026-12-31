import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { drawImage, type DrawnImage } from './image-drawing.js';

const blank = (width: number, height: number, channels: 3 | 4 = 3) =>
  sharp({ create: { width, height, channels, background: '#ff9416' } });

const drawn = async (file: Buffer): Promise<DrawnImage> => {
  const image = await drawImage(file);
  if (typeof image === 'string') {
    throw new Error(image);
  }
  return image;
};

/** What drawing the biggest pictures may take where many other things run at once, as the checks do. */
const BIG = { timeout: 30_000 };

describe('drawImage (content spec §3)', () => {
  it('draws a picture in every width under its own and its own, as WebP, with nothing else the file carried', async () => {
    const file = await blank(1200, 600)
      .jpeg()
      .withExif({
        IFD0: { Copyright: 'Persona de ejemplo' },
        IFD3: { GPSLatitude: '40/1 0/1 0/1' },
      })
      .toBuffer();
    expect(file.toString('latin1')).toContain('Persona de ejemplo');
    const { width, height, files } = await drawn(file);
    expect([width, height, [...files.keys()]]).toEqual([1200, 600, [480, 960, 1200]]);
    for (const [one, bytes] of files) {
      const { format, exif, xmp, iptc, ...size } = await sharp(bytes).metadata();
      expect([format, size.width, size.height, exif, xmp, iptc]).toEqual([
        'webp',
        one,
        one / 2,
        undefined,
        undefined,
        undefined,
      ]);
      expect(bytes.toString('latin1')).not.toContain('Persona de ejemplo');
    }
  });

  it('turns a photo as it was taken, and makes a big one as big as is shown', BIG, async () => {
    const lying = await blank(3000, 2000).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    expect(await drawn(lying)).toMatchObject({ width: 2000, height: 3000 });
    const { width, height, files } = await drawn(await blank(4000, 1000).png().toBuffer());
    expect([width, height, [...files.keys()]]).toEqual([2400, 600, [480, 960, 1600, 2400]]);
    expect(await drawn(await blank(1000, 6000).png().toBuffer())).toMatchObject({
      width: 600,
      height: 3600,
    });
  });

  it('keeps what can be seen through', async () => {
    const clear = await sharp({
      create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();
    const { files } = await drawn(clear);
    expect((await sharp(files.get(40)).stats()).isOpaque).toBe(false);
  });

  it('takes WebP and AVIF too, and says what it can’t take', async () => {
    expect(await drawn(await blank(90, 60).webp().toBuffer())).toMatchObject({ width: 90 });
    expect(await drawn(await blank(90, 60).avif().toBuffer())).toMatchObject({ width: 90 });
    expect(await drawImage(await blank(90, 60).gif().toBuffer())).toBe('fileType');
    expect(await drawImage(Buffer.from('<html>No</html>'))).toBe('fileType');
    expect(
      await drawImage(
        Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><path d="M0 0h9v9z"/></svg>',
        ),
      ),
    ).toBe('fileType');
    expect(await drawImage(Buffer.alloc(0))).toBe('fileType');
    const cut = await blank(400, 400).jpeg().toBuffer();
    expect(await drawImage(cut.subarray(0, 300))).toBe('fileType');
  });

  it('takes none with more pixels than it has memory for, whatever its bytes', BIG, async () => {
    const big = (width: number, height: number) => blank(width, height);
    expect(await drawImage(await big(5000, 5000).png().toBuffer())).toBe('tooLarge');
    expect(await drawImage(await big(5000, 5000).jpeg({ progressive: true }).toBuffer())).toBe(
      'tooLarge',
    );
    expect(await drawn(await big(5000, 5000).jpeg().toBuffer())).toMatchObject({ width: 2400 });
  });
});
