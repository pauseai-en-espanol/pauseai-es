import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { Translator } from '@backoffice/i18n/messages';

import { TRANSLATION_LANGUAGES } from '@backoffice/domain/languages';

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
