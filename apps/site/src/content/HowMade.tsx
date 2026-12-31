import type { Authorship, TranslatedBy, WrittenBy } from '@backoffice/domain/authorship';

import { Made } from '@pauseai-es/site-ui/Made';

import type { Words } from '@/i18n';

/** How a page's text was made (content spec §3e), in the site's words. */
export const HowMade = ({ authorship, t }: { authorship: Authorship; t: Words }) => {
  const written = (by: WrittenBy): string => t(`made.written.${by}`);
  const translated = (by: TranslatedBy): string => t(`made.translated.${by}`);
  return (
    <Made
      authorship={authorship}
      words={{
        written: {
          people: written('people'),
          people_with_ai: written('people_with_ai'),
          ai_reviewed: written('ai_reviewed'),
          ai: written('ai'),
        },
        translated: {
          people: translated('people'),
          ai_reviewed: translated('ai_reviewed'),
          ai: translated('ai'),
        },
      }}
    />
  );
};
