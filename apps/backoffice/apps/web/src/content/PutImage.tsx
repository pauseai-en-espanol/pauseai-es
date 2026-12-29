'use client';

import { imageMarkdown } from '@backoffice/domain/images';
import { ImagePlus } from 'lucide-react';
import { useState } from 'react';

import { useAnnounce } from '@/ui/announce';
import { Icon } from '@/ui/Icon';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';
import type { ImageLibrary } from './types';

import { blockAt, type Selected } from './format';
import { ImagePicker, type Picked } from './ImagePicker';

/**
 * Puts a picture in a text being written, where its cursor is, on lines of its own; the cursor is left after it. None
 * while there's nowhere to keep one.
 */
export const PutImage = ({
  selectedNow,
  onPut,
  library,
  text,
}: {
  selectedNow: () => Selected;
  onPut: (to: Selected) => void;
  library: ImageLibrary;
  text: ImagesText;
}) => {
  const [isOpen, setOpen] = useState(false);
  const announce = useAnnounce();
  if (!library.on) {
    return null;
  }
  const put = ({ image: { id }, alt, caption }: Picked) => {
    const selected = selectedNow();
    setOpen(false);
    onPut(blockAt({ ...selected, start: selected.end }, imageMarkdown({ id, alt, caption })));
    announce(text.putDone);
  };
  return (
    <>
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
    </>
  );
};
