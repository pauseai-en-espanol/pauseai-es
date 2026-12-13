import type { Metadata } from 'next';

import { css } from '@styled-system/css';
import { notFound, permanentRedirect } from 'next/navigation';

import { publishedContent, redirectFrom, SITE_PATH } from '@/backoffice/client';
import { Body } from '@/content/Body';
import { t } from '@/i18n';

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
        title: content.title,
        description: content.description ?? undefined,
        alternates: { canonical: path },
        openGraph: {
          title: content.title,
          description: content.description ?? undefined,
          url: path,
        },
      }
    : {};
};

const styles = {
  header: css({ mb: '8' }),
  meta: css({ mt: '2', color: 'muted', fontSize: '0.9rem' }),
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
  return (
    <article>
      <header className={styles.header}>
        <h1>{content.title}</h1>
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
      <Body body={content.body} />
    </article>
  );
};

export default ContentPage;
