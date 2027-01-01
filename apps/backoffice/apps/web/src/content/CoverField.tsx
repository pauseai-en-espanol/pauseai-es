'use client';

import '@fontsource/roboto-slab/latin-700.css';
import '@fontsource/saira-condensed/latin-700.css';
import '@pauseai-es/site-ui/styles.css';
import { type PageCover, widthsOf } from '@backoffice/domain/images';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { ROOT } from '@pauseai-es/site-ui/look';
import { MOST_COVERS, SOCIAL_CARD } from '@pauseai-es/site-ui/social';
import { SocialCard } from '@pauseai-es/site-ui/SocialCard';
import { cx } from '@styled-system/css';
import { useId, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

import type { ContentText } from './text';
import type { ImageLibrary } from './types';

import * as styles from './cover-styles';
import { WhoseItIs } from './ImageCredit';
import { ImagePicker } from './ImagePicker';
import { coverSource, imageUrl } from './library';

/** Enough for the small copy of the shared card there is here, on a screen of twice the points. */
const SHARED_WIDTH = 960;

/**
 * A page's cover (content spec §3): the picture, the point of it that stays in sight, and how it's seen in the two
 * places it goes, drawn by the site's own components.
 */
export const CoverField = ({
  id,
  cover,
  onChange,
  title,
  kicker,
  under,
  library,
  text,
}: {
  id: string;
  cover: PageCover | null;
  onChange: (cover: PageCover | null) => void;
  /** The page's, as it's being written. */
  title: string;
  /** What the shared card has over the title: its section's name, or the site's. */
  kicker: string;
  /** The covers of the pages it shows, which it's shared with while it has none of its own; null if it shows none. */
  under: readonly PageCover[] | null;
  library: ImageLibrary;
  text: ContentText;
}) => {
  const words = text.cover;
  const opener = useRef<HTMLButtonElement>(null);
  const [isOpen, setOpen] = useState(false);
  const shared = useId();
  const card = useId();
  const { images } = library;
  const drawn = coverSource(images, cover);
  const covers = (cover ? [cover] : (under ?? [])).slice(0, MOST_COVERS).flatMap((one) => {
    const image = coverSource(images, one);
    return image
      ? [
          {
            ...image,
            src: imageUrl(
              one.id,
              widthsOf(image.width).find((width) => width >= SHARED_WIDTH) ?? image.width,
            ),
            credit: image.credit?.text ?? null,
          },
        ]
      : [];
  });

  const slider = (at: 'x' | 'y', label: string) =>
    cover ? (
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-${at}`}>
          {label}
        </label>
        <input
          type="range"
          id={`${id}-${at}`}
          min={0}
          max={100}
          step={5}
          value={cover[at]}
          onChange={(event) => onChange({ ...cover, [at]: Number(event.target.value) })}
        />
      </div>
    ) : null;

  return (
    <div role="group" aria-labelledby={`${id}-nombre`} className={styles.field}>
      <div className={ui.field}>
        <span id={`${id}-nombre`} className={ui.label}>
          {words.label}
        </span>
        <span id={`${id}-pista`} className={ui.hint}>
          {under === null ? words.hint : words.hintSection}
        </span>
        <div className={styles.buttons}>
          <button
            ref={opener}
            type="button"
            className={ui.secondaryButton}
            aria-describedby={describedBy(`${id}-nombre`, `${id}-pista`)}
            onClick={() => setOpen(true)}
          >
            {cover ? text.images.change : text.images.choose}
          </button>
          {cover ? (
            <button
              type="button"
              className={ui.secondaryButton}
              onClick={() => {
                onChange(null);
                opener.current?.focus();
              }}
            >
              {text.images.takeOut}
            </button>
          ) : null}
        </div>
      </div>
      <div className={styles.seen}>
        <figure>
          <figcaption id={shared} className={ui.hint}>
            {words.shared}
          </figcaption>
          {/* As one picture, which is what the networks get. */}
          <div role="img" aria-labelledby={shared} className={styles.shared}>
            <div style={SOCIAL_CARD}>
              <SocialCard kicker={kicker} title={title} covers={covers} />
            </div>
          </div>
        </figure>
        {drawn ? (
          <figure>
            <figcaption id={card} className={ui.hint}>
              {words.card}
            </figcaption>
            <div role="img" aria-labelledby={card} className={cx(ROOT, styles.card)}>
              <SiteCards
                pages={[
                  { path: id, title, description: null, theme: null, position: null, cover: drawn },
                ]}
                other=""
                level={2}
                narrow
                link={(_, className) => <span className={className}>{title}</span>}
              />
            </div>
          </figure>
        ) : null}
      </div>
      {cover ? (
        <div className={styles.point}>
          {slider('y', words.down)}
          {slider('x', words.across)}
        </div>
      ) : null}
      {drawn ? <WhoseItIs credit={drawn.credit} isElsewhere text={text.images} /> : null}
      {isOpen ? (
        <ImagePicker
          library={library}
          isForText={false}
          text={text.images}
          onPick={({ image }) => {
            onChange({ id: image.id, x: 50, y: 50 });
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
};
