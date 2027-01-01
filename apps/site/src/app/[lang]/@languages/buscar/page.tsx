import { SEARCH_PATHS } from '@backoffice/domain/languages';

import { siteLanguages } from '@/backoffice/client';
import { shownLanguage } from '@/content/shown-language';
import { LanguageMenu } from '@/ui/LanguageMenu';

/** The search is in every language there is, without what is looked for: it's in the words of one. */
const SearchLanguages = async ({ params }: { params: Promise<{ lang: string }> }) => (
  <LanguageMenu
    language={await shownLanguage((await params).lang)}
    offered={await siteLanguages()}
    versions={SEARCH_PATHS}
  />
);

export default SearchLanguages;
