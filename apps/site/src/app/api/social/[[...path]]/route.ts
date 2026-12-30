import {
  publishedContent,
  publishedIndex,
  SITE_PATH,
  siteHome,
  siteImage,
} from '@/backoffice/client';
import { coversOf, sectionOf } from '@/content/section';
import { t } from '@/i18n';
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
  if (path === '/') {
    return renderCard({
      isHome: true,
      kicker: t('social.home'),
      title: (await siteHome()).title,
      read: siteImage,
    });
  }
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  if (!content) {
    return new Response(null, { status: 404 });
  }
  const pages = await publishedIndex('page');
  const section = sectionOf(path, pages);
  return renderCard({
    kicker: section?.title ?? t(content.kind === 'article' ? 'content.article' : 'content.page'),
    title: content.title,
    covers: coversOf(content, pages),
    read: siteImage,
  });
};
