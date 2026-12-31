'use client';

import type { TranslationLanguage } from '@backoffice/domain/languages';

import { TEXT_PLACES } from '@backoffice/domain/short-texts';
import { useState } from 'react';

import { fill } from '@/fill';
import { useAnnounce } from '@/ui/announce';
import { FormError } from '@/ui/FormError';
import { Status } from '@/ui/Status';
import * as ui from '@/ui/styles';
import { useUnsaved } from '@/ui/use-unsaved';
import { useWrite } from '@/ui/useWrite';

import type { shortTextsText } from './translation-text';

import { saveShortTexts } from './actions';
import { thumbnailUrl } from './library';
import {
  type Edits,
  stillEdited,
  type TextGroup,
  type TextRow,
  textsToSend,
  valueOf,
  withEdit,
  withTranslations,
} from './short-texts';
import * as styles from './short-texts-styles';
import { askForTexts, translatedTexts } from './translating';
import { useIsThere } from './use-is-there';

type Words = ReturnType<typeof shortTextsText>;
/** Longer than this, it's written in more than a line: as many as it has in Spanish, and one more. */
const A_LINE = 60;
const LETTERS = 40;
const linesFor = (text: string): number =>
  1 + text.split('\n').reduce((lines, one) => lines + Math.ceil(one.length / LETTERS), 0);

/** A text in Spanish and, beside it, the field of its translation, which it names. */
const Row = ({
  id,
  row,
  image,
  onSite,
  value,
  language,
  onChange,
  text,
}: {
  id: string;
  row: TextRow;
  image: TextGroup['image'];
  onSite: boolean;
  value: string;
  language: TranslationLanguage;
  onChange: (text: string) => void;
  text: Words;
}) => {
  const { spanish, shown, earlier } = row;
  const field = {
    id,
    lang: language,
    value,
    maxLength: 10_000,
    'aria-describedby': `${id}-estado`,
  };
  return (
    <li className={styles.row}>
      <label htmlFor={id} className={styles.spanish}>
        {image ? (
          // oxlint-disable-next-line next/no-img-element -- small, and only for who is signed in
          <img src={thumbnailUrl(image)} alt="" loading="lazy" className={styles.picture} />
        ) : null}
        {spanish}
      </label>
      <div className={styles.translation}>
        <div className={styles.written}>
          {spanish.length > A_LINE || spanish.includes('\n') ? (
            <textarea
              {...field}
              rows={linesFor(spanish)}
              className={`${ui.input} ${styles.area}`}
              onChange={({ target }) => onChange(target.value)}
            />
          ) : (
            <input
              {...field}
              className={ui.input}
              autoComplete="off"
              onChange={({ target }) => onChange(target.value)}
            />
          )}
          <span id={`${id}-estado`}>
            {value.trim() === '' ? (
              <Status kind="attention" label={text.missing} />
            ) : value.trim() === shown ? (
              <Status kind="positive" label={text.published} />
            ) : (
              <Status kind="info" label={text.unpublished} />
            )}
          </span>
          {value === '' ? (
            <button
              type="button"
              className={ui.textButton}
              aria-label={fill(text.sameLabel, { text: spanish })}
              onClick={() => onChange(spanish)}
            >
              {text.same}
            </button>
          ) : null}
        </div>
        {onSite ? null : <p className={ui.hint}>{text.notOnSite}</p>}
        {earlier && value === '' ? (
          <p className={ui.hint}>
            {fill(text.earlier, earlier)}{' '}
            <button type="button" className={ui.textButton} onClick={() => onChange(earlier.text)}>
              {text.useEarlier}
            </button>
          </p>
        ) : null}
      </div>
    </li>
  );
};

/** «Traducir con IA lo que falta» (ADR-0009): fills the empty ones, for whoever translates to read, correct and save. */
const TranslateMissing = ({
  language,
  missing,
  onTranslated,
  text,
}: {
  language: TranslationLanguage;
  missing: readonly string[];
  onTranslated: (translations: ReadonlyMap<string, string>) => void;
  text: Words['translating'];
}) => {
  const write = useWrite(text.errors);
  const isThere = useIsThere();
  const [said, setSaid] = useState<string>();
  const go = async () => {
    if (write.pending) {
      return;
    }
    setSaid(undefined);
    const answer = await write.run(() => askForTexts(language, missing, isThere), {
      refresh: false,
    });
    if (answer?.ok && isThere()) {
      const translations = new Map(translatedTexts(answer.body));
      const { size } = translations;
      onTranslated(translations);
      setSaid(
        size === 0
          ? text.filledNone
          : size === 1
            ? text.filledOne
            : fill(text.filled, { count: String(size) }),
      );
    }
  };
  return (
    <div className={styles.translating}>
      {missing.length === 0 ? null : (
        <>
          <button
            type="button"
            className={ui.secondaryButton}
            aria-disabled={write.pending}
            aria-describedby="textos-ia-pista"
            onClick={() => void go()}
          >
            {text.missing}
          </button>
          <p id="textos-ia-pista" className={ui.hint}>
            {text.missingHint}
          </p>
        </>
      )}
      <p role="status" className={styles.translatingSaid}>
        {write.pending ? text.working : said}
      </p>
      <FormError message={write.error} />
    </div>
  );
};

