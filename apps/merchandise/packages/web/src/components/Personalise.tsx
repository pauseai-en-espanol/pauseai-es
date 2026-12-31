import type { ReactNode } from 'react';

import {
  INK,
  ORANGE,
  qrPart,
  readTextSlots,
  type Rendered,
  ruleFor,
  SHRINK_WARNING,
  wordmarkFor,
} from '@pauseai-es/merch-core';
import { useMemo, useState } from 'react';

import type { Print } from '../render';

import { designBySlug, FAMILIES, familyById, hasShort, type Lang } from '../assets';
import { fill, type Strings } from '../i18n';
import { sectionDomId, type SectionId } from '../sections';
import {
  completeUrl,
  isPersonalised,
  isShort,
  isValidUrl,
  type Settings,
  siteName,
  teeOf,
  withChanges,
  withDesign,
  withFamily,
  withoutChanges,
} from '../settings';
import { usePictures } from '../thumbs';
import { svgUrl } from '../urls';
import { Icon } from './Icon';
import { Option } from './Option';

/**
 * Version 10 (57 modules) and up: under 1.4 mm per module at 80 mm. The chapter's
 * own tracked pauseai.es URLs are version 7 and scan fine.
 */
const DENSE_QR_MODULES = 57;

const LANG_NAMES: Record<Lang, string> = { en: 'English', es: 'Español' };

interface SectionProps {
  change: (settings: Settings) => void;
  rendered: null | Rendered;
  settings: Settings;
  t: Strings;
}

