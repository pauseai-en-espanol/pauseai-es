'use client';

import { MAX_IMAGE_ALT } from '@backoffice/domain/images';

import { describedBy } from '@/auth/client';
import * as ui from '@/ui/styles';

import type { ImagesText } from './images-text';
import type { Described } from './library';

import { problem } from './home-styles';

/** What is seen in a picture, for who can't see it (WCAG 1.1.1), or that there's nothing to say of it. */
export const ImageDescription = ({
  id,
  value,
  onChange,
  isMissing = false,
  canDecorate = true,
  hint,
  text,
}: {
  id: string;
  value: Described;
  onChange: (value: Described) => void;
  /** It was sent without saying either. */
  isMissing?: boolean;
  /** Whether it may be said that there's nothing to say. */
  canDecorate?: boolean;
  hint?: string;
  text: ImagesText;
}) => (
  <div className={ui.field}>
    {value.isDecorative ? null : (
      <>
        <label className={ui.label} htmlFor={id}>
          {text.alt}
        </label>
        <input
          id={id}
          className={ui.input}
          value={value.alt}
          onChange={(event) => onChange({ ...value, alt: event.target.value })}
          maxLength={MAX_IMAGE_ALT}
          autoComplete="off"
          aria-invalid={isMissing}
          aria-describedby={describedBy(`${id}-pista`, isMissing && `${id}-falta`)}
        />
        <span id={`${id}-pista`} className={ui.hint}>
          {hint ?? text.altHint}
        </span>
        {isMissing ? (
          <span id={`${id}-falta`} className={problem}>
            <span aria-hidden="true">⚠ </span>
            {text.altMissing}
          </span>
        ) : null}
      </>
    )}
    {canDecorate ? (
      <div className={ui.checkbox}>
        <input
          type="checkbox"
          id={`${id}-decora`}
          checked={value.isDecorative}
          onChange={(event) => onChange({ ...value, isDecorative: event.target.checked })}
        />
        <label htmlFor={`${id}-decora`}>{text.decorative}</label>
      </div>
    ) : null}
  </div>
);
