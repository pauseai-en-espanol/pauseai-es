import type { SiteImage } from '@backoffice/domain/images';
import type { BodyDraw } from '@pauseai-es/site-ui/Body';

import { isOwn } from '@pauseai-es/site-ui/links';

import { fill } from '@/fill';

import type { ContentText } from './text';

import { imageSource } from './library';
import * as styles from './styles';

/**
 * How a text of the site's is drawn away from the site: a link to one of its pages leads nowhere from here, so it only
 * says where it would, and what the site gets from elsewhere is said in words and never loaded. Its pictures are the
 * library's, `images`. `isInert`, no link leads anywhere.
 */
export const bodyDraw = (
  text: ContentText['blocks'],
  images: readonly SiteImage[],
  isInert = false,
): BodyDraw => ({
  link: (href, className, children) =>
    isInert || isOwn(href) ? (
      <span className={className} title={href}>
        {children}
      </span>
    ) : (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  joinForm: () => <p className={styles.placeholder}>{text.joinForm}</p>,
  video: (href, className) =>
    isInert ? (
      <span className={className}>{text.video}</span>
    ) : (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {text.video}
      </a>
    ),
  quoteSource: (source) => fill(text.quoteSource, { source }),
  image: (id) => imageSource(images, id),
  noImage: () => <span className={styles.placeholder}>{text.image}</span>,
  // Refused on saving; shown as the text it is meanwhile, never as HTML.
  html: (source) => <code>{source}</code>,
  subpages: () => null,
  doubts: () => null,
});
