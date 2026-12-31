import { useState } from 'react';

import type { Lang } from '../assets';
import type { Print } from '../render';

import { designBySlug } from '../assets';
import { buildZip, saveBlob, zipName } from '../download';
import { fill, type Strings } from '../i18n';
import { isValidUrl, type Settings, teeOf } from '../settings';
import { teePath } from '../share';
import { svgUrl } from '../urls';
import { Icon } from './Icon';

interface Props {
  /** Open the section where a problem is fixed. */
  fix: (section: 'text' | 'web') => void;
  onDownloaded: () => void;
  picture: null | Print;
  /** What this tee prints, or null while it's being drawn. */
  print: null | Print;
  seeTee: () => void;
  settings: Settings;
  t: Strings;
  ui: Lang;
}

/** On phones and tablets, the system's own share sheet; elsewhere, copying is quicker. */
const canShareNatively = () =>
  typeof navigator.share === 'function' &&
  (globalThis.matchMedia?.('(pointer: coarse)').matches ?? false);

/** Download and share, always in view while the tee's options scroll. */
export const Actions = ({ fix, onDownloaded, picture, print, seeTee, settings, t, ui }: Props) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<null | string>(null);
  const url = location.origin + teePath(settings, ui);
  // What happened to which link: a change to the tee makes it a new one.
  const [shared, setShared] = useState<{ how: 'copied' | 'manual'; url: string } | null>(null);
  const how = shared?.url === url ? shared.how : null;

  const problem = !isValidUrl(settings.url)
    ? 'web'
    : print && print.rendered.missing.length > 0
      ? 'text'
      : null;

  const download = async () => {
    if (!print) return;
    setBusy(true);
    setError(null);
    try {
      const { canonical, rendered, settings: tee } = print;
      saveBlob(
        await buildZip(tee, designBySlug(tee.slug), rendered, canonical, ui),
        `${zipName(tee)}.zip`,
      );
      onDownloaded();
    } catch (error_) {
      setError(
        fill(t.actions.failed, {
          error: error_ instanceof Error ? error_.message : String(error_),
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setShared({ how: 'copied', url });
    } catch {
      setShared({ how: 'manual', url });
    }
  };

  const share = async () => {
    if (!canShareNatively()) {
      await copy();
      return;
    }
    try {
      await navigator.share({ title: designBySlug(settings.slug).title[ui], url });
    } catch (error_) {
      // Closing the sheet isn't a failure.
      if (!(error_ instanceof DOMException && error_.name === 'AbortError')) await copy();
    }
  };

  return (
    <div className="actions">
      {problem && (
        <p className="warning inline">
          {problem === 'web' ? t.actions.blockedWeb : t.actions.blockedText}{' '}
          <button type="button" className="link" onClick={() => fix(problem)}>
            {t.actions.fix}
          </button>
        </p>
      )}
      {error && <p className="warning">{error}</p>}
      <div className="actions-row">
        {picture && (
          <button
            type="button"
            className="mini"
            aria-label={t.actions.seeTee}
            style={{ background: teeOf(picture.settings).hex }}
            onClick={seeTee}
          >
            <img src={svgUrl(picture.rendered.front)} alt="" />
          </button>
        )}
        <button
          type="button"
          className="button download"
          disabled={!print || busy || problem !== null}
          onClick={() => void download()}
        >
          <Icon name="download" />
          {busy ? (
            t.actions.busy
          ) : (
            <span>
              {t.actions.download}
              <span className="wide"> {t.actions.downloadFor}</span>
            </span>
          )}
        </button>
        <button
          type="button"
          className="button secondary share"
          disabled={problem !== null}
          onClick={() => void share()}
        >
          <Icon name={how === 'copied' ? 'check' : 'link'} />
          {how === 'copied' ? t.actions.copied : t.actions.share}
        </button>
      </div>
      <p className={`hint shared${how ? ' on' : ''}`} role="status">
        {how === 'copied' && t.actions.copiedHint}
        {how === 'manual' && t.actions.manual}
      </p>
      {how === 'manual' && (
        <input
          type="text"
          readOnly
          value={url}
          aria-label={t.actions.manual}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
};
