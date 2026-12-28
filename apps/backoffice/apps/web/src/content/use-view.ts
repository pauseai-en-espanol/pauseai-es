import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { type Change, contentChanges, type Written } from './compare';

/** How a page is looked at: as it's written, as the site shows it, or by what it would change there. */
export type View = 'cambios' | 'previa' | 'texto';

/** The view in the address (`?vista=cambios`), for a link to lead to it; changing it asks the server for nothing. */
export const useView = (views: readonly View[]) => {
  const asked = useSearchParams().get('vista');
  const view = views.find((one) => one === asked) ?? views[0] ?? 'previa';
  const setView = (next: View) => {
    const url = new URL(window.location.href);
    url.searchParams.set('vista', next);
    window.history.replaceState(null, '', url);
  };
  return [view, setView] as const;
};

/** What would change on the site with this in the place of what it shows; none where it shows nothing. */
export const useChanges = (shown: Written | null, written: Written): Change[] | undefined =>
  useMemo(() => (shown === null ? undefined : contentChanges(shown, written)), [shown, written]);
