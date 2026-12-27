'use client';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { PageOption } from './navigation-draft';

export interface LinkTargetText {
  target: string;
  /** What the list says while nothing is chosen, which a notice may leave so. */
  choose: string;
  otherSite: string;
  url: string;
  /** How an address is written, where the page hasn't said it already. */
  urlHint?: string;
  option: string;
  optionHidden: string;
}

/**
 * Where a link leads (content spec §3b): one of the site's pages, chosen from a list by its title, or another site's
 * address, written. `target` is the page's id, `url` for another site, or empty.
 */
export const LinkTarget = ({
  id,
  target,
  url,
  pages,
  invalid = false,
  errorId,
  text,
  onChange,
}: {
  id: string;
  target: string;
  url: string;
  pages: readonly PageOption[];
  invalid?: boolean;
  errorId?: string | undefined;
  text: LinkTargetText;
  onChange: (change: { target?: string; url?: string }) => void;
}) => (
  <>
    <div className={ui.field}>
      <label className={ui.label} htmlFor={`${id}-destino`}>
        {text.target}
      </label>
      <select
        id={`${id}-destino`}
        className={ui.input}
        value={target}
        onChange={(event) => onChange({ target: event.target.value })}
        aria-invalid={invalid && target !== 'url'}
        aria-describedby={describedBy(errorId)}
      >
        <option value="">{text.choose}</option>
        {pages.map((page) => (
          <option key={page.id} value={page.id}>
            {fill(page.published ? text.option : text.optionHidden, {
              title: page.title,
              path: page.path,
            })}
          </option>
        ))}
        <option value="url">{text.otherSite}</option>
      </select>
    </div>
    {target === 'url' ? (
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-url`}>
          {text.url}
        </label>
        <input
          id={`${id}-url`}
          type="url"
          className={ui.input}
          value={url}
          onChange={(event) => onChange({ url: event.target.value })}
          maxLength={500}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={describedBy(text.urlHint !== undefined && `${id}-url-pista`, errorId)}
        />
        {text.urlHint === undefined ? null : (
          <span id={`${id}-url-pista`} className={ui.hint}>
            {text.urlHint}
          </span>
        )}
      </div>
    ) : null}
  </>
);
