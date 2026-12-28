import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import type { Against } from './against';

import { readRevision } from './actions';
import { contentChanges, type Written } from './compare';

/** How a page is looked at: as it's written, as the site shows it, or by what changes from another version. */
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

/** Which version is compared with, read from the API when it's chosen; and what changes from it. */
export const useAgainst = (against: Against | null, written: Written) => {
  const [chosen, setChosen] = useState<string>();
  const [read, setRead] = useState<Against['read']>({});
  const [reading, setReading] = useState<string>();
  // One chosen may be gone from the choice: the version seen is another now.
  const id =
    against?.versions.find((version) => version.id === chosen)?.id ?? against?.first ?? null;
  const before = id === null ? undefined : (against?.read[id] ?? read[id]);
  const changes = useMemo(
    () => (before === undefined ? undefined : contentChanges(before, written)),
    [before, written],
  );
  const choose = async (next: string) => {
    setChosen(next);
    if (against === null || against.read[next] || read[next]) {
      return;
    }
    setReading(next);
    const answer = await readRevision(against.item, next);
    // Another may have been chosen meanwhile.
    setReading((now) => (now === next ? undefined : now));
    if (answer !== undefined) {
      setRead((known) => ({ ...known, [next]: answer }));
    }
  };
  return { id, before, changes, choose, isReading: id !== null && reading === id };
};
export type Compared = ReturnType<typeof useAgainst>;
