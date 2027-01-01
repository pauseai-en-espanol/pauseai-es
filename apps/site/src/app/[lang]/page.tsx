import type { Metadata } from 'next';

import { HomeBlocks, type HomeWords } from '@pauseai-es/site-ui/Home';
import { notFound } from 'next/navigation';

import { siteHome, siteLanguages } from '@/backoffice/client';
import { bodyDraw, contentLink } from '@/content/draw';
import { fromAnyPhoto } from '@/content/first-photo';
import { homeReadIn } from '@/content/home';
import { IN_SPANISH, readingIn } from '@/content/reading';
import { shownLanguage } from '@/content/shown-language';
import { type Words } from '@/i18n';
import { homeIn } from '@/languages';
import { shared } from '@/social/metadata';

/**
 * The home page: the backoffice's blocks (content spec §3c), as its editor shows them too (@pauseai-es/site-ui).
 * Rendered on each visit, from answers that are kept: an event is gone once it's over, whether or not anything else
 * changed; and its photos begin with a different one.
 */
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const language = await shownLanguage((await params).lang);
  const [{ title, lead }, offered] = await Promise.all([homeReadIn(language), siteLanguages()]);
  return shared({
    path: homeIn(language),
    title,
    description: lead === '' ? null : lead,
    language,
    versions: Object.fromEntries((['es', ...offered] as const).map((one) => [one, homeIn(one)])),
  });
};

const homeWords = (t: Words): HomeWords => ({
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
  line: { stop: t('home.line.stop'), play: t('home.line.play') },
});

const HomePage = async ({ params }: Props) => {
  const { lang } = await params;
  const language = await shownLanguage(lang);
  // One the site isn't offered in has no home page.
  if (language !== lang) {
    notFound();
  }
  const [{ blocks, feeds, images }, inSpanish] = await Promise.all([
    homeReadIn(language),
    siteHome(),
  ]);
  const reading = await readingIn(
    language,
    blocks.flatMap((block) => (block.type === 'text' ? [block.body] : [])),
  );
  const link = contentLink(reading);
  return (
    <HomeBlocks
      blocks={fromAnyPhoto(blocks)}
      level={1}
      language={language}
      feeds={feeds}
      now={new Date()}
      words={homeWords(reading.t)}
      inSpanish={{ language: 'es', feeds: inSpanish.feeds, words: homeWords(IN_SPANISH.t) }}
      draw={{
        link: (href, className, children) =>
          href === null ? children : link(href, className, children),
        item: ({ url }, className, children) => link(url, className, children),
        picture: ({ id, image }) => `/api/feed-image/${id}/${image}`,
        body: bodyDraw({ images, reading }),
      }}
    />
  );
};

export default HomePage;
