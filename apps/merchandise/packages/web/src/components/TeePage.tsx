import type { FontBook } from '@pauseai-es/merch-core';

import { useRef, useState } from 'react';

import { designBySlug, designNotesUrl, familyById, type Lang, type Side } from '../assets';
import { type Strings } from '../i18n';
import { cataloguePath } from '../navigation';
import { usePrint } from '../render';
import { sectionDomId, type SectionId } from '../sections';
import { isValidUrl, type Settings, siteName } from '../settings';
import { frontKey, useFronts, wordsOf } from '../thumbs';
import { Actions } from './Actions';
import { DoneDialog } from './DoneDialog';
import { Icon } from './Icon';
import { Link } from './Link';
import { Personalise } from './Personalise';
import { Preview } from './Preview';
import { TeeOptions } from './TeeOptions';

interface Props {
  change: (settings: Settings) => void;
  fonts: FontBook | null;
  /** Back to the catalogue where it was left, when that's where this page was opened from. */
  goBack?: () => void;
  settings: Settings;
  t: Strings;
  ui: Lang;
}

/** The side of the tee each section changes. */
const SIDE: Record<SectionId, Side> = {
  logo: 'front',
  text: 'front',
  textColour: 'front',
  textLanguage: 'front',
  web: 'back',
};

/**
 * One tee: a large preview, what changes its look, and the files to print it
 * or the link to share it. The rest is under "Personalizar".
 */
export const TeePage = ({ change, fonts, goBack, settings, t, ui }: Props) => {
  const { canonical, print, shown } = usePrint(settings, fonts);
  const [side, setSide] = useState<Side>('front');
  const [open, setOpen] = useState<ReadonlySet<SectionId>>(new Set());
  const [done, setDone] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const design = designBySlug(settings.slug);
  const edited = Object.keys(settings.edits).length > 0;
  // Always the full quote, the one with its source: a short line may not be
  // the person's own words (its design's README says).
  const full = { lang: settings.lang, short: false, slug: settings.slug };
  const { speaker, words } = wordsOf(useFronts([full])[frontKey(full)]);
  const family = familyById(settings.familyId);
  const url = isValidUrl(settings.url) ? settings.url : family.url;

  const toggle = (id: SectionId, isOpen: boolean) => {
    if (open.has(id) === isOpen) return;
    const next = new Set(open);
    if (isOpen) next.add(id);
    else next.delete(id);
    setOpen(next);
    // Show the side it changes.
    if (isOpen) setSide(SIDE[id]);
  };
  const goTo = (id: SectionId) => {
    toggle(id, true);
    // Once it's open.
    requestAnimationFrame(() => {
      const section = document.getElementById(sectionDomId(id));
      section?.scrollIntoView({ block: 'start' });
      section?.querySelector('summary')?.focus({ preventScroll: true });
    });
  };

  return (
    <main className="wrap tee">
      <Link className="crumb" to={cataloguePath(ui)} onVisit={goBack}>
        <Icon name="back" />
        {t.tee.all}
      </Link>

      <div ref={stage} className="stage">
        {shown ? (
          <Preview print={shown} setSide={setSide} side={side} t={t} />
        ) : (
          <p className="stage-wait hint">{t.app.loading}</p>
        )}
      </div>

      <div className="panel">
        <div className="about">
          <h1 tabIndex={-1}>{design.title[ui]}</h1>
          {!edited && words && (
            <figure className="words" lang={settings.lang}>
              {speaker ? <blockquote>{words}</blockquote> : <p>{words}</p>}
              {speaker && <figcaption>{speaker}</figcaption>}
            </figure>
          )}
          {design.sourced && (
            <a
              className="sources"
              href={designNotesUrl(design.slug)}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="book" />
              {t.tee.sources}
            </a>
          )}
        </div>

        <TeeOptions change={change} settings={settings} t={t} ui={ui} />

        <p className={`qr-line${url === family.url ? '' : ' own'}`}>
          <span>
            {t.tee.qrOpens} <strong>{siteName(url)}</strong>
          </span>
          <button type="button" className="link" onClick={() => goTo('web')}>
            {t.tee.qrChange}
          </button>
        </p>

        <Personalise
          canonical={canonical}
          change={change}
          open={open}
          picture={shown}
          rendered={print?.rendered ?? null}
          settings={settings}
          t={t}
          toggle={toggle}
        />

        <details className="files">
          <summary>
            {t.files.heading}
            <Icon name="chevron" />
          </summary>
          <ul>
            {t.files.list.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {shown && (
            <p className="inks">
              {t.files.inks}:
              {shown.rendered.inks.map((ink) => (
                <span key={ink} className="ink">
                  <span className="swatch" style={{ background: ink }} />
                  <span className="code">{ink}</span>
                </span>
              ))}
            </p>
          )}
        </details>

        <Actions
          fix={goTo}
          onDownloaded={() => setDone(true)}
          picture={shown}
          print={print}
          seeTee={() => stage.current?.scrollIntoView({ block: 'end' })}
          settings={settings}
          t={t}
          ui={ui}
        />
      </div>
      {done && <DoneDialog t={t} onClose={() => setDone(false)} />}
    </main>
  );
};
