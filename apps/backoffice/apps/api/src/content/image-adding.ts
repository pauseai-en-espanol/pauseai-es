import {
  creditFrom,
  type ImageCredit,
  MAX_IMAGE_ALT,
  type SiteImage,
} from '@backoffice/domain/images';
import { randomUUID } from 'node:crypto';

import type { ImageStore } from './image-store.js';

import { drawImage } from './image-drawing.js';
import { Refusal } from './requests.js';

/**
 * A picture added to the library (content spec §3), by a person in the staff app or by their writing assistant
 * (ADR-0008): the same for both, but for whose transaction its row is written in.
 */

/** What is seen in a picture, on one line; empty for one that only decorates. */
export const altOf = (said: string): string => {
  const alt = said.replaceAll(/\s+/gu, ' ').trim();
  if (alt.length > MAX_IMAGE_ALT) {
    throw new Refusal(400, 'invalid', { field: 'alt' });
  }
  return alt;
};

/** Whose a picture is, from its words and where to find them. */
export const creditOf = (text: string, url: string): ImageCredit | null => {
  const credit = creditFrom(text, url);
  if (typeof credit === 'string') {
    throw new Refusal(400, 'invalid', { field: credit });
  }
  return credit;
};

/** Draws an uploaded picture anew, keeps its files, and then has its row written by `add`. */
export const addPicture = async (
  store: ImageStore,
  file: Buffer,
  said: Pick<SiteImage, 'alt' | 'credit'>,
  add: (image: SiteImage) => Promise<void>,
): Promise<SiteImage> => {
  const drawn = await drawImage(file);
  if (typeof drawn === 'string') {
    throw new Refusal(drawn === 'tooLarge' ? 413 : 415, drawn);
  }
  const { width, height, files } = drawn;
  const image = { id: randomUUID(), ...said, width, height };
  // The files before the row: a row never names a picture that isn't there.
  await store.put(image.id, files);
  try {
    await add(image);
  } catch (error) {
    await store.remove(image.id).catch(() => undefined);
    throw error;
  }
  return image;
};
