import type { SiteImage } from '@backoffice/domain/images';

import { SiteBody } from '@pauseai-es/site-ui/Body';

import type { PublishedDoubt } from '@/backoffice/client';

import type { Read } from './in-language';
import type { Reading } from './reading';
import type { ReadPage } from './section';

import { bodyDraw } from './draw';

/** A page's body (content spec §4), as the backoffice's editor shows it too (@pauseai-es/site-ui). */
export const Body = ({
  body,
  part,
  ...rest
}: {
  body: string;
  /** How the site is being read; in Spanish if nothing is said. */
  reading?: Reading;
  /** What it starts with alone, or the rest of it (SiteBody). */
  part?: 'opening' | 'rest';
  /** The pictures it has. */
  images?: readonly SiteImage[];
  /** The published pages right under this one, for the block that shows them. */
  subpages?: readonly ReadPage[];
  /** The page's published doubts, for the block that looks through them. */
  doubts?: readonly Read<PublishedDoubt>[];
}) => <SiteBody body={body} {...(part && { part })} anchors draw={bodyDraw(rest)} />;
