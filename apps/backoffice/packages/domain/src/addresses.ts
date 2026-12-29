/** The longest address of another site's that is kept. */
export const MAX_ADDRESS = 500;

const HTTPS = /^https:\/\/[^\s/.]+\.\S+$/u;

/** Whether it's another site's address, as a link has it: whole, and `https`. */
export const isAddress = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= MAX_ADDRESS && HTTPS.test(value);
