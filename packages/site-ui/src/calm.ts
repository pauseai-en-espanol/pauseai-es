import { useSyncExternalStore } from 'react';

const ASKED = '(prefers-reduced-motion: reduce)';

/** Whether the device asks for less motion; on the server, as if it did: nothing moves before it's known. */
export const useCalm = (): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const asked = window.matchMedia(ASKED);
      asked.addEventListener('change', onChange);
      return () => asked.removeEventListener('change', onChange);
    },
    () => window.matchMedia(ASKED).matches,
    () => true,
  );
