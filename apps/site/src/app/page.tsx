import type { Metadata } from 'next';

import { HomeBlockView } from '@pauseai-es/site-ui/Home';

import { siteHome } from '@/backoffice/client';
import { bodyDraw, contentLink } from '@/content/draw';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';

/**
 * The home page: the backoffice's blocks (content spec §3c), as its editor shows them too (@pauseai-es/site-ui).
 * Rendered on each visit, from answers that are kept: an event is gone once it's over, whether or not anything else
 * changed.
 */
export const dynamic = 'force-dynamic';

export const generateMetadata = async (): Promise<Metadata> => {
  const { title, lead } = await siteHome();
  return shared({ path: '/', title, description: lead === '' ? null : lead });
};

const HomePage = async () => {
  const { blocks, feeds, images } = await siteHome();
  const now = new Date();
  return blocks.map((block, index) => (
    <HomeBlockView
      key={index}
      block={block}
      level={1}
      feeds={feeds}
      now={now}
      words={{
        previous: t('home.previous'),
        next: t('home.next'),
        moreOn: (name) => t('home.moreOn', { name }),
        noPlace: t('home.noPlace'),
        quotes: t('home.quotes'),
        news: t('home.news'),
        events: t('home.events'),
      }}
      draw={{
        link: (href, className, children) =>
          href === null ? children : contentLink(href, className, children),
        item: ({ url }, className, children) => contentLink(url, className, children),
        picture: ({ id, image }) => `/api/feed-image/${id}/${image}`,
        body: bodyDraw({ images }),
      }}
    />
  ));
};

export default HomePage;
