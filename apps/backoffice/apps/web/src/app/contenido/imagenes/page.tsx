import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getLibrary } from '@/content/data';
import { ImageLibraryList } from '@/content/ImageLibraryList';
import * as look from '@/content/images-styles';
import { imagesText } from '@/content/images-text';
import { ImageUploader } from '@/content/ImageUploader';
import { canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.images.title') };

/**
 * Imágenes (content spec §3): the library of the site's pictures, for Redacción and Publicación: each with what is seen
 * in it and where it is, more of them added, and those nothing has deleted.
 */
const ImagesPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const library = await getLibrary();
  if (isUnavailable(library)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = imagesText(t);
  return (
    <AppShell me={me}>
      <Announcer>
        <h1 className={styles.h1}>{t('content.images.title')}</h1>
        <p className={styles.text}>{t('content.images.intro')}</p>
        {library.on ? (
          <ImageUploader text={text} />
        ) : (
          <p className={styles.notice}>{t('content.images.off')}</p>
        )}
        {library.images.length === 0 ? (
          <p className={look.library}>{t('content.images.empty')}</p>
        ) : (
          <ImageLibraryList images={library.images} text={text} />
        )}
      </Announcer>
    </AppShell>
  );
};

export default ImagesPage;
