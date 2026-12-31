import type { Metadata } from 'next';

import { indexOf, isToLookThrough, plainText, usesBlock } from '@backoffice/domain/content';
import { byTheme } from '@backoffice/domain/doubts';
import { sayTheme } from '@backoffice/domain/short-texts';
import { SiteDoubt } from '@pauseai-es/site-ui/Doubt';
import { hasOpening } from '@pauseai-es/site-ui/layers';
import { textLink } from '@pauseai-es/site-ui/look';
import { SitePage } from '@pauseai-es/site-ui/Page';
import { css } from '@styled-system/css';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import {
  type PublishedContent,
  publishedContent,
  publishedDoubts,
  publishedIndex,
  redirectFrom,
  SITE_PATH,
} from '@/backoffice/client';
import { Body } from '@/content/Body';
import { bodyDraw, contentLink } from '@/content/draw';
import { HowMade } from '@/content/HowMade';
import { asReadIn, versionsOf } from '@/content/in-language';
import { type Reading, readingIn } from '@/content/reading';
import { coversOf, pagesUnder, sectionOf } from '@/content/section';
import { pathOf } from '@/content/shown-language';
import { shared } from '@/social/metadata';
import { SiteLink } from '@/ui/SiteLink';

/**
 * A page, an article or a doubt from the backoffice, at its address (content spec §6). Rendered when first asked for and kept
 * until the backoffice says it changed, or an hour passes; an address that isn't the site's form is a 404 without
 * asking. An address the site had redirects, permanently, to where its page is now (content spec §3).
 */
export const revalidate = 3600;
export const generateStaticParams = (): { path: string[] }[] => [];

interface Props {
  params: Promise<{ lang: string; path: string[] }>;
}

const addressIn = async (params: Props['params']): Promise<string> => {
  const { lang, path } = await params;
  return pathOf(lang, path);
};

const behind = css({
  mt: '4',
  maxW: '42rem',
  pl: '4',
  borderLeftWidth: '4px',
  borderLeftStyle: 'solid',
  borderLeftColor: 'brand',
});

/** The start of a doubt's answer, for a search engine or a card: up to a word's end. */
const opening = (answer: string): string => {
  const text = plainText(answer);
  return text.length <= 160 ? text : `${text.slice(0, 159).replace(/\s+\S*$/u, '')}…`;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const path = await addressIn(params);
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  const original = content?.originalPath ?? path;
  return content
    ? {
        ...shared({
          path,
          language: content.language,
          versions: versionsOf(original, await publishedIndex(content.kind)),
          title: content.title,
          description: content.doubt ? opening(content.doubt.answer) : content.description,
          version: content.publishedAt,
          article: content.kind === 'article',
          covers: coversOf(
            { ...content, original },
            asReadIn(await publishedIndex('page'), content.language),
          ),
        }),
        title: content.title,
      }
    : {};
};

const day = (date: string): string =>
  // Only what is in Spanish has a day (content spec §3).
  new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(
    new Date(`${date}T12:00:00Z`),
  );

/** How a text was made; and of a translation whose original says something else by now, that it does. */
const Made = ({
  content: { authorship, isBehind, originalPath },
  reading,
}: {
  content: PublishedContent;
  reading: Reading;
}) => (
  <>
    <HowMade authorship={authorship} t={reading.t} />
    {isBehind && originalPath !== null ? (
      <p className={behind}>
        {reading.t('content.behind')}{' '}
        {/* To the Spanish one itself: SiteLink would lead back here. */}
        <Link href={originalPath} hrefLang="es" className={textLink}>
          {reading.t('content.behindLink')}
        </Link>
      </p>
    ) : null}
  </>
);

const ContentPage = async ({ params }: Props) => {
  const path = await addressIn(params);
  if (!SITE_PATH.test(path)) {
    notFound();
  }
  const content = await publishedContent(path);
  if (!content) {
    const to = await redirectFrom(path);
    if (to) {
      permanentRedirect(to);
    }
    notFound();
  }
  const article = content.kind === 'article';
  const { doubt, language } = content;
  const original = content.originalPath ?? path;
  const pages = asReadIn(await publishedIndex('page'), language);
  const hasDoubts = usesBlock(content.body, 'dudas');
  const doubts = doubt || hasDoubts ? asReadIn(await publishedDoubts(), language) : [];
  const shown = hasDoubts ? doubts.filter(({ page }) => page === original) : [];
  const reading = await readingIn(language, [
    content.body,
    ...(doubt ? [doubt.answer, doubt.sources ?? ''] : []),
    ...shown.map(({ answer }) => answer),
  ]);
  const { t } = reading;
  const section = sectionOf(original, pages);
  const link = (to: { original: string }, words: string) => (
    <SiteLink href={to.original} className={textLink} reading={reading}>
      {words}
    </SiteLink>
  );
  if (doubt) {
    const page = doubts.find((one) => one.original === original)?.page;
    const others = byTheme(
      doubts.filter(
        (one) => one.page === page && one.theme === doubt.theme && one.original !== original,
      ),
    ).flatMap((group) => group.doubts);
    const { theme, language: themeLanguage } = reading.say({ theme: doubt.theme }, sayTheme);
    const themeName = <span lang={themeLanguage}>{theme}</span>;
    return (
      <SitePage
        label={
          section ? (
            <>
              {link(section, section.title)}
              {' · '}
              {themeName}
            </>
          ) : (
            themeName
          )
        }
        title={content.title}
        lead={doubt.claim === null ? null : t('doubts.said', { claim: doubt.claim })}
        made={<Made content={content} reading={reading} />}
      >
        <SiteDoubt
          doubt={doubt}
          body={content.body}
          anchors
          draw={bodyDraw({ images: content.images, reading })}
          others={others.map((other) => ({
            path: other.path,
            link: link(other, other.title),
          }))}
          all={section ? link(section, t('doubts.back')) : null}
          words={{
            sources: t('doubts.sources'),
            others: t('doubts.others', { theme }),
          }}
        />
      </SitePage>
    );
  }
  return (
    <SitePage
      label={section ? link(section, section.title) : article ? t('content.article') : null}
      wide={isToLookThrough(content.body)}
      index={{
        title: t('content.index'),
        sections: indexOf(content.body),
        link: contentLink(reading),
      }}
      title={content.title}
      lead={content.descriptionShown ? content.description : null}
      meta={
        article && (content.happenedOn || content.byline) ? (
          <>
            {content.happenedOn ? (
              <time dateTime={content.happenedOn}>{day(content.happenedOn)}</time>
            ) : null}
            {content.happenedOn && content.byline ? ' · ' : null}
            {content.byline ? t('content.byline', { byline: content.byline }) : null}
          </>
        ) : null
      }
      made={<Made content={content} reading={reading} />}
      opening={
        hasOpening(content.body) ? (
          <Body body={content.body} part="opening" images={content.images} reading={reading} />
        ) : null
      }
    >
      <Body
        body={content.body}
        part="rest"
        images={content.images}
        reading={reading}
        subpages={pagesUnder(original, pages)}
        doubts={shown}
      />
    </SitePage>
  );
};

export default ContentPage;
