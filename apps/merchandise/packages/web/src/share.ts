import {
  normaliseHex,
  parseShareLink,
  PORTRAIT_STYLES,
  type PortraitStyle,
  PRESET_TEES,
  type PresetTee,
  ruleFor,
  type RuleKey,
  wordmarkFor,
} from '@pauseai-es/merch-core';

import { designBySlug, DESIGNS, FAMILIES, familyById, type Lang, NATIVE_FAMILY } from './assets';
import { LANG_PATH } from './i18n';
import { isShort, isValidUrl, type Settings, startingSettings, teeOf } from './settings';

/**
 * Share links: one exact tee, in a URL. The format is in
 * @pauseai-es/merch-core (share.ts), which reads them for this app and for the
 * preview server (packages/preview); this module writes them and turns one
 * into settings.
 *
 * A tee's page has no other state: its address follows the tee as it changes
 * (App), so what's copied from the address bar, reloaded or reached with Back
 * is the tee on screen. Link previews show the exact tee, drawn by the preview
 * server; if it's down, nginx serves the build's static share pages
 * (scripts/share-pages.ts), with the design's render on the tee named in the
 * path.
 */

/** The preset tee that previews a custom colour: the one printed with the same inks. */
const PREVIEW_TEE: Record<RuleKey, PresetTee> = {
  dark: 'black',
  // Pale tees print all in ink: no preset does, white is the nearest.
  ink: 'white',
  light: 'white',
  mid: 'orange',
};

/** The tee a share link's preview shows. */
const previewTee = (s: Settings): PresetTee =>
  s.teeChoice === 'custom' ? PREVIEW_TEE[ruleFor(teeOf(s)).key] : s.teeChoice;

/** A tee's path and query, on the page of interface language `ui`. */
export const teePath = (s: Settings, ui: Lang): string => {
  const q = new URLSearchParams();
  if (s.teeChoice === 'custom') q.set('tee', s.customHex.slice(1).toLowerCase());
  if (designBySlug(s.slug).portrait && s.portraitStyle !== 'lines') {
    q.set('finish', s.portraitStyle);
  }
  if (s.familyId !== NATIVE_FAMILY[s.lang]) q.set('logo', s.familyId);
  // A half-typed website isn't printed, so it isn't shared either.
  if (s.url !== familyById(s.familyId).url && isValidUrl(s.url)) q.set('url', s.url);
  if (s.wordmarkEdited) q.set('wordmark', s.wordmark);
  if (s.plain) q.set('plain', '1');
  if (!s.tracking) q.set('utm', '0');
  for (const [index, markup] of Object.entries(s.edits).toSorted(
    ([a], [b]) => Number(a) - Number(b),
  )) {
    q.set(`t${index}`, markup);
  }
  const preview = `${s.lang}-${previewTee(s)}${isShort(s) ? '-short' : ''}`;
  const query = q.toString();
  return `${LANG_PATH[ui]}d/${s.slug}/${preview}/${query ? `?${query}` : ''}`;
};

/** A link's tee colour: a preset's name or a custom colour. Anything else keeps the design's. */
const colourOf = (tee: string | undefined): Partial<Settings> => {
  if (tee === undefined) return {};
  if (Object.hasOwn(PRESET_TEES, tee)) return { teeChoice: tee as PresetTee };
  const customHex = normaliseHex(tee);
  return customHex ? { customHex, teeChoice: 'custom' } : {};
};

/**
 * The tee a link describes, or null if the address isn't one or its design
 * doesn't exist. Links can be old or written by hand: whatever isn't valid
 * stays as the design starts.
 */
export const readTeeLink = (pathname: string, search: string): null | Settings => {
  const link = parseShareLink(pathname, search);
  const design = link && DESIGNS.find((d) => d.slug === link.slug);
  if (!link || !design) return null;
  // Without a text language (/d/<slug>/), the page's own.
  const start = startingSettings(design.slug, link.lang ?? link.ui);
  const family = FAMILIES.find((f) => f.id === link.logo) ?? familyById(start.familyId);
  const url = link.url !== undefined && isValidUrl(link.url) ? link.url : family.url;
  return {
    ...start,
    ...colourOf(link.tee),
    // Lines belong to one language's text.
    edits: link.lang === undefined || link.lang === start.lang ? link.edits : {},
    familyId: family.id,
    plain: link.plain,
    portraitStyle: PORTRAIT_STYLES.includes(link.finish as PortraitStyle)
      ? (link.finish as PortraitStyle)
      : start.portraitStyle,
    short: link.short,
    tracking: link.tracking,
    url,
    wordmark: link.wordmark ?? wordmarkFor(url),
    wordmarkEdited: link.wordmark !== undefined,
  };
};
