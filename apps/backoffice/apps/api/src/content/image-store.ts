import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { isMissing, probeFolder, syncDirectory, writeSynced } from '../files.js';

/**
 * The site's pictures' files on the API's images volume (content spec §3): a folder for each, by its id, with a file
 * for each width, `images/<id>/<width>.webp`. Not encrypted, as the receipts are: they're made to be public. Written to
 * a temporary folder on the same volume, flushed, then moved into place whole, before the row that names them; the row
 * is the database's, under RLS, and is read first.
 */

const IMAGES = 'images';
const TMP = 'tmp';
const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;

export interface ImageStore {
  /** Writes a picture's files; refuses an id that has them already. */
  put: (id: string, files: ReadonlyMap<number, Uint8Array>) => Promise<void>;
  /** One of them; undefined if there's none of that width. */
  get: (id: string, width: number) => Promise<Buffer | undefined>;
  /** Deletes a picture's files for good, if there are any. */
  remove: (id: string) => Promise<void>;
  /** Whether it can write there, as the API starts. */
  probe: () => Promise<void>;
}

export const createImageStore = (root: string): ImageStore => {
  const images = join(root, IMAGES);
  const temporary = join(root, TMP);
  const folderOf = (id: string): string => {
    if (!UUID.test(id)) {
      throw new TypeError("Not a picture's id");
    }
    return join(images, id);
  };

  return {
    put: async (id, files) => {
      const folder = folderOf(id);
      const written = join(temporary, randomUUID());
      await mkdir(images, { recursive: true });
      await mkdir(written, { recursive: true });
      try {
        for (const [width, bytes] of files) {
          await writeSynced(join(written, `${width}.webp`), bytes);
        }
        await syncDirectory(written);
        // On the same volume, so it's there whole or not at all; a folder with files in it is never replaced.
        await rename(written, folder);
        await syncDirectory(images);
      } finally {
        await rm(written, { recursive: true, force: true });
      }
    },
    get: async (id, width) => {
      try {
        return await readFile(join(folderOf(id), `${Math.trunc(width)}.webp`));
      } catch (error) {
        if (isMissing(error)) {
          return undefined;
        }
        throw error;
      }
    },
    remove: async (id) => {
      await rm(folderOf(id), { recursive: true, force: true });
    },
    probe: () => probeFolder(temporary),
  };
};