/**
 * What the site says besides its pages, in another language (ADR-0005 of the repository): each text in Spanish beside
 * its translation. Saving keeps it for whoever goes on; Publicación makes the site say it.
 */
export const ShortTextsEditor = ({
  language,
  groups,
  canPublish,
  translates,
  text,
}: {
  language: TranslationLanguage;
  groups: readonly TextGroup[];
  canPublish: boolean;
  /** Whether «Traducir con IA» is there to be used. */
  translates: boolean;
  text: Words;
}) => {
  const [edits, setEdits] = useState<Edits>(new Map());
  const [read, setRead] = useState(groups);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const announce = useAnnounce();
  const write = useWrite(text.errors);
  const rows = groups.flatMap((group) => group.rows);
  // Read again after a save: what was saved isn't being written any more.
  if (read !== groups) {
    setRead(groups);
    setEdits(stillEdited(edits, rows));
  }
  useUnsaved(textsToSend(rows, edits, false).length > 0, text.leave);

  const send = (isPublished: boolean) => {
    const texts = textsToSend(rows, edits, isPublished);
    if (texts.length === 0) {
      announce(text.nothing);
      return;
    }
    void write.run(() => saveShortTexts(language, texts, isPublished), {
      done: isPublished ? text.publishedNow : text.saved,
    });
  };
  const missingRows = rows.filter((row) => valueOf(row, edits).trim() === '');
  const missing = missingRows.length;
  const total = String(rows.length);
  // As they were read: one doesn't go from under whoever is writing it.
  const isListed = (row: TextRow) => !onlyMissing || (row.draft === null && row.shown === null);

  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        send(false);
      }}
    >
      {translates ? (
        <TranslateMissing
          language={language}
          missing={missingRows.map((row) => row.spanish)}
          onTranslated={(translations) =>
            setEdits((written) => withTranslations(written, rows, translations))
          }
          text={text.translating}
        />
      ) : null}
      <label className={ui.checkbox}>
        <input
          type="checkbox"
          checked={onlyMissing}
          onChange={(event) => setOnlyMissing(event.target.checked)}
        />
        {text.onlyMissing}
      </label>
      {TEXT_PLACES.map((place) => {
        const here = groups
          .map((group, at) => ({ ...group, at, rows: group.rows.filter(isListed) }))
          .filter((group) => group.place === place && group.rows.length > 0);
        return here.length === 0 ? null : (
          <section key={place} className={styles.group} aria-labelledby={`textos-${place}`}>
            <h2 id={`textos-${place}`} className={ui.h2}>
              {text.places[place]}
            </h2>
            {here.map(({ at, block, image, onSite, rows: listed }) => (
              <div key={at}>
                {block === null ? null : (
                  <h3 className={`${ui.label} ${styles.block}`}>{text.blocks[block]}</h3>
                )}
                <ul className={styles.rows}>
                  {listed.map((row, index) => (
                    <Row
                      key={row.spanish}
                      id={`texto-${at}-${index}`}
                      row={row}
                      image={image}
                      onSite={onSite}
                      value={valueOf(row, edits)}
                      language={language}
                      onChange={(value) => setEdits(withEdit(edits, row, value))}
                      text={text}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
      <div className={styles.bar}>
        <FormError message={write.error} />
        <div className={styles.actions}>
          <span className={styles.count}>
            {missing === 0
              ? text.none
              : fill(missing === 1 ? text.one : text.many, { count: String(missing), total })}
          </span>
          <button type="submit" className={ui.secondaryButton} aria-disabled={write.pending}>
            {text.save}
          </button>
          {canPublish ? (
            <button
              type="button"
              className={ui.button}
              aria-disabled={write.pending}
              onClick={() => send(true)}
            >
              {text.publish}
            </button>
          ) : (
            <span className={ui.hint}>{text.onlyPublishers}</span>
          )}
        </div>
      </div>
    </form>
  );
};
