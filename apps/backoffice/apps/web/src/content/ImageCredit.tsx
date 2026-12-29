'use client';

import type { ImageCredit } from '@backoffice/domain/images';

import { MAX_ADDRESS } from '@backoffice/domain/addresses';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as onboarding from '@/onboarding/styles';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';

import { problem } from './home-styles';
import * as styles from './images-styles';
import { CREDIT_WORDS, type CreditDraft, creditSaid, maxName, wrongIn } from './library';

/**
 * Whose a picture is, or several at once, and where to find them: what the site shows beside each (PLAN R122). The word
 * before their name is chosen, and what is read is said as it's written (R124).
 */
export const ImageCreditFields = ({
  id,
  value,
  onChange,
  hasTried,
  isMany = false,
  text,
}: {
  id: string;
  value: CreditDraft;
  onChange: (value: CreditDraft) => void;
  /** It was sent: what is wrong is said from then on. */
  hasTried: boolean;
  isMany?: boolean;
  text: ImagesText;
}) => {
  const words = text.creditWords;
  const wrong = hasTried ? wrongIn(value, words) : undefined;
  const { text: credit } = creditSaid(value, words);
  const hint =
    credit === ''
      ? isMany
        ? text.creditManyHint
        : text.creditHint
      : fill(isMany ? text.creditManyReads : text.creditReads, { credit });
  return (
    <>
      <div className={ui.field}>
        <div className={styles.credit}>
          <div className={ui.field}>
            <label className={ui.label} htmlFor={`${id}-palabra`}>
              {text.creditWord}
            </label>
            <select
              id={`${id}-palabra`}
              className={onboarding.select}
              value={value.word}
              onChange={(event) =>
                onChange({
                  ...value,
                  word: CREDIT_WORDS.find((word) => word === event.target.value) ?? 'none',
                })
              }
              aria-describedby={`${id}-quien-pista`}
            >
              {CREDIT_WORDS.map((word) => (
                <option key={word} value={word}>
                  {words[word]}
                </option>
              ))}
            </select>
          </div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor={`${id}-quien`}>
              {isMany ? text.creditMany : text.credit}
            </label>
            <input
              id={`${id}-quien`}
              className={ui.input}
              value={value.name}
              onChange={(event) => onChange({ ...value, name: event.target.value })}
              maxLength={maxName(words)}
              autoComplete="off"
              aria-invalid={wrong === 'credit'}
              aria-describedby={describedBy(
                `${id}-quien-pista`,
                wrong === 'credit' && `${id}-quien-falta`,
              )}
            />
          </div>
        </div>
        <span id={`${id}-quien-pista`} className={ui.hint}>
          {hint}
        </span>
        {wrong === 'credit' ? (
          <span id={`${id}-quien-falta`} className={problem}>
            <span aria-hidden="true">⚠ </span>
            {text.creditMissing}
          </span>
        ) : null}
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-donde`}>
          {text.creditUrl}
        </label>
        <input
          id={`${id}-donde`}
          type="url"
          className={ui.input}
          value={value.url}
          onChange={(event) => onChange({ ...value, url: event.target.value })}
          maxLength={MAX_ADDRESS}
          autoComplete="off"
          aria-invalid={wrong === 'creditUrl'}
          aria-describedby={describedBy(
            `${id}-donde-pista`,
            wrong === 'creditUrl' && `${id}-donde-mal`,
          )}
        />
        <span id={`${id}-donde-pista`} className={ui.hint}>
          {text.creditUrlHint}
        </span>
        {wrong === 'creditUrl' ? (
          <span id={`${id}-donde-mal`} className={problem}>
            <span aria-hidden="true">⚠ </span>
            {text.creditUrlWrong}
          </span>
        ) : null}
      </div>
    </>
  );
};

/** What the site shows beside a picture, or that it shows nothing; where it can't be changed, where to. */
export const WhoseItIs = ({
  credit,
  isElsewhere = false,
  text,
}: {
  credit: ImageCredit | null;
  isElsewhere?: boolean;
  text: ImagesText;
}) => {
  const none = isElsewhere ? text.uncreditedElsewhere : text.uncredited;
  return (
    <span className={ui.hint}>
      {credit === null ? none : fill(text.credited, { credit: credit.text })}
    </span>
  );
};
