'use client';

import Link from 'next/link';
import { type FormEvent, useId, useState } from 'react';

import { fill } from '@/fill';
import { formatInstantDay } from '@/onboarding/format';
import { ConfirmAction } from '@/ui/ConfirmAction';
import { useEditDone } from '@/ui/edit-done';
import { EditInPlace } from '@/ui/EditInPlace';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ImagesText } from './images-text';
import type { LibraryImage } from './types';

import { describeImage, removeImage } from './actions';
import { ImageCreditFields, WhoseItIs } from './ImageCredit';
import { ImageDescription } from './ImageDescription';
import * as styles from './images-styles';
import {
  altOf,
  creditAs,
  creditSaid,
  describedAs,
  imageUrl,
  isUndescribed,
  thumbnailUrl,
  wrongIn,
} from './library';

const DescribeForm = ({ image, text }: { image: LibraryImage; text: ImagesText }) => {
  const id = useId();
  const write = useWrite(text.errors);
  const close = useEditDone();
  const [described, setDescribed] = useState(() => describedAs(image.alt));
  const [credit, setCredit] = useState(() => creditAs(image.credit, text.creditWords));
  const [hasTried, setTried] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (isUndescribed(described) || wrongIn(credit, text.creditWords)) {
      return;
    }
    const answer = await write.run(
      () => describeImage(image.id, altOf(described), creditSaid(credit, text.creditWords)),
      {
        done: text.described,
      },
    );
    if (answer?.ok) {
      close?.();
    }
  };
  return (
    <form method="post" className={styles.fields} onSubmit={submit} noValidate>
      <ImageDescription
        id={id}
        value={described}
        onChange={setDescribed}
        isMissing={hasTried && isUndescribed(described)}
        hint={text.describeHint}
        text={text}
      />
      <ImageCreditFields
        id={id}
        value={credit}
        onChange={setCredit}
        hasTried={hasTried}
        text={text}
      />
      <FormError message={write.error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {text.save}
        </button>
        <button type="button" className={ui.secondaryButton} onClick={close}>
          {text.cancel}
        </button>
      </div>
    </form>
  );
};

/** A picture of the library: what is seen in it, to be said better, and where it is; with nowhere, to be deleted. */
export const ImageCard = ({ image, text }: { image: LibraryImage; text: ImagesText }) => {
  const { id, alt, width, height, addedAt, addedBy, byAssistant, pages, onHome } = image;
  const date = formatInstantDay(addedAt);
  const isUsed = onHome || pages.length > 0;
  return (
    <article className={styles.card} aria-label={alt || text.isDecorative}>
      <a
        href={imageUrl(id, width)}
        target="_blank"
        rel="noreferrer"
        aria-label={alt === '' ? text.openDecorative : fill(text.open, { alt })}
      >
        <span className={styles.frame}>
          {/* oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in */}
          <img src={thumbnailUrl(image)} alt="" loading="lazy" />
        </span>
      </a>
      <EditInPlace
        label={text.describe}
        view={
          <p>
            {alt || text.isDecorative}
            <br />
            <WhoseItIs credit={image.credit} text={text} />
          </p>
        }
        below
      >
        <DescribeForm image={image} text={text} />
      </EditInPlace>
      <p className={ui.hint}>
        {fill(text.size, { width: String(width), height: String(height) })}
        <br />
        {addedBy === null
          ? fill(text.added, { date })
          : fill(byAssistant ? text.addedByAssistant : text.addedBy, { date, name: addedBy })}
      </p>
      {isUsed ? (
        <div>
          <p>{text.used}</p>
          <ul className={styles.places}>
            {onHome ? (
              <li>
                <Link href="/contenido/portada" className={ui.link}>
                  {text.home}
                </Link>
              </li>
            ) : null}
            {pages.map((page) => (
              <li key={page.id}>
                <Link href={`/contenido/${page.id}`} className={ui.link}>
                  {page.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className={ui.hint}>{text.keeps}</p>
        </div>
      ) : (
        <>
          <p>{text.unused}</p>
          <ConfirmAction
            label={`${text.remove}: ${alt || text.isDecorative}`}
            short={text.remove}
            text={{
              question: text.removeQuestion,
              confirm: text.removeYes,
              cancel: text.cancel,
              done: text.removed,
              errors: text.errors,
            }}
            run={() => removeImage(id)}
          />
        </>
      )}
    </article>
  );
};
