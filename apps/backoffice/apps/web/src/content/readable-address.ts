/** An address as people read it, `Convención` rather than `Convenci%C3%B3n`; as it is where that can't be. */
export const readableAddress = (url: string): string => {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
};
