import type { Metadata } from 'next';

import { isTranslationLanguage } from '@backoffice/domain/languages';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { canTranslate, getOfferedLanguages, getShortTexts } from '@/content/data';
import { canPublish, canWriteContent } from '@/content/roles';
import { textGroups } from '@/content/short-texts';
import { ShortTextsEditor } from '@/content/ShortTextsEditor';
import { languageName, shortTextsText } from '@/content/translation-text';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

interface Props {
  params: Promise<{ language: string }>;
}

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { language } = await params;
  return isTranslationLanguage(language)
    ? { title: t('content.languages.texts.title', { language: languageName(t, language) }) }
    : {};
};

/**
 * What the site says besides its pages, in one of its languages (ADR-0005 of the repository): the menu, the footer, the
 * home page, the notices, the themes and what is seen in the pictures. Redacción writes it; Publicación publishes it.
 */
const ShortTextsPage = async ({ params }: Props) => {
  const me = await requireStaff();
  const { language } = await params;
  if (!isTranslationLanguage(language)) {
    notFound();
  }
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [texts, offered, translates] = await Promise.all([
    getShortTexts(language),
    getOfferedLanguages(),
    canTranslate(),
  ]);
  if (isUnavailable(texts) || isUnavailable(offered)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const name = { language: languageName(t, language) };
  const isShown = offered.some((one) => one.language === language && one.shown);
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link href="/contenido/idiomas" className={styles.link}>
            {t('content.languages.texts.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>{t('content.languages.texts.title', name)}</h1>
        <p className={styles.text}>{t('content.languages.texts.intro')}</p>
        <p className={styles.text}>{t('content.languages.texts.whole')}</p>
        {isShown ? null : (
          <p className={styles.notice}>{t('content.languages.texts.notShown', name)}</p>
        )}
        <ShortTextsEditor
          language={language}
          groups={textGroups(texts)}
          canPublish={canPublish(me)}
          translates={translates}
          text={shortTextsText(t)}
        />
      </Announcer>
    </AppShell>
  );
};

export default ShortTextsPage;
