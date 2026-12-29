import type { ImageCredit } from '@backoffice/domain/images';
import type { ReactNode } from 'react';

import type { BodyDraw } from './Body.js';

import * as look from './look.js';

/** Whose a picture is, as it's read beside it: a link where there's somewhere to find them. */
export const credited = (
  { text, url }: ImageCredit,
  link: BodyDraw['link'],
  className: string = look.textLink,
): ReactNode => (url === null ? text : link(url, className, text));
