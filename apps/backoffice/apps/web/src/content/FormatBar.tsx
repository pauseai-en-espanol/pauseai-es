'use client';

import { sectionBlock } from '@backoffice/domain/content';
import {
  Bold,
  Heading1,
  Heading2,
  LayoutList,
  Link as LinkIcon,
  type LucideIcon,
  PanelTop,
  Quote,
  SquarePlay,
} from 'lucide-react';
import { type RefObject, useEffect, useState } from 'react';

import { fill } from '@/fill';
import { isShortcut, shortcutAria, useApple } from '@/shell/shortcut';
import { useAnnounce } from '@/ui/announce';
import { Icon } from '@/ui/Icon';
import * as ui from '@/ui/styles';

import type { LinkPlaces } from './link-places';
import type { ContentText } from './text';
import type { ImageLibrary } from './types';

import {
  blockAt,
  boldAt,
  boxMarkdown,
  headingAt,
  linkAt,
  quoteMarkdown,
  type Selected,
  videoMarkdown,
} from './format';
import { BlockDialog, LinkDialog, VideoDialog } from './FormatDialogs';
import { PutImage } from './PutImage';
import * as styles from './styles';
import { usePutText } from './use-put-text';

type Asked = 'link' | 'quote' | 'box' | 'video';

/** What a section starts as; how it's seen is chosen in the preview. */
const PAGES = { view: 'cards', order: '' } as const;

/**
 * The buttons over a text in Markdown (content spec §4), each on what is selected in it, or where its cursor is: what is
 * most used, for whoever doesn't know how it's written. Where a text takes no blocks, only what goes among words.
 */
export const FormatBar = ({
  of,
  field,
  value,
  onChange,
  places,
  library,
  text,
}: {
  /** The text's own name. */
  of: string;
  field: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  places: LinkPlaces;
  /** The pictures to put in it, where it takes blocks. */
  library: ImageLibrary | undefined;
  text: Pick<ContentText, 'format' | 'images'>;
}) => {
  const words = text.format;
  const announce = useAnnounce();
  const putText = usePutText(field, onChange);
  /** What is being asked about, and what was selected as it was. */
  const [asked, setAsked] = useState<{ about: Asked; selected: Selected }>();

  const selectedNow = (): Selected => {
    const { selectionStart: start = value.length, selectionEnd: end = value.length } =
      field.current ?? {};
    return { text: value, start, end };
  };
  const ask = (about: Asked) => setAsked({ about, selected: selectedNow() });
  const close = () => setAsked(undefined);
  const put = (to: Selected) => {
    close();
    putText(to);
    announce(words.done);
  };
  const bold = () => putText(boldAt(selectedNow()));

  // For whoever has it in their hands from any other editor. A link's usual one, K, is the search's everywhere here.
  const apple = useApple();
  useEffect(() => {
    const shown = field.current;
    const onPress = (event: KeyboardEvent) => {
      if (isShortcut(event, 'b', apple)) {
        event.preventDefault();
        bold();
      }
    };
    shown?.addEventListener('keydown', onPress);
    return () => shown?.removeEventListener('keydown', onPress);
  });

  const button = (label: string, icon: LucideIcon, act: () => void, shortcut?: 'b') => (
    <button
      type="button"
      className={ui.editButton}
      onClick={act}
      aria-keyshortcuts={shortcut && shortcutAria(shortcut, apple)}
    >
      <Icon icon={icon} />
      {label}
    </button>
  );
  const selected = asked ? asked.selected.text.slice(asked.selected.start, asked.selected.end) : '';

  return (
    <div role="group" aria-label={fill(words.label, { text: of })} className={styles.formatBar}>
      {button(words.bold, Bold, bold, 'b')}
      {button(words.link, LinkIcon, () => ask('link'))}
      {library ? (
        <>
          {button(words.heading, Heading1, () => putText(headingAt(selectedNow(), 1)))}
          {button(words.subheading, Heading2, () => putText(headingAt(selectedNow(), 2)))}
          {button(words.quote.name, Quote, () => ask('quote'))}
          {button(words.box.name, PanelTop, () => ask('box'))}
          {button(words.video, SquarePlay, () => ask('video'))}
          {button(words.pages, LayoutList, () =>
            putText(blockAt({ ...selectedNow(), start: selectedNow().end }, sectionBlock(PAGES))),
          )}
          <PutImage
            selectedNow={selectedNow}
            onPut={putText}
            library={library}
            text={text.images}
          />
        </>
      ) : null}
      {asked?.about === 'link' ? (
        <LinkDialog
          selected={selected}
          places={places}
          text={words}
          onPut={(link) => put(linkAt(asked.selected, link))}
          onClose={close}
        />
      ) : null}
      {asked?.about === 'quote' || asked?.about === 'box' ? (
        <BlockDialog
          kind={asked.about}
          selected={selected}
          text={words}
          onPut={({ head, body }) =>
            put(
              blockAt(
                asked.selected,
                asked.about === 'box' ? boxMarkdown(head, body) : quoteMarkdown(head, body),
              ),
            )
          }
          onClose={close}
        />
      ) : null}
      {asked?.about === 'video' ? (
        <VideoDialog
          text={words}
          onPut={(id) =>
            // After what is selected, not instead of it: it isn't what the video says.
            put(blockAt({ ...asked.selected, start: asked.selected.end }, videoMarkdown(id)))
          }
          onClose={close}
        />
      ) : null}
    </div>
  );
};
