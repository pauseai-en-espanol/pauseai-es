import { useEffect, useRef } from 'react';

/** Whether what asks is still on the page: nobody waits for a translation of a page that was left. */
export const useIsThere = (): (() => boolean) => {
  const isThere = useRef(true);
  useEffect(() => {
    isThere.current = true;
    return () => {
      isThere.current = false;
    };
  }, []);
  return () => isThere.current;
};
