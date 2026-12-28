/** What stops a feed from being read, by the name Fuentes puts in words. */
export type FeedProblemKind =
  'address' | 'unreachable' | 'notThere' | 'tooBig' | 'notAFeed' | 'empty';

export class FeedProblem extends Error {
  constructor(
    readonly kind: FeedProblemKind,
    detail = '',
  ) {
    super(`A feed can't be read: ${kind}${detail === '' ? '' : `, ${detail}`}`);
  }
}
