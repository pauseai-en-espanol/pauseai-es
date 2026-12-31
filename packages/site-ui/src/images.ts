import type { ImageCredit } from '@backoffice/domain/images';
import type { SiteLanguage } from '@backoffice/domain/languages';

import type { BodyNode } from './Body.js';

/** A picture of the site's own, as each app has it (backoffice content spec §3). */
export interface ImageSource {
  /** What is seen in it; empty for one that only decorates. */
  alt: string;
  /** The language that is said in, where the page is in another. */
  language?: SiteLanguage;
  /** Of the widest there is. */
  width: number;
  height: number;
  /** Whose it is, to be read wherever it's seen; null where it isn't said. */
  credit: ImageCredit | null;
  /** Where it is, in one of its widths. */
  src: (width: number) => string;
}

const isBlank = ({ type, value }: BodyNode): boolean =>
  type === 'break' || (type === 'text' && (value ?? '').trim() === '');

/** The pictures of a paragraph that has nothing else, each drawn whole with its caption; none of any other. */
export const picturesOf = ({ type, children = [] }: BodyNode): BodyNode[] => {
  const said = type === 'paragraph' ? children.filter((child) => !isBlank(child)) : [];
  return said.every((child) => child.type === 'image') ? said : [];
};
