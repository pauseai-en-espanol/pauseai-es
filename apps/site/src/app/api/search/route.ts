import { ORIGINAL_LANGUAGE, TRANSLATION_LANGUAGES } from '@backoffice/domain/languages';
import { z } from 'zod';

import { shownLanguage } from '@/content/shown-language';
import { wordsIn } from '@/i18n';
import { quickSearch } from '@/search/quick';
import { LONGEST_QUERY } from '@/search/search';

const ASKED = z
  .object({
    query: z.string().max(LONGEST_QUERY),
    language: z.enum([ORIGINAL_LANGUAGE, ...TRANSLATION_LANGUAGES]),
  })
  .strict();

/**
 * What is found while somebody types (content spec §6). What they look for comes in the body, which no log has, and is
 * kept nowhere.
 */
export const POST = async (request: Request): Promise<Response> => {
  const asked = ASKED.safeParse(await request.json().catch(() => undefined));
  if (!asked.success) {
    return Response.json({ error: 'invalid' }, { status: 400 });
  }
  const language = await shownLanguage(asked.data.language);
  const found = await quickSearch(asked.data.query, language, wordsIn(language));
  return Response.json(found ?? { total: 0, groups: [] }, {
    headers: { 'cache-control': 'no-store' },
  });
};
