import { useState } from 'react';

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
