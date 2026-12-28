import type { Translator } from '@backoffice/i18n/messages';

import { onboardingErrors } from '@/onboarding/text';

/** Every word of Avisos' client components, built once by the server page (as contentText is). */
export const noticeText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    text: t('content.notices.text'),
    textHint: t('content.notices.textHint'),
    link: {
      target: t('content.notices.target'),
      choose: t('content.notices.none'),
      otherSite: t('content.navigation.otherSite'),
      url: t('content.notices.url'),
      urlHint: t('content.navigation.urlHint'),
      option: raw('content.navigation.option'),
      hidden: raw('content.navigation.optionHidden'),
      open: t('content.navigation.openPages'),
      clear: t('content.navigation.clearTarget'),
    },
    startsAt: t('content.notices.startsAt'),
    endsAt: t('content.notices.endsAt'),
    timeHint: t('content.notices.timeHint'),
    endsAtHint: t('content.notices.endsAtHint'),
    add: t('content.notices.add'),
    added: t('content.notices.added'),
    save: t('content.notices.save'),
    saved: t('content.notices.saved'),
    edit: raw('content.notices.edit'),
    editShort: t('content.notices.editShort'),
    cancel: t('content.notices.cancel'),
    end: {
      label: raw('content.notices.endLabel'),
      short: t('content.notices.end'),
      question: t('content.notices.endQuestion'),
      confirm: t('content.notices.endConfirm'),
      done: t('content.notices.ended'),
    },
    textMissing: t('content.notices.textMissing'),
    targetMissing: t('content.notices.targetMissing'),
    startsMissing: t('content.notices.startsMissing'),
    endsBefore: t('content.notices.endsBefore'),
    errors: {
      ...onboardingErrors(t),
      endsAt: t('content.notices.endsBefore'),
      url: t('content.notices.targetMissing'),
      text: t('content.notices.textMissing'),
    },
  };
};

export type NoticeText = ReturnType<typeof noticeText>;
