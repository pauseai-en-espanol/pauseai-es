import type { getTranslator } from '@backoffice/i18n/messages';

import { onboardingErrors } from '../text';

type Translator = ReturnType<typeof getTranslator>;

/**
 * Every word Correos hands its client components, built once by the server page. Those that show a placeholder as
 * written ("{nombre}") are raw, never formatted; those with values of their own keep their `{name}` placeholders, which
 * the components fill (fill.ts).
 */
export const mailingText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    subject: t('mailings.subject'),
    body: t('mailings.body'),
    bodyHint: raw('mailings.bodyHint'),
    bodyNameless: t('mailings.bodyNameless'),
    bodyNamelessHint: raw('mailings.bodyNamelessHint'),
    replyTo: t('mailings.replyTo'),
    /** "Si lo dejas vacío, a la de Ajustes: {address}." */
    replyToDefault: raw('mailings.replyToDefault'),
    replyToNone: t('mailings.replyToNone'),
    subjectMissing: t('mailings.subjectMissing'),
    bodyMissing: t('mailings.bodyMissing'),
    problems: t('mailings.problems'),
    problem: {
      unknown: raw('mailings.problem.unknown'),
      brace: raw('mailings.problem.brace'),
      namelessNames: raw('mailings.problem.namelessNames'),
      namelessUnneeded: raw('mailings.problem.namelessUnneeded'),
      subject: t('mailings.problem.subject'),
    },
    save: t('mailings.save'),
    saved: t('mailings.saved'),
    created: t('mailings.created'),
    /** "Cómo lo leerá {name}" */
    preview: raw('mailings.preview'),
    previewNameless: t('mailings.previewNameless'),
    exampleName: t('messageTemplates.exampleName'),
    test: t('mailings.test'),
    testHint: t('mailings.testHint'),
    testDone: t('mailings.testDone'),
    delete: t('mailings.delete'),
    deleteQuestion: t('mailings.deleteQuestion'),
    deleteDone: t('mailings.deleteDone'),
    sendDone: t('mailings.sendDone'),
    stop: t('mailings.stop'),
    stopQuestion: t('mailings.stopQuestion'),
    stopDone: t('mailings.stopDone'),
    confirm: t('team.confirm'),
    cancel: t('person.cancel'),
    errors: {
      ...onboardingErrors(t),
      notDraft: t('mailings.errors.notDraft'),
      changed: t('mailings.errors.changed'),
      nobody: t('mailings.errors.nobody'),
      tooMany: t('mailings.errors.tooMany'),
      notSending: t('mailings.errors.notSending'),
      mail: t('mailings.errors.mail'),
      invalidBody: t('mailings.errors.invalidBody'),
    },
  };
};

export type MailingText = ReturnType<typeof mailingText>;
