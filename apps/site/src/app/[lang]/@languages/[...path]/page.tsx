import { publishedContent, publishedIndex, SITE_PATH, siteLanguages } from '@/backoffice/client';
import { versionsOf } from '@/content/in-language';
import { pathOf, shownLanguage } from '@/content/shown-language';
import { LanguageMenu } from '@/ui/LanguageMenu';

/** Kept as its page is ([...path]/page.tsx). */
export const revalidate = 3600;
export const generateStaticParams = (): { path: string[] }[] => [];

/** Where the page is in each language; where there's no page, to each one's home page. */
const PageLanguages = async ({ params }: { params: Promise<{ lang: string; path: string[] }> }) => {
  const { lang, path: route } = await params;
  const path = pathOf(lang, route);
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  return (
    <LanguageMenu
      language={await shownLanguage(lang)}
      offered={await siteLanguages()}
      versions={
        content
          ? versionsOf(content.originalPath ?? content.path, await publishedIndex(content.kind))
          : {}
      }
    />
  );
};

export default PageLanguages;