/** The design's text, one field per line. */
const TextSection = ({
  canonical,
  change,
  picture,
  rendered,
  settings,
  t,
}: { canonical: string; picture: null | Print } & SectionProps) => {
  const design = designBySlug(settings.slug);
  const slots = useMemo(() => readTextSlots(canonical), [canonical]);
  const edited = Object.keys(settings.edits).length > 0;
  // Lines emptied to make the quote shorter: the others keep their size, so
  // a design with a short version points there instead.
  const emptied = Object.values(settings.edits).some((markup) => markup.trim() === '');
  const offerShort = hasShort(design, settings.lang) && !isShort(settings);

  const setSlot = (index: number, markup: string) => {
    const edits = { ...settings.edits, [index]: markup };
    if (markup === slots[index]?.markup) delete edits[index];
    change({ ...settings, edits });
  };

  return (
    <>
      <p className="hint">{t.text.help}</p>
      {design.sourced && <p className="notice">{t.text.sourced}</p>}
      {picture && (
        // On a phone the tee is far up the page: what's being typed shows here.
        <div
          className="peek"
          style={{ background: teeOf(picture.settings).hex }}
          aria-hidden="true"
        >
          <img src={svgUrl(picture.rendered.front)} alt="" />
        </div>
      )}
      <ol className="slots">
        {slots.map((slot) => {
          const report = rendered?.slots[slot.index];
          const pct = report ? Math.round(report.scale * 100) : 100;
          const id = `slot-${slot.index}`;
          const notes = `${id}-notes`;
          return (
            <li key={`${canonical.length}-${slot.index}`} className="slot">
              <input
                id={id}
                type="text"
                aria-label={fill(t.text.line, { n: slot.index + 1 })}
                aria-describedby={notes}
                value={settings.edits[slot.index] ?? slot.markup}
                spellCheck
                onChange={(e) => setSlot(slot.index, e.target.value)}
              />
              <div id={notes} className="slot-notes">
                {report && report.missing.length > 0 && (
                  <p className="warning">
                    {fill(t.text.missing, { chars: report.missing.join(' ') })}
                  </p>
                )}
                {report && report.scale < 1 && (
                  <p className={report.scale < SHRINK_WARNING ? 'warning' : 'hint'}>
                    {fill(report.scale < SHRINK_WARNING ? t.text.tooSmall : t.text.shrunk, { pct })}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {emptied && (
        <div className="warning">
          <p>{offerShort ? t.text.shortEmptied : t.text.emptied}</p>
          {offerShort && (
            <button
              type="button"
              className="button secondary small"
              onClick={() => change({ ...settings, edits: {}, short: true })}
            >
              {t.text.useShort}
            </button>
          )}
        </div>
      )}
      {edited && (
        <button
          type="button"
          className="button secondary small"
          onClick={() => change({ ...settings, edits: {} })}
        >
          {t.text.reset}
        </button>
      )}
    </>
  );
};

/** Whose logo the tee carries. */
const LogoSection = ({ change, settings, t }: SectionProps) => {
  const tee = teeOf(settings);
  const rule = ruleFor(tee);
  return (
    <>
      <div className="families">
        {FAMILIES.map((family) => {
          const part = family.variants[rule.logo];
          return (
            <button
              key={family.id}
              type="button"
              className="family"
              aria-pressed={family.id === settings.familyId}
              onClick={() => change(withFamily(settings, family.id))}
            >
              <span className="logo-tile" style={{ background: tee.hex }}>
                <svg
                  viewBox={part.viewBox}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: part.inner }}
                />
              </span>
              {family.name}
            </button>
          );
        })}
      </div>
      <p className="hint">{t.logo.hint}</p>
    </>
  );
};

/** What the back's QR opens, and the text under it. */
const WebSection = ({ change, rendered, settings, t }: SectionProps) => {
  const family = familyById(settings.familyId);
  // What's typed stays as typed until the field is left; the tee gets it completed.
  const [draft, setDraft] = useState<null | string>(null);
  const urlOk = isValidUrl(settings.url);
  const modules = useMemo(
    () =>
      rendered ? qrPart({ fg: '#000000', mark: family.mark, url: rendered.qrUrl }).modules : 0,
    [rendered, family],
  );
  return (
    <>
      <label className="field">
        <span>{t.web.url}</span>
        <input
          type="url"
          inputMode="url"
          value={draft ?? settings.url}
          aria-invalid={!urlOk}
          aria-describedby="web-notes"
          spellCheck={false}
          onBlur={() => setDraft(null)}
          onChange={(e) => {
            setDraft(e.target.value);
            change(withChanges(settings, { url: completeUrl(e.target.value) }));
          }}
        />
      </label>
      <div id="web-notes" className="slot-notes">
        {!urlOk && <p className="warning">{t.web.invalid}</p>}
        {urlOk && modules >= DENSE_QR_MODULES && <p className="warning">{t.web.long}</p>}
      </div>

      <div className="field">
        <label htmlFor="wordmark">{t.web.wordmark}</label>
        <span className="row">
          <input
            id="wordmark"
            type="text"
            value={settings.wordmark}
            spellCheck={false}
            onChange={(e) =>
              change({ ...settings, wordmark: e.target.value, wordmarkEdited: true })
            }
          />
          {settings.wordmarkEdited && (
            <button
              type="button"
              className="button secondary small square"
              aria-label={t.web.wordmarkReset}
              title={t.web.wordmarkReset}
              onClick={() =>
                change({
                  ...settings,
                  wordmark: wordmarkFor(settings.url),
                  wordmarkEdited: false,
                })
              }
            >
              <Icon name="undo" />
            </button>
          )}
        </span>
        {rendered && rendered.wordmarkScale < 1 && (
          <p className="hint">
            {fill(t.web.wordmarkShrunk, { pct: Math.round(rendered.wordmarkScale * 100) })}
          </p>
        )}
      </div>

      <label className="check">
        <input
          type="checkbox"
          checked={settings.tracking}
          onChange={(e) => change({ ...settings, tracking: e.target.checked })}
        />
        <span>
          {t.web.tracking}
          <span className="hint">{t.web.trackingHint}</span>
        </span>
      </label>
      {rendered && urlOk && (
        <p className="hint">
          {t.web.target} <span className="code">{rendered.qrUrl}</span>
        </p>
      )}
    </>
  );
};

/** The name of the colour a rule prints. */
const colourName = (hex: string, t: Strings) =>
  t.textColour.colourNames[hex === INK ? 'ink' : hex === ORANGE ? 'orange' : 'white'];

const textColourName = (settings: Settings, plain: boolean, t: Strings) => {
  const rule = ruleFor(teeOf(settings));
  return fill(t.textColour[plain ? 'plain' : 'highlight'].name, {
    colour: colourName(plain ? rule.body : rule.accent, t),
  });
};

/** Key words in colour, or the text all in one. */
const TextColourSection = ({ change, settings, t }: SectionProps) => {
  const front = { lang: settings.lang, short: isShort(settings), slug: settings.slug };
  const { picture } = usePictures(settings, [front]);
  return (
    <div className="options pair">
      {[false, true].map((plain) => (
        <Option
          key={String(plain)}
          name="text-colour"
          art={picture(front, plain)}
          checked={plain === settings.plain}
          teeHex={teeOf(settings).hex}
          onPick={() => change({ ...settings, plain })}
        >
          <span className="option-name">{textColourName(settings, plain, t)}</span>
          <span className="option-note">{t.textColour[plain ? 'plain' : 'highlight'].note}</span>
        </Option>
      ))}
    </div>
  );
};

const LanguageSection = ({ change, settings }: SectionProps) => (
  <div className="chips">
    {designBySlug(settings.slug).langs.map((lang) => (
      <button
        key={lang}
        type="button"
        className="chip"
        lang={lang}
        aria-pressed={settings.lang === lang}
        onClick={() => change(withDesign(settings, settings.slug, lang))}
      >
        {LANG_NAMES[lang]}
      </button>
    ))}
  </div>
);

interface Props extends SectionProps {
  /** The design's front, once loaded. */
  canonical: null | string;
  /** Sections open at the moment. */
  open: ReadonlySet<SectionId>;
  picture: null | Print;
  toggle: (id: SectionId, open: boolean) => void;
}

/**
 * Everything else a tee can change, for groups and translators: closed rows,
 * each saying what the tee has now.
 */
export const Personalise = ({ canonical, open, picture, toggle, ...section }: Props) => {
  const { change, settings, t } = section;
  const design = designBySlug(settings.slug);
  const rule = ruleFor(teeOf(settings));
  const lines = Object.keys(settings.edits).length;

  const rows: { body: ReactNode; id: SectionId; now: string }[] = [
    {
      body: canonical && <TextSection {...section} canonical={canonical} picture={picture} />,
      id: 'text',
      now:
        lines === 0
          ? t.personalise.original
          : fill(t.personalise.edited[lines === 1 ? 'one' : 'many'], { n: lines }),
    },
    { body: <LogoSection {...section} />, id: 'logo', now: familyById(settings.familyId).name },
    { body: <WebSection {...section} />, id: 'web', now: siteName(settings.url) },
  ];
  // On a pale tee everything prints black already.
  if (rule.accent !== rule.body) {
    rows.push({
      body: <TextColourSection {...section} />,
      id: 'textColour',
      now: textColourName(settings, settings.plain, t),
    });
  }
  if (design.langs.length > 1) {
    rows.push({
      body: <LanguageSection {...section} />,
      id: 'textLanguage',
      now: LANG_NAMES[settings.lang],
    });
  }

  return (
    <section className="personalise" aria-labelledby="personalise">
      <h2 id="personalise">{t.personalise.title}</h2>
      <p className="hint">{t.personalise.intro}</p>
      <div className="rows">
        {rows.map(({ body, id, now }) => (
          <details
            key={id}
            id={sectionDomId(id)}
            open={open.has(id)}
            onToggle={(e) => toggle(id, e.currentTarget.open)}
          >
            <summary>
              <span className="row-name">{t.personalise[id]}</span>
              <span className="row-now">{now}</span>
              <Icon name="chevron" />
            </summary>
            {open.has(id) && <div className="row-body">{body}</div>}
          </details>
        ))}
      </div>
      {isPersonalised(settings) && (
        <button
          type="button"
          className="button secondary small"
          onClick={() => change(withoutChanges(settings))}
        >
          <Icon name="undo" />
          {t.personalise.undo}
        </button>
      )}
    </section>
  );
};
