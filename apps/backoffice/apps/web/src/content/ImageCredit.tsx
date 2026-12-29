'use client';

import { MAX_ADDRESS } from '@backoffice/domain/addresses';
import { type ImageCredit, MAX_IMAGE_CREDIT } from '@backoffice/domain/images';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';

import { problem } from './home-styles';
import { type CreditDraft, wrongIn } from './library';

/** Whose a picture is, or several at once, and where to find them: what the site shows beside each (PLAN R122). */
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
  const wrong = hasTried ? wrongIn(value) : undefined;
  return (
    <>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-quien`}>
          {isMany ? text.creditMany : text.credit}
        </label>
        <input
          id={`${id}-quien`}
          className={ui.input}
          value={value.text}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
          maxLength={MAX_IMAGE_CREDIT}
          autoComplete="off"
          aria-invalid={wrong === 'credit'}
          aria-describedby={describedBy(
            `${id}-quien-pista`,
            wrong === 'credit' && `${id}-quien-falta`,
          )}
        />
        <span id={`${id}-quien-pista`} className={ui.hint}>
          {isMany ? text.creditManyHint : text.creditHint}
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
