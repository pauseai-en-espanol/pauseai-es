'use client';

import { FEED_LIMITS, isCalendar } from '@backoffice/domain/feeds';
import { FeedIcon } from '@pauseai-es/site-ui/Home';
import { type FormEvent, useState } from 'react';

import { formText } from '@/auth/client';
import { fill } from '@/fill';
import { formatInstant, formatInstantDay } from '@/onboarding/format';
import { useAnnounce } from '@/ui/announce';
import { ConfirmAction } from '@/ui/ConfirmAction';
import { FormError } from '@/ui/FormError';
import { Status } from '@/ui/Status';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { FeedsText } from './feeds-text';
import type { Feed } from './types';

import { hideFeedItem, readFeed, removeFeed, renameFeed } from './actions';
import { amountOf, readingOf } from './feed-state';
import * as styles from './feed-styles';

/**
 * A feed (content spec §3c): how reading it goes, how much it has and where the home page shows it; opened, what it
 * brought and, for Publicación, its name, keeping a thing off the site, reading it now and taking it off.
 */
export const FeedCard = ({
  feed,
  uses,
  canChange,
  now,
  text,
}: {
  feed: Feed;
  /** What the blocks that show it are called. */
  uses: readonly string[];
  /** Publicación. */
  canChange: boolean;
  now: string;
  text: FeedsText;
}) => {
  const { id, kind, name, url, items, problem } = feed;
  const [isOpen, setOpen] = useState(false);
  const [failed, setFailed] = useState<string>();
  const write = useWrite(text.errors);
  const announce = useAnnounce();
  const reading = readingOf(feed, text);
  const hidden = items.filter((item) => item.hidden).length;
  const blocks = uses.map((one) => `«${one}»`).join(', ');
  const base = `fuente-${id}`;
  const isOver = ({ at, endsAt }: Feed['items'][number]) =>
    isCalendar(kind) && new Date(endsAt ?? at).getTime() < new Date(now).getTime();

  const rename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = formText(event.currentTarget, 'name').trim();
    if (typed !== '' && typed !== name) {
      void write.run(() => renameFeed(id, typed), { done: text.renamed });
    }
  };
  const read = async () => {
    setFailed(undefined);
    const answer = await write.run(() => readFeed(id));
    const problemNow = answer?.ok ? answer.body.problem : undefined;
    if (typeof problemNow === 'string') {
      setFailed(text.problem[problemNow] ?? text.errors.unexpected);
    } else if (answer?.ok) {
      announce(text.read);
    }
  };

  return (
    <section aria-labelledby={base} className={styles.feed}>
      <div className={styles.head}>
        <span className={styles.icon}>
          <FeedIcon kind={kind} height={24} />
        </span>
        <div className={styles.names}>
          <h2 id={base}>{name}</h2>
          <p className={ui.hint}>
            {text.kind[kind]} ·{' '}
            <a href={url} className={ui.link} target="_blank" rel="noreferrer">
              {url.replace(/^https:\/\/(?:www\.)?/u, '')}
            </a>
          </p>
        </div>
        <button
          type="button"
          className={ui.secondaryButton}
          aria-expanded={isOpen}
          aria-controls={`${base}-mas`}
          aria-label={fill(isOpen ? text.closeNamed : canChange ? text.openNamed : text.lookNamed, {
            name,
          })}
          onClick={() => setOpen(!isOpen)}
        >
          {isOpen ? text.close : canChange ? text.open : text.look}
        </button>
      </div>
      <ul className={styles.facts}>
        <li>
          <Status kind={reading.isFine ? 'positive' : 'attention'} label={reading.words} />
        </li>
        <li>{amountOf(feed, now, text)}</li>
        {hidden === 0 ? null : (
          <li>
            {hidden === 1 ? text.hiddenOne : fill(text.hiddenCount, { count: String(hidden) })}
          </li>
        )}
        <li>{uses.length === 0 ? text.unused : fill(text.used, { blocks })}</li>
      </ul>
      {reading.isFine ? null : (
        <p>
          {problem === null ? null : `${text.problem[problem] ?? ''} `}
          {items.length === 0 ? null : text.keeps}
        </p>
      )}
      <div id={`${base}-mas`} hidden={!isOpen}>
        {isOpen ? (
          <div className={styles.more}>
            {canChange ? (
              <form method="post" className={styles.rename} onSubmit={rename}>
                <div className={ui.field}>
                  <label className={ui.label} htmlFor={`${base}-nombre`}>
                    {text.nameLabel}
                  </label>
                  <input
                    id={`${base}-nombre`}
                    name="name"
                    className={ui.input}
                    defaultValue={name}
                    required
                    maxLength={FEED_LIMITS.name}
                    autoComplete="off"
                    aria-describedby={`${base}-nombre-pista`}
                  />
                  <span id={`${base}-nombre-pista`} className={ui.hint}>
                    {text.nameHint}
                  </span>
                </div>
                <button type="submit" className={ui.secondaryButton} aria-disabled={write.pending}>
                  {text.rename}
                </button>
              </form>
            ) : null}
            <h3 className={ui.srOnly}>{text.items}</h3>
            <ul className={styles.items}>
              {items.map((item) => (
                <li key={item.id} data-hidden={item.hidden || undefined}>
                  <span className={styles.picture}>
                    {item.image === null ? (
                      <FeedIcon kind={kind} height={22} />
                    ) : (
                      // oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in
                      <img
                        src={`/api/feeds/items/${encodeURIComponent(item.id)}/picture/${item.image}`}
                        alt=""
                        loading="lazy"
                      />
                    )}
                  </span>
                  <span className={styles.itemText}>
                    <a href={item.url} className={ui.link} target="_blank" rel="noreferrer">
                      {item.title}
                    </a>
                    <span className={ui.hint}>
                      {isCalendar(kind) ? formatInstant(item.at) : formatInstantDay(item.at)}
                      {item.hidden
                        ? ` · ${text.isHidden}`
                        : isOver(item)
                          ? ` · ${text.isOver}`
                          : ''}
                    </span>
                  </span>
                  {canChange ? (
                    <button
                      type="button"
                      className={ui.secondaryButton}
                      aria-label={fill(item.hidden ? text.showNamed : text.hideNamed, {
                        title: item.title,
                      })}
                      aria-disabled={write.pending}
                      onClick={() =>
                        void write.run(() => hideFeedItem(item.id, !item.hidden), {
                          done: item.hidden ? text.showed : text.hid,
                        })
                      }
                    >
                      {item.hidden ? text.show : text.hide}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
            {canChange ? (
              <div className={ui.rowActions}>
                <button
                  type="button"
                  className={ui.secondaryButton}
                  aria-disabled={write.pending}
                  onClick={() => void read()}
                >
                  {text.readNow}
                </button>
                <ConfirmAction
                  label={text.remove}
                  text={{
                    question:
                      uses.length === 0 ? text.removeUnused : fill(text.removeUsed, { blocks }),
                    confirm: text.removeYes,
                    cancel: text.removeNo,
                    done: text.removed,
                    errors: text.errors,
                  }}
                  run={() => removeFeed(id)}
                />
              </div>
            ) : null}
            <FormError message={failed ?? write.error} />
          </div>
        ) : null}
      </div>
    </section>
  );
};
