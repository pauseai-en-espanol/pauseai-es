/** What a page asked for is told by, from the press that asks for it (instrumentation-client.ts) to Opening.tsx. */
export const ASKED = 'pagina-pedida';

/** An address without the part of the page it leads to: one with another part of the same page opens nothing. */
export const pageOf = (address: string, here: string): string => {
  const { pathname, searchParams } = new URL(address, here);
  return `${pathname}?${searchParams}`;
};
