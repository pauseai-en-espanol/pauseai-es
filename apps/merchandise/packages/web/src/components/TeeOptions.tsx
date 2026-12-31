import {
  normaliseHex,
  PORTRAIT_STYLES,
  portraitPreview,
  type PortraitStyle,
  PRESET_TEES,
  type PresetTee,
  ruleFor,
  type RuleKey,
  RULES,
} from '@pauseai-es/merch-core';
import { useMemo, useState } from 'react';

import { CARDS, designBySlug, hasShort, type Lang } from '../assets';
import { fill, type Strings } from '../i18n';
import { isShort, type Settings, teeOf, textLangOf, withDesign } from '../settings';
import { frontKey, type FrontRef, usePictures, wordsOf } from '../thumbs';
import { Option } from './Option';

/** Orange first, the brand's colour and the default; black last: a gentle nudge towards cheerful shirts. */
const PRESETS: PresetTee[] = ['orange', 'white', 'black'];

/** Suggestions under "Another colour". */
const SUGGESTED: { hex: string; name: Record<Lang, string> }[] = [
  { hex: '#9CC3E6', name: { en: 'Light blue', es: 'Celeste' } },
  { hex: '#FFD100', name: { en: 'Yellow', es: 'Amarillo' } },
  { hex: '#1E8C3A', name: { en: 'Green', es: 'Verde' } },
  { hex: '#C8102E', name: { en: 'Red', es: 'Rojo' } },
  { hex: '#F4A6C0', name: { en: 'Pink', es: 'Rosa' } },
  { hex: '#4B2A7B', name: { en: 'Purple', es: 'Morado' } },
  { hex: '#1F2A44', name: { en: 'Navy', es: 'Azul marino' } },
  { hex: '#9E9E9E', name: { en: 'Grey', es: 'Gris' } },
];

/** The finish cards show the face up close (this fraction of the drawing's width), where they differ. */
const FACE_DETAIL = 0.5;

interface Props {
  change: (settings: Settings) => void;
  settings: Settings;
  t: Strings;
  ui: Lang;
}

