/**
 * A copy of each picture the site shows, in this process, for while the backoffice doesn't answer, as it doesn't while
 * one of its releases starts. Never served while it does: it says whether a picture is still shown (client.ts).
 */

/** What all of them may weigh, the ones asked for longest ago going first: several times what the site has. */
export const KEPT_BYTES = 64 * 1024 * 1024;

/** One store for the whole process: Next.js gives a page and a route each a copy of this module. */
const kept = (): Map<string, ArrayBuffer> => {
  const store = globalThis as { siteKeptPictures?: Map<string, ArrayBuffer> };
  return (store.siteKeptPictures ??= new Map());
};

/** What the addresses of one picture, one for each width, begin with. */
const pictureOf = (path: string): string => path.slice(0, path.lastIndexOf('/') + 1);

export const keptPicture = (path: string): ArrayBuffer | undefined => kept().get(path);

export const keepPicture = (path: string, file: ArrayBuffer): void => {
  const files = kept();
  files.delete(path);
  files.set(path, file);
  let bytes = 0;
  for (const { byteLength } of files.values()) {
    bytes += byteLength;
  }
  for (const [oldest, { byteLength }] of files) {
    if (bytes <= KEPT_BYTES) {
      break;
    }
    files.delete(oldest);
    bytes -= byteLength;
  }
};

/** Forgets a picture taken down, in every width. */
export const forgetPicture = (path: string): void => {
  for (const one of kept().keys()) {
    if (pictureOf(one) === pictureOf(path)) {
      kept().delete(one);
    }
  }
};

/** Forgets every picture but these. */
export const forgetPicturesBut = (paths: string[]): void => {
  const shown = new Set(paths);
  for (const one of kept().keys()) {
    if (!shown.has(one)) {
      kept().delete(one);
    }
  }
};
