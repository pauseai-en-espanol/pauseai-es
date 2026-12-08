import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string): Buffer => createHash('sha256').update(value).digest();

/**
 * Whether a header carries the secret shared with an app inside the cluster (the forms app's, the site's: ADR-0002
 * §7), compared in constant time whatever their lengths.
 */
export const sameSecret = (sent: string | string[] | undefined, expected: string): boolean =>
  typeof sent === 'string' && timingSafeEqual(digest(sent), digest(expected));
