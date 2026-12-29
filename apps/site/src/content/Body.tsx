import type { ShownDoubt } from '@backoffice/domain/doubts';
import type { SiteImage } from '@backoffice/domain/images';

import { SiteBody } from '@pauseai-es/site-ui/Body';

import type { IndexEntry } from '@/backoffice/client';

import { bodyDraw } from './draw';

/** A page's body (content spec §4), as the backoffice's editor shows it too (@pauseai-es/site-ui). */
export const Body = ({
  body,
  part,
  images = [],
  subpages = [],
  doubts = [],
}: {
  body: string;
  /** What it starts with alone, or the rest of it (SiteBody). */
  part?: 'opening' | 'rest';
  /** The pictures it has. */
  images?: readonly SiteImage[];
  /** The published pages right under this one, for the block that shows them. */
  subpages?: readonly IndexEntry[];
  /** The page's published doubts, for the block that looks through them. */
  doubts?: readonly Omit<ShownDoubt, 'page'>[];
}) => (
  <SiteBody
    body={body}
    {...(part && { part })}
    anchors
    draw={bodyDraw({ images, subpages, doubts })}
  />
);
