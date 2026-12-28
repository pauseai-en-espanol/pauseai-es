import type { Translator } from '@backoffice/i18n/messages';

import { onboardingErrors } from '@/onboarding/text';

/** The words of a page's themes (content spec §3d); those with values of their own keep their `{name}`, for fill.ts. */
export const themesText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    none: t('content.themes.none'),
    one: t('content.themes.one'),
    many: raw('content.themes.many'),
    up: raw('content.themes.up'),
    down: raw('content.themes.down'),
    moved: raw('content.themes.moved'),
    rename: t('content.themes.rename'),
    renameNamed: raw('content.themes.renameNamed'),
    nameLabel: t('content.themes.nameLabel'),
    save: t('content.themes.save'),
    cancel: t('content.themes.cancel'),
    renamed: t('content.themes.renamed'),
    remove: t('content.themes.remove'),
    removeNamed: raw('content.themes.removeNamed'),
    removeQuestion: raw('content.themes.removeQuestion'),
    removeYes: t('content.themes.removeYes'),
    removed: t('content.themes.removed'),
    add: t('content.themes.add'),
    addSubmit: t('content.themes.addSubmit'),
    added: t('content.themes.added'),
    empty: t('content.themes.empty'),
    errors: {
      ...onboardingErrors(t),
      taken: t('content.themes.errors.taken'),
      themeUsed: t('content.themes.errors.used'),
      notFound: t('content.themes.errors.gone'),
      invalid: t('content.themes.errors.invalid'),
    },
  };
};

export type ThemesText = ReturnType<typeof themesText>;
