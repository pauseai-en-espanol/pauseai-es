import type { ShownDoubt } from '@backoffice/domain/doubts';

import { SiteBody } from '@pauseai-es/site-ui/Body';

import type { IndexEntry } from '@/backoffice/client';

import { bodyDraw } from './draw';

/** A page's body (content spec §4), as the backoffice's editor shows it too (@pauseai-es/site-ui). */
export const Body = ({
  body,
  subpages = [],
  doubts = [],
}: {
  body: string;
  /** The published pages right under this one, for the block that shows them. */
  subpages?: readonly IndexEntry[];
  /** The published doubts, for the block that looks through them. */
  doubts?: readonly ShownDoubt[];
}) => <SiteBody body={body} draw={bodyDraw(subpages, doubts)} />;
