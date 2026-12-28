import type { ContentProblem } from '@backoffice/domain/content';
import type { Translator } from '@backoffice/i18n/messages';

import { fill } from '@/fill';
import { onboardingErrors } from '@/onboarding/text';

/**
 * Every word the content's client components use, built once by the server page. Those with values of their own keep
 * their `{name}` placeholders, which the components fill (fill.ts); the body's help is raw, since it shows the blocks'
 * own braces as written.
 */
export const contentText = (t: Translator) => {
  const raw = (key: Parameters<Translator['raw']>[0]) => String(t.raw(key));
  return {
    editor: {
      path: t('content.editor.path'),
      pathHint: t('content.editor.pathHint'),
      titleLabel: t('content.editor.titleLabel'),
      description: t('content.editor.description'),
      descriptionHint: t('content.editor.descriptionHint'),
      body: t('content.editor.body'),
      bodyHint: raw('content.editor.bodyHint'),
      preview: t('content.editor.preview'),
      previewEmpty: t('content.editor.previewEmpty'),
      save: t('content.editor.save'),
      create: t('content.editor.create'),
      saved: t('content.editor.saved'),
      created: t('content.editor.created'),
      problems: t('content.editor.problems'),
      pathMissing: t('content.editor.pathMissing'),
      pathInvalid: t('content.editor.pathInvalid'),
      titleMissing: t('content.editor.titleMissing'),
      unsaved: t('content.editor.unsaved'),
    },
    views: {
      label: t('content.views.label'),
      texto: t('content.views.text'),
      previa: t('content.views.preview'),
      cambios: raw('content.views.changes'),
    },
    changes: {
      heading: t('content.changes.heading'),
      title: t('content.changes.title'),
      description: t('content.changes.description'),
      under: raw('content.changes.under'),
      start: t('content.changes.start'),
      intro: t('content.changes.intro'),
      none: t('content.changes.none'),
      removed: t('content.changes.removed'),
      added: t('content.changes.added'),
      label: t('content.changes.label'),
    },
    problem: {
      html: raw('content.problem.html'),
      unknownBlock: raw('content.problem.unknownBlock'),
      blockForm: raw('content.problem.blockForm'),
      blockAttribute: raw('content.problem.blockAttribute'),
      image: raw('content.problem.image'),
    },
    blocks: {
      siteName: t('content.navigation.site.home'),
      joinForm: t('content.blocks.joinForm'),
      video: t('content.blocks.video'),
      image: raw('content.blocks.image'),
      quoteSource: raw('content.blocks.quoteSource'),
      subpages: t('content.blocks.subpages'),
      section: {
        title: t('content.blocks.section.title'),
        hint: t('content.blocks.section.hint'),
        up: raw('content.blocks.section.up'),
        down: raw('content.blocks.section.down'),
        moved: raw('content.blocks.section.moved'),
        hidden: t('content.blocks.section.hidden'),
      },
    },
    publish: {
      publishDraft: t('content.publish.publishDraft'),
      publishThis: t('content.revisions.publishThis'),
      withdraw: t('content.publish.withdraw'),
      published: t('content.publish.published'),
      withdrawn: t('content.publish.withdrawn'),
    },
    errors: {
      ...onboardingErrors(t),
      taken: t('content.editor.pathTaken'),
      happenedOn: t('content.editor.dayInFuture'),
      path: t('content.editor.pathInvalid'),
      title: t('content.editor.titleMissing'),
      pageThere: t('content.editor.pageThere'),
      noPage: t('content.editor.noPage'),
      redirected: t('content.editor.redirected'),
    },
    move: {
      title: t('content.move.title'),
      label: t('content.move.label'),
      hint: t('content.move.hint'),
      submit: t('content.move.submit'),
      moved: t('content.move.moved'),
    },
    redirects: {
      fromLabel: t('content.redirects.fromLabel'),
      fromHint: t('content.redirects.fromHint'),
      toLabel: t('content.redirects.toLabel'),
      toHint: t('content.redirects.toHint'),
      add: t('content.redirects.add'),
      submit: t('content.redirects.submit'),
      added: t('content.redirects.added'),
      remove: t('content.redirects.remove'),
      removeLabel: raw('content.redirects.removeLabel'),
      removed: t('content.redirects.removed'),
      taken: t('content.redirects.taken'),
    },
  };
};

export type ContentText = ReturnType<typeof contentText>;

/** A problem of a body (content spec §4), in the words the editor shows it. */
export const problemText = (problem: ContentProblem, words: ContentText['problem']): string =>
  fill(words[problem.kind], {
    line: String(problem.line),
    name: 'name' in problem ? problem.name : '',
    attribute: 'attribute' in problem ? problem.attribute : '',
  });
