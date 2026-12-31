import type { CSSProperties } from 'react';

import { widthsOf } from '@backoffice/domain/images';

import type { ImageSource } from './images.js';

/** What a browser that knows nothing of widths gets: enough for a page's text. */
const USUAL = 960;

/**
 * A picture of the site's own, in the width each screen needs. It has its place before it loads, so nothing under it
 * moves.
 */
export const Picture = ({
  image,
  alt,
  sizes,
  mostRem,
  isFirst = false,
  className,
  style,
}: {
  image: ImageSource;
  /** What is seen in it here; as the library says it, if nothing is said. */
  alt?: string;
  /** How wide it is on each screen, as `<img sizes>` has it. */
  sizes: string;
  /** The tallest it may be, in rem: a tall one is then narrower. */
  mostRem?: number;
  /** In sight as the page opens: asked for at once, before the rest. */
  isFirst?: boolean;
  className?: string;
  style?: CSSProperties;
}) => {
  const widths = widthsOf(image.width);
  const widest = mostRem === undefined ? undefined : (mostRem * image.width) / image.height;
  return (
    <img
      src={image.src(widths.findLast((width) => width <= USUAL) ?? image.width)}
      srcSet={widths.map((width) => `${image.src(width)} ${width}w`).join(', ')}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt}
      // What the library says of it may be in another language than the page.
      {...(alt === undefined && image.language && { lang: image.language })}
      {...(isFirst ? { fetchPriority: 'high' } : { loading: 'lazy' })}
      decoding="async"
      className={className}
      style={
        widest === undefined ? style : { ...style, maxWidth: `min(100%, ${widest.toFixed(2)}rem)` }
      }
    />
  );
};