/** The tee's colour: the chapter's three, or any other. */
const ColourOptions = ({ change, settings, t, ui }: Props) => {
  const custom = settings.teeChoice === 'custom';
  const rule = ruleFor(teeOf(settings));
  // The picker and the examples also set the colour, so the hex box follows.
  const [hexDraft, setHexDraft] = useState(settings.customHex);
  const [draftFor, setDraftFor] = useState(settings.customHex);
  if (draftFor !== settings.customHex) {
    setDraftFor(settings.customHex);
    setHexDraft(settings.customHex);
  }
  const setCustom = (hex: string) => change({ ...settings, customHex: hex, teeChoice: 'custom' });

  return (
    <fieldset className="group">
      <legend>{t.tee.colour}</legend>
      <div className="chips">
        {PRESETS.map((choice) => (
          <button
            key={choice}
            type="button"
            className="chip"
            aria-pressed={settings.teeChoice === choice}
            onClick={() => change({ ...settings, teeChoice: choice })}
          >
            <span className="swatch" style={{ background: PRESET_TEES[choice].hex }} />
            {t.tee.presets[choice]}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          aria-pressed={custom}
          onClick={() => setCustom(settings.customHex)}
        >
          <span
            className={`swatch${custom ? '' : ' rainbow'}`}
            style={custom ? { background: settings.customHex } : undefined}
          />
          {t.tee.custom}
        </button>
      </div>

      {custom && (
        <div className="custom">
          <div className="examples" role="group" aria-label={t.tee.examples}>
            {SUGGESTED.map(({ hex, name }) => (
              <button
                key={hex}
                type="button"
                className="example"
                aria-pressed={settings.customHex === hex}
                onClick={() => setCustom(hex)}
              >
                <span className="swatch large" style={{ background: hex }} />
                {name[ui]}
              </button>
            ))}
          </div>
          <div className="row">
            <input
              type="color"
              aria-label={t.tee.customLabel}
              value={settings.customHex.toLowerCase()}
              onChange={(e) => setCustom(e.target.value.toUpperCase())}
            />
            <input
              type="text"
              className="hex"
              aria-label={t.tee.hexLabel}
              value={hexDraft}
              maxLength={7}
              spellCheck={false}
              onChange={(e) => {
                setHexDraft(e.target.value);
                const hex = normaliseHex(e.target.value);
                if (hex && e.target.value.replace('#', '').length === 6) setCustom(hex);
              }}
            />
          </div>
        </div>
      )}
      {rule.key === 'ink' && <p className="hint">{t.tee.paleNote}</p>}
    </fieldset>
  );
};

/** The portrait's finishes, each shown on the face up close, where they differ. */
const FinishOptions = ({
  by,
  drawings,
  onPick,
  person,
  ruleKey,
  style,
  t,
  teeHex,
}: {
  by: string;
  /** The person's drawing in each finish, keyed `person/style`, as loaded so far. */
  drawings: Record<string, string>;
  onPick: (style: PortraitStyle) => void;
  person: string;
  ruleKey: RuleKey;
  style: PortraitStyle;
  t: Strings;
  teeHex: string;
}) => {
  const faces = useMemo(
    () =>
      Object.fromEntries(
        PORTRAIT_STYLES.map((s) => {
          const svg = drawings[`${person}/${s}`];
          return [s, svg ? portraitPreview(svg, RULES[ruleKey], teeHex, FACE_DETAIL) : ''];
        }),
      ),
    [drawings, person, ruleKey, teeHex],
  );
  return (
    <fieldset className="group">
      <legend>{t.tee.finish}</legend>
      <div className="options tiles">
        {PORTRAIT_STYLES.map((s) => (
          <Option
            key={s}
            name="finish"
            face
            art={faces[s] ?? ''}
            checked={s === style}
            teeHex={teeHex}
            onPick={() => onPick(s)}
          >
            <span className="option-name">{t.tee.styles[s].name}</span>
            <span className="option-note">
              {t.tee.styles[s].note}
              {s === 'tone' && <strong> · {t.tee.extraInk}</strong>}
            </span>
          </Option>
        ))}
      </div>
      <p className="hint">
        {fill(t.tee.portraitBy, { by })}
        {ruleKey === 'dark' && ` ${t.tee.portraitDark}`}
      </p>
    </fieldset>
  );
};

/**
 * What changes the look of a tee, always in view: its colour and, only where
 * the design has them, which quote (a person with several), the short version
 * and the portrait's finish. Everything else is under "Personalizar".
 */
export const TeeOptions = (props: Props) => {
  const { change, settings, t, ui } = props;
  const design = designBySlug(settings.slug);
  const quotes = CARDS.find((c) => c.designs.some((d) => d.slug === design.slug))?.designs ?? [];
  const canShort = hasShort(design, settings.lang);
  const short = isShort(settings);
  const tee = teeOf(settings);
  const ruleKey = ruleFor(tee).key;

  const full = (slug: string): FrontRef => ({
    lang: textLangOf(slug, settings.lang),
    short: false,
    slug,
  });
  const lengths = {
    full: full(design.slug),
    short: { lang: settings.lang, short: true, slug: design.slug },
  };
  const { drawings, picture, sources } = usePictures(settings, [
    ...(quotes.length > 1 ? quotes.map((d) => full(d.slug)) : []),
    ...(canShort ? [lengths.full, lengths.short] : []),
  ]);

  return (
    <>
      <ColourOptions {...props} />

      {quotes.length > 1 && (
        <fieldset className="group">
          <legend>{t.tee.quote}</legend>
          <div className="options">
            {quotes.map((d) => (
              <Option
                key={d.slug}
                name="quote"
                art={picture(full(d.slug))}
                checked={d.slug === design.slug}
                teeHex={tee.hex}
                onPick={() => change(withDesign(settings, d.slug, settings.lang))}
              >
                <span className="option-name">{d.title[ui]}</span>
                <span className="option-note clamp">
                  {wordsOf(sources[frontKey(full(d.slug))]).words}
                </span>
              </Option>
            ))}
          </div>
        </fieldset>
      )}

      {canShort && (
        <fieldset className="group">
          <legend>{t.tee.length}</legend>
          <div className="options pair compact">
            {(['full', 'short'] as const).map((length) => (
              <Option
                key={length}
                name="version"
                art={picture(lengths[length])}
                checked={(length === 'short') === short}
                teeHex={tee.hex}
                // The two versions have different text lines: start the text over.
                onPick={() => change({ ...settings, edits: {}, short: length === 'short' })}
              >
                <span className="option-name">{t.tee.lengths[length].name}</span>
                <span className="option-note">{t.tee.lengths[length].note}</span>
              </Option>
            ))}
          </div>
        </fieldset>
      )}

      {design.portrait && (
        <FinishOptions
          by={design.portrait.by}
          drawings={drawings}
          person={design.portrait.person}
          ruleKey={ruleKey}
          style={settings.portraitStyle}
          t={t}
          teeHex={tee.hex}
          onPick={(portraitStyle) => change({ ...settings, portraitStyle })}
        />
      )}
    </>
  );
};
