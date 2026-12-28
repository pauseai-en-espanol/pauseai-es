'use client';

import type { ImagesText } from './images-text';
import type { LibraryImage } from './types';

import { ImageCard } from './ImageCard';
import * as styles from './images-styles';
import { ImageSearch } from './ImageSearch';

/** Every picture of the library, to be looked through. */
export const ImageLibraryList = ({
  images,
  text,
}: {
  images: readonly LibraryImage[];
  text: ImagesText;
}) => (
  <div className={styles.library}>
    <ImageSearch images={images} className={styles.grid} text={text}>
      {(image) => <ImageCard image={image} text={text} />}
    </ImageSearch>
  </div>
);
