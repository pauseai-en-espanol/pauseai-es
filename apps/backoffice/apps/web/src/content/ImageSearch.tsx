'use client';

import type { ReactNode } from 'react';

import { useId, useState } from 'react';

import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';
import type { LibraryImage } from './types';

import { searchImages } from './library';

/** The library, looked through by what is seen in each picture. */
export const ImageSearch = ({
  images,
  className,
  text,
  children,
}: {
  images: readonly LibraryImage[];
  className: string;
  text: ImagesText;
  /** Each one's drawing. */
  children: (image: LibraryImage) => ReactNode;
}) => {
  const id = useId();
  const [query, setQuery] = useState('');
  const found = searchImages(images, query);
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {text.search}
      </label>
      <input
        id={id}
        type="search"
        className={ui.input}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={text.searchHint}
        autoComplete="off"
      />
      <p role="status" className={ui.hint}>
        {found.length === 0
          ? text.none
          : found.length === 1
            ? text.one
            : fill(text.count, { count: String(found.length) })}
      </p>
      <ul className={className}>
        {found.map((image) => (
          <li key={image.id}>{children(image)}</li>
        ))}
      </ul>
    </div>
  );
};
