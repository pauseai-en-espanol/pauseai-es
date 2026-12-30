import { useEffect, useState } from 'react';

/** What the server is still finding out as the page opens, once it has; until then, null, or what it said before. */
export const useLater = <T>(promise: Promise<T | null>): T | null => {
  const [found, setFound] = useState<T | null>(null);
  useEffect(() => {
    let isLatest = true;
    promise.then(
      (value) => isLatest && setFound(value),
      // The page goes without it.
      () => undefined,
    );
    return () => {
      isLatest = false;
    };
  }, [promise]);
  return found;
};
