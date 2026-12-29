'use client';

import type { SiteImage } from '@backoffice/domain/images';

import { contentProblems } from '@backoffice/domain/content';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';

import { describedBy } from '@/auth/client';
import { Dialog } from '@/ui/Dialog';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ImagesText } from './images-text';

import { addImage } from './actions';
import { FileButton } from './FileButton';
import { ImageCreditFields, WhoseItIs } from './ImageCredit';
import { ImageDescription } from './ImageDescription';
import * as styles from './images-styles';
import { ImageSearch } from './ImageSearch';
import {
  altOf,
  creditAs,
  creditSaid,
  describedAs,
  isUndescribed,
  thumbnailUrl,
  wrongIn,
} from './library';
import { thumbnailOf } from './thumbnail';
import { type ImageLibrary, parseImage } from './types';

/** A picture chosen, with what is said of it where it goes. */
export interface Picked {
  image: SiteImage;
  alt: string;
  caption: string;
}

/** One of the library's, or one of this computer's, to be uploaded. */
type Chosen = { file: File; image?: never } | { image: SiteImage; file?: never };

/** What is still to say of the picture chosen, before it's put where it goes. */
const Placing = ({
  chosen,
  hasCaption,
  text,
  onPick,
  onAnother,
}: {
  chosen: Chosen;
  hasCaption: boolean;
  text: ImagesText;
  onPick: (picked: Picked) => void;
  onAnother: () => void;
}) => {
  const { file, image } = chosen;
  const id = useId();
  const write = useWrite(text.errors);
  const form = useRef<HTMLFormElement>(null);
  const [described, setDescribed] = useState(() =>
    image ? describedAs(image.alt) : { alt: '', isDecorative: false },
  );
  const [credit, setCredit] = useState(() => creditAs(null, text.creditWords));
  const [caption, setCaption] = useState('');
  const [seen, setSeen] = useState(() => image && thumbnailUrl(image));
  const [hasTried, setTried] = useState(false);
  const isWrong = contentProblems(caption, false).length > 0;

  useEffect(() => {
    form.current?.querySelector('input')?.focus();
  }, []);
  useEffect(() => {
    let isHere = true;
    if (file) {
      void thumbnailOf(file).then((small) => isHere && setSeen(small));
    }
    return () => {
      isHere = false;
    };
  }, [file]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (isUndescribed(described) || isWrong || wrongIn(credit, text.creditWords)) {
      form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
      return;
    }
    const said = { alt: altOf(described), caption: caption.trim() };
    if (image) {
      onPick({ image, ...said });
      return;
    }
    const answer = await write.run(() =>
      addImage(file, said.alt, creditSaid(credit, text.creditWords)),
    );
    const added = answer?.ok ? parseImage(answer.body) : undefined;
    if (added) {
      onPick({ image: added, ...said });
    }
  };

  return (
    <form ref={form} method="post" className={styles.fields} onSubmit={submit} noValidate>
      <div className={styles.chosen}>
        <div className={styles.frame}>
          {seen ? (
            // oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in
            <img src={seen} alt="" />
          ) : (
            file?.name
          )}
        </div>
      </div>
      <ImageDescription
        id={`${id}-alt`}
        value={described}
        onChange={setDescribed}
        isMissing={hasTried && isUndescribed(described)}
        // One the library says something of says it wherever nothing else is said.
        canDecorate={!image?.alt}
        text={text}
      />
      {image ? (
        <WhoseItIs credit={image.credit} isElsewhere text={text} />
      ) : (
        <ImageCreditFields
          id={id}
          value={credit}
          onChange={setCredit}
          hasTried={hasTried}
          text={text}
        />
      )}
      {hasCaption ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-pie`}>
            {text.caption}
          </label>
          <input
            id={`${id}-pie`}
            className={ui.input}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={500}
            autoComplete="off"
            aria-invalid={isWrong}
            aria-describedby={describedBy(`${id}-pie-pista`, isWrong && `${id}-pie-mal`)}
          />
          <span id={`${id}-pie-pista`} className={ui.hint}>
            {text.captionHint}
          </span>
          <FormError id={`${id}-pie-mal`} message={isWrong ? text.captionWrong : undefined} />
        </div>
      ) : null}
      <FormError message={write.error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {file ? (hasCaption ? text.uploadAndPut : text.uploadAndUse) : text.putThis}
        </button>
        <button type="button" className={ui.secondaryButton} onClick={onAnother}>
          {text.another}
        </button>
      </div>
    </form>
  );
};

/**
 * Where a picture is chosen for a page (content spec §3): one of the library's, or a new one, which joins it. For a
 * text, with what is seen in it and its caption there; otherwise the library's own words are what is said of it.
 */
export const ImagePicker = ({
  library,
  isForText,
  text,
  onPick,
  onClose,
}: {
  library: ImageLibrary;
  isForText: boolean;
  text: ImagesText;
  onPick: (picked: Picked) => void;
  onClose: () => void;
}) => {
  const [chosen, setChosen] = useState<Chosen>();
  const hintId = useId();
  return (
    <Dialog
      title={isForText ? text.put : text.choose}
      closeLabel={chosen ? text.cancel : text.close}
      onClose={onClose}
    >
      {chosen ? (
        <Placing
          chosen={chosen}
          hasCaption={isForText}
          text={text}
          onPick={onPick}
          onAnother={() => setChosen(undefined)}
        />
      ) : (
        <>
          <div className={ui.field}>
            <FileButton
              label={text.uploadNew}
              describedBy={hintId}
              onFiles={([file]) => file && setChosen({ file })}
            />
            <span id={hintId} className={ui.hint}>
              {text.uploadHint}
            </span>
          </div>
          {library.images.length === 0 ? null : (
            <>
              <p>{text.orChoose}</p>
              <ImageSearch images={library.images} className={styles.choices} text={text}>
                {(image) => (
                  <button
                    type="button"
                    onClick={() =>
                      isForText ? setChosen({ image }) : onPick({ image, alt: '', caption: '' })
                    }
                  >
                    <span className={styles.frame}>
                      {/* oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in */}
                      <img src={thumbnailUrl(image)} alt="" loading="lazy" />
                    </span>
                    <span className={styles.choiceName}>{image.alt || text.isDecorative}</span>
                  </button>
                )}
              </ImageSearch>
            </>
          )}
        </>
      )}
    </Dialog>
  );
};
