/** An address without what somebody looked for (content spec §6), which the site tells nobody. */
export const unsearched = (address: string): string => {
  try {
    const url = new URL(address);
    if (!url.searchParams.has('q')) {
      return address;
    }
    url.searchParams.delete('q');
    return url.href;
  } catch {
    // Not an address: it has nothing of the site's.
    return address;
  }
};
