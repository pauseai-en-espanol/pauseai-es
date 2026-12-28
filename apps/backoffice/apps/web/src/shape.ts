/** What an answer of the API's is made of, for the parsers, a page's or a client component's. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isString = (value: unknown): value is string => typeof value === 'string';

export const isNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === 'string';
