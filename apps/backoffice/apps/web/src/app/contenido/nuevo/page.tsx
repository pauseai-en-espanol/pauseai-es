import type { Metadata } from 'next';

import { isTranslationLanguage, type TranslationLanguage } from '@backoffice/domain/languages';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { ContentEditor } from '@/content/ContentEditor';
import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import {
  canTranslate,
  getContentItem,
  getRevision,
  getSiteAround,
  getTranslatedSection,
} from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { canWriteContent } from '@/content/roles';
import { contentText } from '@/content/text';
import { languageName } from '@/content/translation-text';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

type Query = Promise<Record<string, string | string[] | undefined>>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

const titleOf = ({ tipo, idioma }: Awaited<Query>): string =>
  isTranslationLanguage(idioma)
    ? t('content.translation.newTitle', { language: languageName(t, idioma) })
    : t(tipo === 'duda' ? 'content.doubts.newTitle' : 'content.editor.newTitle');

export const generateMetadata = async ({
  searchParams,
}: {
  searchParams: Query;
}): Promise<Metadata> => ({ title: titleOf(await searchParams) });

/** The translation of `id` to a language it hasn't (ADR-0005 of the repository), written over its text in Spanish. */
const NewTranslation = async ({ id, language }: { id: string; language: TranslationLanguage }) => {
  const item = await getContentItem(id);
  if (isUnavailable(item)) {
    return <ContentUnavailable />;
  }
  const there = item.translations.find((one) => one.language === language);
  if (there) {
    redirect(`/contenido/${there.id}`);
  }
  if (item.original !== null || item.kind === 'article') {
    notFound();
  }
  const { publishedRevisionId: shown, draft } = item;
  const [around, current, section, translates] = await Promise.all([
    getSiteAround(),
    // What the site shows is what there is to translate; its draft, while it shows none.
    shown === null || shown === draft.id ? draft : getRevision(id, shown),
    getTranslatedSection(item.path, language),
    canTranslate(),
  ]);
  if (isUnavailable(current)) {
    return <ContentUnavailable />;
  }
  return (
    <Announcer>
      <p>
        <Link href={`/contenido/${id}#idiomas`} className={styles.link}>
          ← {draft.title}
        </Link>
      </p>
      <h1 className={styles.h1}>
        {t('content.translation.newTitle', { language: languageName(t, language) })}
      </h1>
      <ContentEditor
        kind={item.kind}
        item={null}
        translation={{
          language,
          original: { id, path: item.path, current },
          madeFrom: null,
          section,
          translates,
        }}
        around={around}
        text={contentText(t)}
        siteText={navigationText(t)}
      />
    </Announcer>
  );
};

/**
 * Something new (content spec, step C2 and §3d), its address and its first revision: a page, or a doubt (`tipo=duda`)
 * from the page that will show it (`pagina`); or the translation of one there is (`traduce`) to a language (`idioma`).
 */
const NewContentPage = async ({ searchParams }: { searchParams: Query }) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const query = await searchParams;
  const { tipo, pagina, traduce, idioma } = query;
  if (typeof traduce === 'string') {
    if (!UUID.test(traduce) || !isTranslationLanguage(idioma)) {
      notFound();
    }
    return (
      <AppShell me={me}>
        <NewTranslation id={traduce} language={idioma} />
      </AppShell>
    );
  }
  const kind = tipo === 'duda' ? 'doubt' : 'page';
  const around = await getSiteAround();
  const back = (
    <p>
      <Link href="/contenido" className={styles.link}>
        {t('content.editor.back')}
      </Link>
    </p>
  );
  const hasThemes = around.doubtPages.some(({ themes }) => themes.length > 0);
  return (
    <AppShell me={me}>
      <Announcer>
        {back}
        <h1 className={styles.h1}>{titleOf(query)}</h1>
        {kind === 'doubt' && !hasThemes ? (
          <p className={styles.text}>{t('content.doubts.noPage')}</p>
        ) : (
          <ContentEditor
            kind={kind}
            item={null}
            doubtPageId={typeof pagina === 'string' ? pagina : undefined}
            around={around}
            text={contentText(t)}
            siteText={navigationText(t)}
          />
        )}
      </Announcer>
    </AppShell>
  );
};

export default NewContentPage;
