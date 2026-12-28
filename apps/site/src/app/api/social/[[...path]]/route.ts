import { publishedContent, publishedIndex, SITE_PATH, siteHome } from '@/backoffice/client';
import { sectionOf } from '@/content/section';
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
      look: 'home',
      path,
      kicker: t('social.home'),
      title: (await siteHome()).title,
    });
  }
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  if (!content) {
    return new Response(null, { status: 404 });
  }
  const section = sectionOf(path, await publishedIndex('page'));
  return renderCard({
    look: path.startsWith('/riesgos/') ? 'risk' : 'page',
    path,
    kicker: section?.title ?? t(content.kind === 'article' ? 'content.article' : 'content.page'),
    title: content.title,
  });
};
