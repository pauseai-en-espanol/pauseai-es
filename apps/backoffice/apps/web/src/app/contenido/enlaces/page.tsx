import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import type { GonePlace } from '@/content/types';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getGoneLinks } from '@/content/data';
import { readableAddress } from '@/content/readable-address';
import { canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { formatDay, formatInstant, formatMadridDay } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.goneLinks.title') };

/** Where it's mended: a page or a doubt, Portada, or Menú y pie. */
const placeOf = (place: GonePlace): { href: string; name: string } => {
  switch (place.in) {
    case 'page':
      return { href: `/contenido/${place.id}`, name: place.title };
    case 'home':
      return { href: '/contenido/portada', name: t('content.goneLinks.home') };
    case 'menu':
      return { href: '/contenido/menu', name: t('content.goneLinks.menu') };
  }
};

/**
 * Enlaces rotos (content spec §4): the links of what the site shows to other sites that lead nowhere any more, as the
 * nightly look found them, each with where it is. Redacción and Publicación; anyone else learns whom to ask.
 */
const GoneLinksPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const found = await getGoneLinks();
  if (isUnavailable(found)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const { checkedAt, links } = found;
  return (
    <AppShell me={me}>
      <p>
        <Link href="/contenido" className={styles.link}>
          {t('content.goneLinks.back')}
        </Link>
      </p>
      <h1 className={styles.h1}>{t('content.goneLinks.title')}</h1>
      <p className={styles.text}>{t('content.goneLinks.intro')}</p>
      <p className={styles.hint}>
        {checkedAt === null
          ? t('content.goneLinks.never')
          : t('content.goneLinks.checkedAt', { when: formatInstant(checkedAt) })}
      </p>
      {checkedAt !== null && links.length === 0 ? (
        <p className={styles.text}>{t('content.goneLinks.empty')}</p>
      ) : null}
      {links.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('content.goneLinks.places')}</th>
                <th scope="col">{t('content.goneLinks.link')}</th>
                <th scope="col">{t('content.goneLinks.since')}</th>
              </tr>
            </thead>
            <tbody>
              {links.flatMap(({ url, since, places }) =>
                places.map((place) => {
                  const { href, name } = placeOf(place);
                  return (
                    <tr key={`${url} ${href}`}>
                      <th scope="row">
                        <Link href={href} className={styles.link}>
                          {name}
                        </Link>
                        {place.mended ? ` (${t('content.goneLinks.mended')})` : null}
                      </th>
                      <td className={styles.breakAnywhere}>
                        <a href={url} className={styles.link} target="_blank" rel="noreferrer">
                          {readableAddress(url)}
                        </a>
                      </td>
                      <td>{formatDay(formatMadridDay(since), 'medium')}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </AppShell>
  );
};

export default GoneLinksPage;
