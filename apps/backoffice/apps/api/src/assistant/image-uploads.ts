import type { SiteImage } from '@backoffice/domain/images';

import { randomBytes } from 'node:crypto';

/**
 * Where a writing assistant sends a picture's file (ADR-0008). A tool's call carries text, and a photo is far too big
 * to be written out in one; and the program that has the key doesn't give it to the assistant. So `add_image` answers
 * with an address that takes one file, once and soon: the ticket in it is the only thing it asks for. Kept in memory,
 * as the limits are: the API runs as one copy, and after a restart the assistant asks for another.
 */

export const UPLOAD_MINUTES = 10;

/** What is seen in the picture and whose it is, and whose assistant asked for it. */
export interface ImageUpload extends Pick<SiteImage, 'alt' | 'credit'> {
  userId: string;
}

export interface ImageUploads {
  /** A ticket for one picture. */
  open: (upload: ImageUpload) => string;
  /** What a ticket is for, which it then serves no more; undefined when it's used, too old or none. */
  take: (ticket: string) => ImageUpload | undefined;
}

export const createImageUploads = (now: () => number = Date.now): ImageUploads => {
  const waiting = new Map<string, ImageUpload & { until: number }>();
  return {
    open: (upload) => {
      for (const [ticket, { until }] of waiting) {
        if (until <= now()) {
          waiting.delete(ticket);
        }
      }
      const ticket = randomBytes(32).toString('base64url');
      waiting.set(ticket, { ...upload, until: now() + UPLOAD_MINUTES * 60_000 });
      return ticket;
    },
    take: (ticket) => {
      const found = waiting.get(ticket);
      waiting.delete(ticket);
      if (found === undefined || found.until <= now()) {
        return undefined;
      }
      const { until: _, ...upload } = found;
      return upload;
    },
  };
};
