/** What stops a feed from being read, by the name Fuentes puts in words. */
export type FeedProblemKind =
  'address' | 'unreachable' | 'notThere' | 'tooBig' | 'notAFeed' | 'empty';

export class FeedProblem extends Error {
  constructor(
    readonly kind: FeedProblemKind,
    /** What is known of it, for the log: a code, or what it answered. */
    readonly detail = '',
  ) {
    super(`A feed can't be read: ${kind}${detail === '' ? '' : `, ${detail}`}`);
  }
}
