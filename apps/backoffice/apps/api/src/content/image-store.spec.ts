import { randomUUID } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createImageStore } from './image-store.js';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'imagenes-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const files = new Map([
  [480, Buffer.from('pequeña')],
  [900, Buffer.from('grande')],
]);

describe('the image store (content spec §3)', () => {
  it('writes every width of a picture under its id, and reads one', async () => {
    const store = createImageStore(root);
    const id = randomUUID();
    await store.put(id, files);
    expect((await readdir(join(root, 'images', id))).sort()).toEqual(['480.webp', '900.webp']);
    expect(await store.get(id, 900)).toEqual(Buffer.from('grande'));
    expect(await store.get(id, 960)).toBeUndefined();
    expect(await store.get(randomUUID(), 480)).toBeUndefined();
    // Nothing temporary is left behind.
    expect(await readdir(join(root, 'tmp'))).toEqual([]);
  });

  it('never writes over a picture there is', async () => {
    const store = createImageStore(root);
    const id = randomUUID();
    await store.put(id, files);
    await expect(store.put(id, new Map([[480, Buffer.from('otra')]]))).rejects.toThrow();
    expect(await store.get(id, 480)).toEqual(Buffer.from('pequeña'));
    expect(await readdir(join(root, 'tmp'))).toEqual([]);
  });

  it('deletes a picture whole, and one it doesn’t have without harm', async () => {
    const store = createImageStore(root);
    const id = randomUUID();
    await store.put(id, files);
    await store.remove(id);
    await store.remove(id);
    expect(await readdir(join(root, 'images'))).toEqual([]);
  });

  it('reaches nothing by a name that isn’t an id', async () => {
    const store = createImageStore(root);
    await expect(store.get('../otra', 480)).rejects.toThrow(TypeError);
    await expect(store.remove('..')).rejects.toThrow(TypeError);
    await expect(store.put('', files)).rejects.toThrow(TypeError);
  });

  it('says whether it can write', async () => {
    await expect(createImageStore(root).probe()).resolves.toBeUndefined();
    await expect(createImageStore('/dev/null/no').probe()).rejects.toThrow();
  });
});
