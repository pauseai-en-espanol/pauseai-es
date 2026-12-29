import type { Translator } from '@backoffice/i18n/messages';

import type { LinkTargetText } from './LinkTarget';

/** The words of the field that says where a link leads (LinkTarget.tsx), wherever it is. */
export const linkTargetText = (t: Translator) =>
  ({
    target: t('content.navigation.target'),
    choose: t('content.navigation.choose'),
    otherSite: t('content.navigation.otherSite'),
    url: t('content.navigation.url'),
    urlHint: t('content.navigation.urlHint'),
    option: String(t.raw('content.navigation.option')),
    hidden: String(t.raw('content.navigation.optionHidden')),
    open: t('content.navigation.openPages'),
    clear: t('content.navigation.clearTarget'),
  }) satisfies LinkTargetText;
