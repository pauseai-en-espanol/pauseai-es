import type { Metadata } from 'next';

import { indexOf, isToLookThrough, plainText, usesBlock } from '@backoffice/domain/content';
import { byTheme } from '@backoffice/domain/doubts';
import { SiteDoubt } from '@pauseai-es/site-ui/Doubt';
import { hasOpening } from '@pauseai-es/site-ui/layers';
import { textLink } from '@pauseai-es/site-ui/look';
import { SitePage } from '@pauseai-es/site-ui/Page';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import {
  publishedContent,
  publishedDoubts,
  publishedDoubtsOf,
  publishedIndex,
  redirectFrom,
  SITE_PATH,
} from '@/backoffice/client';
import { Body } from '@/content/Body';
import { bodyDraw, contentLink } from '@/content/draw';
import { HowMade } from '@/content/HowMade';
import { coversOf, pagesUnder, sectionOf } from '@/content/section';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';

/**
 * A page, an article or a doubt from the backoffice, at its address (content spec §6). Rendered when first asked for and kept
 * until the backoffice says it changed, or an hour passes; an address that isn't the site's form is a 404 without
 * asking. An address the site had redirects, permanently, to where its page is now (content spec §3).
 */
export const revalidate = 3600;
export const generateStaticParams = (): { path: string[] }[] => [];

interface Props {
  params: Promise<{ path: string[] }>;
}

const pathOf = async (params: Props['params']): Promise<string> =>
  `/${(await params).path.join('/')}`;

/** The start of a doubt's answer, for a search engine or a card: up to a word's end. */
const opening = (answer: string): string => {
  const text = plainText(answer);
  return text.length <= 160 ? text : `${text.slice(0, 159).replace(/\s+\S*$/u, '')}…`;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const path = await pathOf(params);
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  return content
    ? {
        ...shared({
          path,
          title: content.title,
          description: content.doubt ? opening(content.doubt.answer) : content.description,
          version: content.publishedAt,
          article: content.kind === 'article',
          covers: coversOf(content, await publishedIndex('page')),
        }),
        title: content.title,
      }
    : {};
};

const day = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' });

const ContentPage = async ({ params }: Props) => {
  const path = await pathOf(params);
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
  const pages = await publishedIndex('page');
  const section = sectionOf(path, pages);
  const { doubt } = content;
  if (doubt) {
    const doubts = await publishedDoubts();
    const page = doubts.find((one) => one.path === path)?.page;
    const others = byTheme(
      doubts.filter((one) => one.page === page && one.theme === doubt.theme && one.path !== path),
    ).flatMap((group) => group.doubts);
    return (
      <SitePage
        label={
          section ? (
            <>
              <Link href={section.path} className={textLink}>
                {section.title}
              </Link>
              {' · '}
              {doubt.theme}
            </>
          ) : (
            doubt.theme
          )
        }
        title={content.title}
        lead={doubt.claim === null ? null : t('doubts.said', { claim: doubt.claim })}
        made={<HowMade authorship={content.authorship} />}
      >
        <SiteDoubt
          doubt={doubt}
          body={content.body}
          anchors
          draw={bodyDraw({ images: content.images })}
          others={others.map((other) => ({
            path: other.path,
            link: (
              <Link href={other.path} className={textLink}>
                {other.title}
              </Link>
            ),
          }))}
          all={
            section ? (
              <Link href={section.path} className={textLink}>
                {t('doubts.back')}
              </Link>
            ) : null
          }
          words={{
            sources: t('doubts.sources'),
            others: t('doubts.others', { theme: doubt.theme }),
          }}
        />
      </SitePage>
    );
  }
  const hasDoubts = usesBlock(content.body, 'dudas');
  return (
    <SitePage
      label={
        section ? (
          <Link href={section.path} className={textLink}>
            {section.title}
          </Link>
        ) : article ? (
          t('content.article')
        ) : null
      }
      wide={isToLookThrough(content.body)}
      index={{ title: t('content.index'), sections: indexOf(content.body), link: contentLink }}
      title={content.title}
      lead={content.descriptionShown ? content.description : null}
      meta={
        article && (content.happenedOn || content.byline) ? (
          <>
            {content.happenedOn ? (
              <time dateTime={content.happenedOn}>
                {day.format(new Date(`${content.happenedOn}T12:00:00Z`))}
              </time>
            ) : null}
            {content.happenedOn && content.byline ? ' · ' : null}
            {content.byline ? t('content.byline', { byline: content.byline }) : null}
          </>
        ) : null
      }
      made={<HowMade authorship={content.authorship} />}
      opening={
        hasOpening(content.body) ? (
          <Body body={content.body} part="opening" images={content.images} />
        ) : null
      }
    >
      <Body
        body={content.body}
        part="rest"
        images={content.images}
        subpages={pagesUnder(path, pages)}
        doubts={hasDoubts ? await publishedDoubtsOf(path) : []}
      />
    </SitePage>
  );
};

export default ContentPage;
