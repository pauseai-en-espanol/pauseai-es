/**
 * What was typed or pasted without its invisible marks (Unicode's format characters, PLAN R97): WhatsApp and phones
 * copy a number or an address with direction marks around it (U+202A…U+202C, U+2066…U+2069, U+200E), which nobody
 * sees in a field and nobody means to keep.
 */
export const visible = (raw: string): string => raw.replaceAll(/\p{Cf}/gu, '');
