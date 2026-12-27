import type { SiteNavigation } from '@backoffice/domain/navigation';

import { drawingOf } from '@pauseai-es/site-ui/icons';

import type { Drawings } from './SiteFrame';

/** The drawings of a menu's icons and of any others: on the server, which has the whole catalogue at hand. */
export const drawingsOf = ({ icons }: SiteNavigation, ...others: string[]): Drawings =>
  Object.fromEntries(
    [...icons.map(({ icon }) => icon), ...others].map((icon) => [icon, drawingOf(icon)]),
  );
