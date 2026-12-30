import type { Metadata } from 'next';

import { HomeBlocks } from '@pauseai-es/site-ui/Home';

import { siteHome } from '@/backoffice/client';
import { bodyDraw, contentLink } from '@/content/draw';
import { fromAnyPhoto } from '@/content/first-photo';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';

/**
 * The home page: the backoffice's blocks (content spec §3c), as its editor shows them too (@pauseai-es/site-ui).
 * Rendered on each visit, from answers that are kept: an event is gone once it's over, whether or not anything else
 * changed; and its photos begin with a different one.
 */
export const dynamic = 'force-dynamic';

export const generateMetadata = async (): Promise<Metadata> => {
  const { title, lead } = await siteHome();
  return shared({ path: '/', title, description: lead === '' ? null : lead });
};

const HomePage = async () => {
  const { blocks, feeds, images } = await siteHome();
  return (
    <HomeBlocks
      blocks={fromAnyPhoto(blocks)}
      level={1}
      feeds={feeds}
      now={new Date()}
      words={{
        previous: t('home.previous'),
        next: t('home.next'),
        moreOn: (name) => t('home.moreOn', { name }),
        noPlace: t('home.noPlace'),
        quotes: t('home.quotes'),
        news: t('home.news'),
        events: t('home.events'),
        photos: {
          previous: t('home.photos.previous'),
          next: t('home.photos.next'),
          stop: t('home.photos.stop'),
          play: t('home.photos.play'),
        },
      }}
      draw={{
        link: (href, className, children) =>
          href === null ? children : contentLink(href, className, children),
        item: ({ url }, className, children) => contentLink(url, className, children),
        picture: ({ id, image }) => `/api/feed-image/${id}/${image}`,
        body: bodyDraw({ images }),
      }}
    />
  );
};

export default HomePage;
