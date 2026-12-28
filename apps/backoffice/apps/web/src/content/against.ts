import type { Written } from './compare';
import type { RevisionSummary } from './types';

/**
 * What a version of a page is compared with (content spec §4): what the site shows, unless it's that very one or the
 * site shows none; then the version saved before it. Any other saved one can be chosen.
 */
export interface Against {
  /** The page's or the doubt's, to read another of its versions. */
  item: string;
  /** Those to choose from, what the site shows first and then the latest first. */
  versions: { id: string; isShown: boolean; isLatest: boolean; savedAt: string }[];
  /** The one it starts with; none where there's no other. */
  first: string | null;
  /** Whether what is compared has been saved more than once. */
  isOnly: boolean;
  /** Those already read. */
  read: Readonly<Record<string, Written>>;
}

/**
 * The versions to compare with, for the one seen (`seen`), or for what is being written on top of the latest (null),
 * which may be compared with the latest too.
 */
export const againstOf = (
  item: string,
  revisions: readonly RevisionSummary[],
  seen: string | null,
): Omit<Against, 'read'> => {
  const [latest] = revisions;
  const others = revisions.filter(({ id }) => id !== seen);
  const shown = others.find((revision) => revision.shown);
  const at = seen === null ? 0 : revisions.findIndex(({ id }) => id === seen);
  const first = shown ?? revisions[at + 1] ?? others[0];
  return {
    item,
    versions: others
      .map(({ id, shown: isShown, savedAt }) => ({
        id,
        isShown,
        isLatest: id === latest?.id,
        savedAt,
      }))
      .toSorted((a, b) => Number(b.isShown) - Number(a.isShown)),
    first: first?.id ?? null,
    isOnly: revisions.length < 2,
  };
};
