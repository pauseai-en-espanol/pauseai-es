import { useState, useSyncExternalStore } from 'react';

/**
 * The version Publicación may publish, of the editor of a thing there's one of: the latest, `revisionId`, if the site
 * doesn't show it yet. Nothing from a save until the page has been read again: what it had was the version before.
 */
export const useToPublish = (revisionId: string | undefined) => {
  const [replaced, setReplaced] = useState<string>();
  return {
    toPublish: revisionId === replaced ? undefined : revisionId,
    /** There's a later one now. */
    onSaved: () => setReplaced(revisionId),
  };
};

/** A page's version that has a later one, which its screen hasn't read yet: its editor and its buttons are apart. */
let replaced: string | undefined;
const waiting = new Set<() => void>();
const subscribe = (onChange: () => void) => {
  waiting.add(onChange);
  return () => void waiting.delete(onChange);
};

export const sayReplaced = (revisionId: string) => {
  replaced = revisionId;
  waiting.forEach((onChange) => onChange());
};
/** Whether this version, said to be the latest, isn't any more. */
export const useIsReplaced = (revisionId: string | null) =>
  useSyncExternalStore(
    subscribe,
    () => revisionId !== null && revisionId === replaced,
    () => false,
  );
