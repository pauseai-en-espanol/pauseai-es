import { publishedContent, publishedIndex, SITE_PATH, siteImage } from '@/backoffice/client';
import { homeReadIn } from '@/content/home';
import { asReadIn } from '@/content/in-language';
import { coversOf, sectionOf } from '@/content/section';
import { wordsIn } from '@/i18n';
import { homeLanguage } from '@/languages';
import { renderCard } from '@/social/render';

/**
 * A page's card for social networks (src/social), at its own address under this one. A route of its own because an
 * image file can't sit under the content pages' catch-all route. What isn't published has none.
 */
export const dynamic = 'force-dynamic';

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ path?: string[] }> },
): Promise<Response> => {
  const path = `/${((await params).path ?? []).join('/')}`;
  const home = homeLanguage(path);
  if (home) {
    return renderCard({
      isHome: true,
      kicker: wordsIn(home)('social.home'),
      title: (await homeReadIn(home)).title,
      read: siteImage,
    });
  }
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  if (!content) {
    return new Response(null, { status: 404 });
  }
  const { language, originalPath } = content;
  const original = originalPath ?? path;
  const pages = asReadIn(await publishedIndex('page'), language);
  const section = sectionOf(original, pages);
  const t = wordsIn(language);
  return renderCard({
    kicker: section?.title ?? t(content.kind === 'article' ? 'content.article' : 'content.page'),
    title: content.title,
    covers: coversOf({ ...content, original }, pages),
    read: siteImage,
  });
};
