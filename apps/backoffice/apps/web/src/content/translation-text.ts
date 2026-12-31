import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { Translator } from '@backoffice/i18n/messages';

import { HOME_BLOCK_TYPES, type HomeBlockType } from '@backoffice/domain/home';
import { TRANSLATION_LANGUAGES } from '@backoffice/domain/languages';
import { TEXT_PLACES, type TextPlace } from '@backoffice/domain/short-texts';

import { onboardingErrors } from '@/onboarding/text';

/** The languages' names, in Spanish as the rest of the backoffice. */
export const languageName = (t: Translator, language: TranslationLanguage): string =>
  t(`content.languages.names.${language}`);

/** The words of a translation's editor. */
export const translationText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    start: t('content.translation.start'),
    inSpanish: t('content.translation.inSpanish'),
    pathHint: raw('content.translation.pathHint'),
    bodyHint: t('content.translation.bodyHint'),
    madeHint: t('content.translation.madeHint'),
    madeChoose: t('content.translation.madeChoose'),
    madeMissing: t('content.translation.madeMissing'),
    changed: t('content.translation.changed'),
    changedIntro: t('content.translation.changedIntro'),
    upToDate: t('content.translation.upToDate'),
    upToDateHint: t('content.translation.upToDateHint'),
    still: t('content.translation.still'),
    stillOne: t('content.translation.stillOne'),
    stillMany: raw('content.translation.stillMany'),
    stillMore: raw('content.translation.stillMore'),
    created: t('content.translation.created'),
  };
};

/** The words of «Traducir con IA» (ADR-0009). */
export const translatingText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const w = 'content.translating' as const;
  return {
    whole: t(`${w}.whole`),
    wholeHint: t(`${w}.wholeHint`),
    update: t(`${w}.update`),
    updateHint: t(`${w}.updateHint`),
    question: t(`${w}.question`),
    confirm: t(`${w}.confirm`),
    cancel: t(`${w}.cancel`),
    working: t(`${w}.working`),
    done: t(`${w}.done`),
    updated: t(`${w}.updated`),
    differs: t(`${w}.differs`),
    late: t(`${w}.late`),
    putAnyway: t(`${w}.putAnyway`),
    leaveIt: t(`${w}.leaveIt`),
    undo: t(`${w}.undo`),
    undone: t(`${w}.undone`),
    missing: t(`${w}.missing`),
    missingHint: t(`${w}.missingHint`),
    filledOne: t(`${w}.filledOne`),
    filled: raw(`${w}.filled`),
    filledNone: t(`${w}.filledNone`),
    errors: {
      ...onboardingErrors(t),
      busy: t(`${w}.errors.busy`),
      failed: t(`${w}.errors.failed`),
      refused: t(`${w}.errors.refused`),
      spent: t(`${w}.errors.spent`),
      unfit: t(`${w}.errors.unfit`),
      noTranslator: t(`${w}.errors.noTranslator`),
      tooMany: t(`${w}.errors.tooMany`),
      gone: t(`${w}.errors.gone`),
    },
  };
};

export const languageNames = (t: Translator): Record<TranslationLanguage, string> =>
  Object.fromEntries(
    TRANSLATION_LANGUAGES.map((language) => [language, languageName(t, language)]),
  ) as Record<TranslationLanguage, string>;

/** The words of the switch of a language of the site. */
export const siteLanguageText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    show: t('content.languages.site.show'),
    showLabel: raw('content.languages.site.showLabel'),
    hide: t('content.languages.site.hide'),
    hideLabel: raw('content.languages.site.hideLabel'),
    nowShown: raw('content.languages.site.nowShown'),
    nowHidden: raw('content.languages.site.nowHidden'),
    errors: onboardingErrors(t),
  };
};

/** The words of the editor of what the site says besides its pages, in another language. */
export const shortTextsText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  const w = 'content.languages.texts' as const;
  return {
    places: Object.fromEntries(
      TEXT_PLACES.map((place) => [place, t(`${w}.places.${place}`)]),
    ) as Record<TextPlace, string>,
    blocks: Object.fromEntries(
      HOME_BLOCK_TYPES.map((type) => [type, t(`content.home.type.${type}`)]),
    ) as Record<HomeBlockType, string>,
    missing: t(`${w}.missing`),
    unpublished: t(`${w}.unpublished`),
    published: t(`${w}.published`),
    notOnSite: t(`${w}.notOnSite`),
    same: t(`${w}.same`),
    sameLabel: raw(`${w}.sameLabel`),
    earlier: raw(`${w}.earlier`),
    useEarlier: t(`${w}.useEarlier`),
    none: t(`${w}.none`),
    one: raw(`${w}.one`),
    many: raw(`${w}.many`),
    onlyMissing: t(`${w}.onlyMissing`),
    save: t(`${w}.save`),
    saved: t(`${w}.saved`),
    publish: t(`${w}.publish`),
    publishedNow: t(`${w}.publishedNow`),
    nothing: t(`${w}.nothing`),
    onlyPublishers: t(`${w}.onlyPublishers`),
    translating: translatingText(t),
    leave: t('content.editor.leave'),
    errors: {
      ...onboardingErrors(t),
      changed: t(`${w}.errors.changed`),
      markdown: t(`${w}.errors.markdown`),
    },
  };
};
