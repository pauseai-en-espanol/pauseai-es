'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useRef, useState } from 'react';

import { fill } from '@/fill';
import { useAnnounce } from '@/ui/announce';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { messageFor } from '@/write';

import type { ImagesText } from './images-text';

import { addImage } from './actions';
import { FileButton } from './FileButton';
import { ImageCreditFields } from './ImageCredit';
import { ImageDescription } from './ImageDescription';
import * as styles from './images-styles';
import { altOf, creditAs, creditSaid, type Described, isUndescribed, wrongIn } from './library';
import { thumbnailOf } from './thumbnail';

interface Pending extends Described {
  key: number;
  file: File;
  seen?: string | undefined;
  error?: string | undefined;
}

/** After these the others would be refused too: no connection, no session, too many, nowhere to keep them. */
const STOPS: ReadonlySet<number> = new Set([0, 401, 403, 429, 503]);

/** Adds pictures to the library, several at once, each with what is seen in it said first. */
export const ImageUploader = ({ text }: { text: ImagesText }) => {
  const router = useRouter();
  const announce = useAnnounce();
  const id = useId();
  const count = useRef(0);
  const [pending, setPending] = useState<Pending[]>([]);
  /** Whose they are: they mostly come from one person, and one of someone else's is changed once it's there. */
  const [credit, setCredit] = useState(() => creditAs(null, text.creditWords));
  const [hasTried, setTried] = useState(false);
  /** The one being uploaded. */
  const [sending, setSending] = useState<string>();
  const inputOf = ({ key }: Pending) => `${id}-${key}`;

  const change = (key: number, now: Partial<Pending>) =>
    setPending((was) => was.map((one) => (one.key === key ? { ...one, ...now } : one)));

  const choose = (files: File[]) => {
    const chosen = files.map((file) => ({
      key: (count.current += 1),
      file,
      alt: '',
      isDecorative: false,
    }));
    setTried(false);
    setPending((was) => [...was, ...chosen]);
    for (const { key, file } of chosen) {
      void thumbnailOf(file).then((seen) => change(key, { seen }));
    }
  };

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending !== undefined) {
      return;
    }
    const missing = pending.find(isUndescribed);
    setTried(true);
    const wrong = wrongIn(credit, text.creditWords);
    if (wrong || missing) {
      const at = wrong
        ? `${id}-${wrong === 'credit' ? 'quien' : 'donde'}`
        : missing && inputOf(missing);
      document.querySelector<HTMLElement>(`#${CSS.escape(at ?? '')}`)?.focus();
      return;
    }
    let added = 0;
    for (const one of pending) {
      setSending(one.file.name);
      // One after another: each may be as big as the server takes at once.
      // oxlint-disable-next-line no-await-in-loop
      const answer = await addImage(one.file, altOf(one), creditSaid(credit, text.creditWords));
      if (answer.ok) {
        added += 1;
        setPending((was) => was.filter(({ key }) => key !== one.key));
        continue;
      }
      change(one.key, { error: messageFor(answer, text.errors) });
      if (STOPS.has(answer.status)) {
        break;
      }
    }
    setSending(undefined);
    if (added === pending.length) {
      setCredit(creditAs(null, text.creditWords));
    }
    if (added > 0) {
      announce(added === 1 ? text.uploaded : fill(text.uploadedCount, { count: String(added) }));
      router.refresh();
    }
  };

  return (
    <section aria-label={text.upload}>
      <div className={ui.field}>
        <FileButton label={text.upload} isMultiple describedBy={`${id}-pista`} onFiles={choose} />
        <span id={`${id}-pista`} className={ui.hint}>
          {text.uploadHint}
        </span>
      </div>
      {pending.length === 0 ? null : (
        <form method="post" className={ui.form} onSubmit={upload} noValidate>
          <h2 className={ui.h2}>{text.toUpload}</h2>
          <ImageCreditFields
            id={id}
            value={credit}
            onChange={setCredit}
            hasTried={hasTried}
            isMany={pending.length > 1}
            text={text}
          />
          <ul className={styles.pending}>
            {pending.map((one) => (
              <li key={one.key} className={styles.pendingItem}>
                <div className={styles.frame}>
                  {one.seen ? (
                    // oxlint-disable-next-line next/no-img-element -- drawn here, from the file
                    <img src={one.seen} alt="" />
                  ) : (
                    one.file.name
                  )}
                </div>
                <div className={styles.fields}>
                  <ImageDescription
                    id={inputOf(one)}
                    value={one}
                    onChange={({ alt, isDecorative }) => change(one.key, { alt, isDecorative })}
                    isMissing={hasTried && isUndescribed(one)}
                    text={text}
                  />
                  <FormError message={one.error} />
                  <div>
                    <button
                      type="button"
                      className={ui.secondaryButton}
                      aria-label={fill(text.leaveNamed, { name: one.file.name })}
                      aria-disabled={sending !== undefined}
                      onClick={() =>
                        sending === undefined &&
                        setPending((was) => was.filter(({ key }) => key !== one.key))
                      }
                    >
                      {text.leave}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p role="status">
            {sending === undefined ? null : fill(text.sending, { name: sending })}
          </p>
          <div>
            <button type="submit" className={ui.button} aria-disabled={sending !== undefined}>
              {pending.length === 1
                ? text.send
                : fill(text.sendCount, { count: String(pending.length) })}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
