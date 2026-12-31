import {
  type PortraitStyle,
  PRESET_TEES,
  type PresetTee,
  type Tee,
  wordmarkFor,
} from '@pauseai-es/merch-core';

import { designBySlug, FAMILIES, familyById, hasShort, type Lang, NATIVE_FAMILY } from './assets';

type TeeChoice = 'custom' | PresetTee;

/** One tee: a design and everything about it a visitor can change. */
export interface Settings {
  customHex: string;
  /** Edited text slots, markup by slot index. */
  edits: Record<number, string>;
  familyId: string;
  /** Language of the design's text (the canonical it starts from). */
  lang: Lang;
  /** Print the highlighted words in the body colour too: the text in one colour (see plainText). */
  plain: boolean;
  /** How portrait designs print their drawing (the other designs ignore it). */
  portraitStyle: PortraitStyle;
  /** Print the design's short variant, if it has one; picking another design resets it. */
  short: boolean;
  slug: string;
  teeChoice: TeeChoice;
  tracking: boolean;
  url: string;
  wordmark: string;
  /** Once edited by hand, the wordmark stops following the URL. */
  wordmarkEdited: boolean;
}

export const teeOf = (s: Settings): Tee =>
  s.teeChoice === 'custom'
    ? { hex: s.customHex, preset: null }
    : { hex: PRESET_TEES[s.teeChoice].hex, preset: s.teeChoice };

/** Whether the tee prints the design's short variant: chosen, and the design has one. */
export const isShort = (s: Settings): boolean => s.short && hasShort(designBySlug(s.slug), s.lang);

/** The language a design's text starts in: this one, if it's written in it. */
export const textLangOf = (slug: string, lang: Lang): Lang => {
  const { langs } = designBySlug(slug);
  return langs.includes(lang) ? lang : (langs[0] ?? lang);
};

/**
 * A design as it starts, the way the catalogue shows it: on the orange tee,
 * with its language's logo and that logo's website. Nothing comes from the
 * tee seen before, or from someone else's link.
 */
export const startingSettings = (slug: string, lang: Lang): Settings => {
  const textLang = textLangOf(slug, lang);
  const family = familyById(NATIVE_FAMILY[textLang]);
  return {
    customHex: '#1F2A44',
    edits: {},
    familyId: family.id,
    lang: textLang,
    plain: false,
    portraitStyle: 'lines',
    short: false,
    slug: designBySlug(slug).slug,
    teeChoice: 'orange',
    tracking: true,
    url: family.url,
    wordmark: wordmarkFor(family.url),
    wordmarkEdited: false,
  };
};

/** A full web address: http(s), on a host with a dot. */
export const isValidUrl = (url: string): boolean => {
  try {
    const { hostname, protocol } = new URL(url);
    return (protocol === 'https:' || protocol === 'http:') && /[^.]\.[^.]/.test(hostname);
  } catch {
    return false;
  }
};

/** What someone typed as a web address, with the https:// people leave out. */
export const completeUrl = (typed: string): string => {
  const text = typed.trim();
  return text && !/^[a-z][a-z\d+.-]*:/i.test(text) && isValidUrl(`https://${text}`)
    ? `https://${text}`
    : text;
};

/** A website as people read it: without https:// or a last slash. */
export const siteName = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/$/, '');

/** The website is the logo's own, not one typed by hand. */
const hasFamilyUrl = (s: Settings) => FAMILIES.some((f) => f.url === s.url);

/** The tee with these changes; the text under the QR follows the website until it's edited. */
export const withChanges = (s: Settings, patch: Partial<Settings>): Settings => {
  const next = { ...s, ...patch };
  if (patch.url !== undefined && !next.wordmarkEdited) next.wordmark = wordmarkFor(patch.url);
  return next;
};

/** Another logo, and its website unless the tee has one of its own. */
export const withFamily = (s: Settings, id: string): Settings => {
  const { id: familyId, url } = familyById(id);
  return withChanges(s, { familyId, ...(hasFamilyUrl(s) ? { url } : {}) });
};

/**
 * The same tee with another quote, or with its text in another language. Its
 * lines are different, so the text starts over; the logo follows the language
 * unless it was changed.
 */
export const withDesign = (s: Settings, slug: string, lang: Lang): Settings => {
  const textLang = textLangOf(slug, lang);
  const next: Settings = {
    ...s,
    edits: {},
    lang: textLang,
    // The short version is one design's option: another design starts full.
    short: slug === s.slug && s.short,
    slug,
  };
  return textLang !== s.lang && s.familyId === NATIVE_FAMILY[s.lang]
    ? withFamily(next, NATIVE_FAMILY[textLang])
    : next;
};

/** Without what "Personalizar" changed: the design, its colour and its own options stay. */
export const withoutChanges = (s: Settings): Settings => ({
  ...startingSettings(s.slug, s.lang),
  customHex: s.customHex,
  portraitStyle: s.portraitStyle,
  short: s.short,
  teeChoice: s.teeChoice,
});

/** Whether "Personalizar" changed anything. */
export const isPersonalised = (s: Settings): boolean =>
  Object.keys(s.edits).length > 0 ||
  s.plain ||
  s.familyId !== NATIVE_FAMILY[s.lang] ||
  s.url !== familyById(s.familyId).url ||
  s.wordmarkEdited ||
  !s.tracking;
