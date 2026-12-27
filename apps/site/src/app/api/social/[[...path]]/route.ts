import { publishedContent, SITE_PATH } from '@/backoffice/client';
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
    return renderCard({ look: 'home', path, kicker: t('social.home'), title: t('home.title') });
  }
  if (path === '/riesgos') {
    return renderCard({ look: 'page', path, kicker: t('social.home'), title: t('risks.shared') });
  }
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  if (!content) {
    return new Response(null, { status: 404 });
  }
  const section = sectionOf(content);
  return renderCard({
    look: section === 'risk' ? 'risk' : 'page',
    path,
    kicker: t(`content.${section}`),
    title: content.title,
  });
};
