'use client';

import { FeedIcon } from '@pauseai-es/site-ui/Home';
import { cx } from '@styled-system/css';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { FeedsText } from './feeds-text';

import { addFeed, findFeeds } from './actions';
import * as feeds from './feed-styles';
import { type FoundFeed, parseFoundFeeds } from './found-feeds';
import * as styles from './home-styles';

/**
 * A new feed (content spec §3c), Publicación's: an address is pasted, what's there is said, and one or more of it are
 * added: a channel has its videos and its Shorts.
 */
export const AddFeed = ({ text }: { text: FeedsText }) => {
  const [isOpen, setOpen] = useState(false);
  const [found, setFound] = useState<readonly FoundFeed[]>();
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [stopped, setStopped] = useState<string>();
  const write = useWrite(text.errors);
  const address = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLFieldSetElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (isOpen) {
      address.current?.focus();
    } else if (wasOpen.current) {
      opener.current?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);
  useEffect(() => {
    if (found !== undefined) {
      result.current?.focus();
    }
  }, [found]);

  const forget = () => {
    setFound(undefined);
    setStopped(undefined);
    write.clear();
  };
  const close = () => {
    forget();
    setOpen(false);
  };
  /** What a feed that can't be read did wrong, where the API said. */
  const problemOf = (body: Record<string, unknown> | undefined): string | undefined =>
    typeof body?.problem === 'string' ? text.problem[body.problem] : undefined;

  const find = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = formText(event.currentTarget, 'address').trim();
    forget();
    if (typed === '') {
      setStopped(text.problem.address);
      address.current?.focus();
      return;
    }
    const answer = await write.run(() => findFeeds(typed), { refresh: false });
    const all = answer?.ok ? parseFoundFeeds(answer.body) : undefined;
    if (all === undefined) {
      setStopped(problemOf(answer?.body) ?? (answer?.ok ? text.errors.unexpected : undefined));
      address.current?.focus();
      return;
    }
    setFound(all);
    setChosen(all.slice(0, 1).map(({ sourceUrl }) => sourceUrl));
  };

  const add = async () => {
    const those = (found ?? []).filter(({ sourceUrl }) => chosen.includes(sourceUrl));
    if (those.length === 0) {
      setStopped(text.chooseOne);
      return;
    }
    setStopped(undefined);
    for (const { kind, name, url, sourceUrl } of those) {
      const isLast = sourceUrl === those.at(-1)?.sourceUrl;
      // One after another: each is read as it's added.
      // oxlint-disable-next-line no-await-in-loop
      const answer = await write.run(
        () => addFeed({ kind, name, url, sourceUrl }),
        isLast ? { done: text.added } : { refresh: false },
      );
      if (!answer?.ok) {
        setStopped(problemOf(answer?.body));
        return;
      }
    }
    close();
  };

  if (!isOpen) {
    return (
      <div className={feeds.adding}>
        <button ref={opener} type="button" className={ui.button} onClick={() => setOpen(true)}>
          {text.add}
        </button>
        <span className={ui.hint}>{text.addHint}</span>
      </div>
    );
  }
  const error = stopped ?? write.error;
  return (
    <section aria-label={text.add} className={feeds.adder}>
      <form
        method="post"
        className={feeds.finder}
        onSubmit={(event) => void find(event)}
        noValidate
      >
        <div className={ui.field}>
          <label className={ui.label} htmlFor="fuente-direccion">
            {text.address}
          </label>
          <span id="fuente-direccion-pista" className={ui.hint}>
            {text.addressHint}
          </span>
          <input
            ref={address}
            id="fuente-direccion"
            name="address"
            type="url"
            className={ui.input}
            placeholder="https://"
            maxLength={500}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={error !== undefined && found === undefined}
            aria-describedby={describedBy(
              'fuente-direccion-pista',
              error !== undefined && 'fuente-error',
            )}
          />
        </div>
        <div className={ui.rowActions}>
          <button type="submit" className={ui.button} aria-disabled={write.pending}>
            {write.pending && found === undefined ? text.finding : text.find}
          </button>
          <button type="button" className={ui.secondaryButton} onClick={close}>
            {text.cancel}
          </button>
        </div>
      </form>
      {found === undefined ? null : (
        <fieldset ref={result} tabIndex={-1} className={cx(ui.fieldset, feeds.found)}>
          <legend>{text.found}</legend>
          {found.map(({ kind, sourceUrl, latest }, index) => {
            const id = `fuente-${index}`;
            return (
              <div key={sourceUrl} className={cx(ui.checkbox, styles.feedChoice)}>
                <input
                  type="checkbox"
                  id={id}
                  checked={chosen.includes(sourceUrl)}
                  onChange={(event) =>
                    setChosen(
                      event.target.checked
                        ? [...chosen, sourceUrl]
                        : chosen.filter((one) => one !== sourceUrl),
                    )
                  }
                />
                <label htmlFor={id}>
                  <FeedIcon kind={kind} height={20} />
                  <span>
                    <strong>{text.kind[kind]}</strong>
                    <small>{latest.length === 0 ? text.nothing : latest.join(' · ')}</small>
                  </span>
                </label>
              </div>
            );
          })}
          <div>
            <button
              type="button"
              className={ui.button}
              aria-disabled={write.pending}
              onClick={() => void add()}
            >
              {text.addChosen}
            </button>
          </div>
        </fieldset>
      )}
      <FormError id="fuente-error" message={error} />
    </section>
  );
};
