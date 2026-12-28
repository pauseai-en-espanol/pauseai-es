import { randomBytes } from 'node:crypto';

/**
 * Where a writing assistant sends a picture's file (ADR-0008). A tool's call carries text, and a photo is far too big
 * to be written out in one; and the program that has the key doesn't give it to the assistant. So `add_image` answers
 * with an address that takes one file, once and soon: the ticket in it is the only thing it asks for. Kept in memory,
 * as the limits are: the API runs as one copy, and after a restart the assistant asks for another.
 */

export const UPLOAD_MINUTES = 10;

export interface ImageUpload {
  /** Whose assistant asked for it. */
  userId: string;
  /** What is seen in the picture. */
  alt: string;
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
      return found && found.until > now() ? { userId: found.userId, alt: found.alt } : undefined;
    },
  };
};
