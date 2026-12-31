import { siteLanguages } from '@/backoffice/client';
import { shownLanguage } from '@/content/shown-language';
import { homeIn, SITE_LANGUAGES } from '@/languages';
import { LanguageMenu } from '@/ui/LanguageMenu';

/** The home page is in every language there is. Rendered on each visit, as it is. */
export const dynamic = 'force-dynamic';

const HomeLanguages = async ({ params }: { params: Promise<{ lang: string }> }) => (
  <LanguageMenu
    language={await shownLanguage((await params).lang)}
    offered={await siteLanguages()}
    versions={Object.fromEntries(SITE_LANGUAGES.map((one) => [one, homeIn(one)]))}
  />
);

export default HomeLanguages;
