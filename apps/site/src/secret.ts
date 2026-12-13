import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string): Buffer => createHash('sha256').update(value).digest();

/** Whether a header carries the secret shared with the backoffice (SITE_TOKEN), compared in constant time. */
export const sameSecret = (sent: string | null, expected: string): boolean =>
  sent !== null && timingSafeEqual(digest(sent), digest(expected));
