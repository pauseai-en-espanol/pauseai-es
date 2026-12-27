import { useState, useSyncExternalStore } from 'react';

const SMALL = '(max-width: 40rem)';
const watchSmall = (changed: () => void) => {
  const query = matchMedia(SMALL);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};
/** Whether the window is a phone's. */
const useIsSmall = (): boolean =>
  useSyncExternalStore(
    watchSmall,
    () => matchMedia(SMALL).matches,
    () => false,
  );

/** Which of the site's two forms is shown, a computer's or a phone's: from a phone, a phone's until told otherwise. */
export const useSiteSize = () => {
  const isSmall = useIsSmall();
  const [chosen, setChosen] = useState<boolean>();
  return { narrow: chosen ?? isSmall, isSmall, setNarrow: setChosen };
};
