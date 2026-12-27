import type { Metadata } from 'next';

import { css } from '@styled-system/css';
import { notFound, permanentRedirect } from 'next/navigation';

import { publishedContent, redirectFrom, SITE_PATH } from '@/backoffice/client';
import { Body } from '@/content/Body';
import { sectionOf } from '@/content/section';
import { t } from '@/i18n';
import { shared } from '@/social/metadata';
import { band, kickerOnInk, sheet, sheetBody } from '@/ui/styles';

/**
 * A page or article from the backoffice, at its address (content spec §6). Rendered when first asked for and kept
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

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const path = await pathOf(params);
  const content = SITE_PATH.test(path) ? await publishedContent(path) : undefined;
  return content
    ? {
        ...shared({
          path,
          title: content.title,
          description: content.description,
          version: content.publishedAt,
          article: content.kind === 'article',
        }),
        title: content.title,
      }
    : {};
};

const styles = {
  lead: css({ mt: '3', maxW: 'prose' }),
  meta: css({ mt: '3', fontSize: '0.9rem' }),
  text: css({ maxW: 'prose' }),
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
  const section = sectionOf(content);
  return (
    <article className={sheet}>
      <header className={band}>
        <p className={kickerOnInk}>{t(`content.${section}`)}</p>
        <h1>{content.title}</h1>
        {content.description ? <p className={styles.lead}>{content.description}</p> : null}
        {article && (content.happenedOn || content.byline) ? (
          <p className={styles.meta}>
            {content.happenedOn ? (
              <time dateTime={content.happenedOn}>
                {day.format(new Date(`${content.happenedOn}T12:00:00Z`))}
              </time>
            ) : null}
            {content.happenedOn && content.byline ? ' · ' : null}
            {content.byline ? t('content.byline', { byline: content.byline }) : null}
          </p>
        ) : null}
      </header>
      <div className={sheetBody}>
        <div className={styles.text}>
          <Body body={content.body} />
        </div>
      </div>
    </article>
  );
};

export default ContentPage;
