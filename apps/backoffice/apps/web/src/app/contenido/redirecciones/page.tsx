import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getRedirects } from '@/content/data';
import { AddRedirect, RemoveRedirect } from '@/content/RedirectForms';
import { canPublish, canWriteContent } from '@/content/roles';
import { contentText } from '@/content/text';
import { isUnavailable } from '@/data';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.redirects.title') };

/**
 * Redirecciones (content spec §3, step C3c): the addresses the site had, each sent on to its page. Redacción reads
 * them; Publicación and admins add and remove them. Moving a page leaves its own.
 */
const RedirectsPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const redirects = await getRedirects();
  if (isUnavailable(redirects)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = contentText(t);
  const publisher = canPublish(me);
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link href="/contenido" className={styles.link}>
            {t('content.redirects.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>{t('content.redirects.title')}</h1>
        <p className={styles.text}>{t('content.redirects.intro')}</p>
        {redirects.length === 0 ? (
          <p className={styles.text}>{t('content.redirects.empty')}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('content.redirects.from')}</th>
                  <th scope="col">{t('content.redirects.to')}</th>
                  <th scope="col">{t('content.redirects.createdAt')}</th>
                  {publisher ? (
                    <th scope="col">
                      <span className={styles.srOnly}>{t('content.redirects.remove')}</span>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {redirects.map((redirect) => (
                  <tr key={redirect.id}>
                    <td>
                      <code>{redirect.from}</code>
                    </td>
                    <td>
                      <code>{redirect.to}</code>
                    </td>
                    <td>{formatInstant(redirect.createdAt)}</td>
                    {publisher ? (
                      <td>
                        <RemoveRedirect id={redirect.id} from={redirect.from} text={text} />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <section aria-labelledby="anadir-redireccion">
          <h2 id="anadir-redireccion" className={styles.h2}>
            {t('content.redirects.add')}
          </h2>
          {publisher ? (
            <AddRedirect text={text} />
          ) : (
            <p className={styles.hint}>{t('content.redirects.onlyPublishers')}</p>
          )}
        </section>
      </Announcer>
    </AppShell>
  );
};

export default RedirectsPage;
