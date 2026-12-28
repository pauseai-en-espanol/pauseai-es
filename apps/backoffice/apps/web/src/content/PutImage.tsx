'use client';

import { imageMarkdown } from '@backoffice/domain/images';
import { ImagePlus } from 'lucide-react';
import { type RefObject, useEffect, useRef, useState } from 'react';

import { useAnnounce } from '@/ui/announce';
import { Icon } from '@/ui/Icon';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';
import type { ImageLibrary } from './types';

import { ImagePicker, type Picked } from './ImagePicker';
import { placeBlock } from './place-block';

/**
 * Puts a picture in a text being written, where its cursor is, on lines of its own; the cursor is left after it. None
 * while there's nowhere to keep one.
 */
export const PutImage = ({
  field,
  value,
  onChange,
  library,
  text,
}: {
  field: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  library: ImageLibrary;
  text: ImagesText;
}) => {
  const [isOpen, setOpen] = useState(false);
  const announce = useAnnounce();
  /** Where the cursor goes once the text has the picture. */
  const next = useRef<number>(undefined);
  useEffect(() => {
    if (next.current !== undefined) {
      field.current?.focus();
      field.current?.setSelectionRange(next.current, next.current);
      next.current = undefined;
    }
  });
  if (!library.on) {
    return null;
  }
  const put = ({ image: { id }, alt, caption }: Picked) => {
    const { text: written, cursor } = placeBlock(
      value,
      field.current?.selectionEnd ?? value.length,
      imageMarkdown({ id, alt, caption }),
    );
    next.current = cursor;
    onChange(written);
    setOpen(false);
    announce(text.putDone);
  };
  return (
    <div>
      <button type="button" className={ui.editButton} onClick={() => setOpen(true)}>
        <Icon icon={ImagePlus} />
        {text.put}
      </button>
      {isOpen ? (
        <ImagePicker
          library={library}
          isForText
          text={text}
          onPick={put}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
};
