import type { FileHandle } from 'node:fs/promises';

import { randomUUID } from 'node:crypto';
import { mkdir, open, rm } from 'node:fs/promises';
import { join } from 'node:path';

/** How the API writes files on its volumes: whole and on the disk before anything names them. */

/** Flushes a folder, so a link into it survives a crash. */
export const syncDirectory = async (path: string): Promise<void> => {
  const handle = await open(path, 'r');
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
};

/** Writes the whole file and flushes it to the disk before returning. */
export const writeSynced = async (path: string, bytes: Uint8Array): Promise<void> => {
  let handle: FileHandle | undefined;
  try {
    handle = await open(path, 'wx');
    await handle.writeFile(bytes);
    await handle.sync();
  } finally {
    await handle?.close();
  }
};

export const isMissing = (error: unknown): boolean =>
  (error as NodeJS.ErrnoException).code === 'ENOENT';

/** Writes, flushes and deletes a file in a folder, to say as the API starts whether it can write there. */
export const probeFolder = async (folder: string): Promise<void> => {
  await mkdir(folder, { recursive: true });
  const path = join(folder, `probe-${randomUUID()}`);
  try {
    await writeSynced(path, new TextEncoder().encode('probe'));
  } finally {
    await rm(path, { force: true });
  }
};
