'use client';

import type { Authorship } from '@backoffice/domain/authorship';
import type { FeedKind } from '@backoffice/domain/feeds';
import type { SiteHome } from '@backoffice/domain/home';
import type { PageCover } from '@backoffice/domain/images';
import type { TranslationLanguage } from '@backoffice/domain/languages';
import type { SiteNavigation } from '@backoffice/domain/navigation';
import type { PageTexts, UnderTheme } from '@backoffice/domain/section-pages';

import { MAX_IMAGE_BYTES } from '@backoffice/domain/images';

import { read, send, sendFile, type WriteAnswer } from '@/write';

import { parseRevision, type Revision } from './types';

/** The content's calls to the API from the browser (docs/spec/staff-api.md, M7), through write.ts. */

export interface RevisionFields extends PageTexts, Pick<UnderTheme, 'themeId'> {
  title: string;
  description: string | null;
  descriptionShown: boolean;
  findable: boolean;
  body: string;
  happenedOn: string | null;
  byline: string | null;
  cover: PageCover | null;
  authorship: Authorship;
  /** A translation's: the version of its original it's made from; the same as before where it isn't said. */
  translatedFrom?: string;
}

/** A new page at `path`, with its first revision. */
export const createContent = (content: RevisionFields & { path: string }) =>
  send('POST', '/api/content', content);

/** A page's translation to a language it hasn't, with its first revision. */
export const createTranslation = (
  original: string,
  translation: RevisionFields & {
    language: TranslationLanguage;
    path: string;
    translatedFrom: string;
  },
) => send('POST', `/api/content/${encodeURIComponent(original)}/translations`, translation);

/** A new revision of an item, which becomes its draft. */
export const saveRevision = (id: string, revision: RevisionFields) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/revisions`, revision);

/** One saved version of an item, in full; none where it can't be read. */
export const readRevision = async (
  id: string,
  revisionId: string,
): Promise<Revision | undefined> => {
  const answer = await read(
    `/api/content/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}`,
  );
  return answer.ok ? parseRevision(answer.body) : undefined;
};

/** The site shows `revisionId` of the item: Publicación and admins. */
export const publishRevision = (id: string, revisionId: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/publish`, { revisionId });

/** The site stops showing the item: Publicación and admins. */
export const withdrawContent = (id: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/withdraw`);

/** Moves the item to `path`; its old address redirects there (step C3c): Publicación and admins. */
export const moveContent = (id: string, path: string) =>
  send('POST', `/api/content/${encodeURIComponent(id)}/move`, { path });

const themesPath = (sectionId: string): string =>
  `/api/sections/${encodeURIComponent(sectionId)}/themes`;

/** A new theme of a section's, for its pages (content spec §3d), after those it has. */
export const addTheme = (sectionId: string, name: string) =>
  send('POST', themesPath(sectionId), { name });

const themePath = (id: string): string => `/api/sections/themes/${encodeURIComponent(id)}`;

/** Its name in every page under it, on the site at once, as its place and its going are: Publicación. */
export const renameTheme = (id: string, name: string) => send('PATCH', themePath(id), { name });

export const orderThemes = (sectionId: string, themes: readonly string[]) =>
  send('PUT', themesPath(sectionId), { themes });

/** Takes it off its section, once no page is under it. */
export const removeTheme = (id: string) => send('DELETE', themePath(id));

/** A redirect from an address the site had to a page's: Publicación and admins. */
export const addRedirect = (from: string, to: string) =>
  send('POST', '/api/redirects', { from, to });

/** Removes a redirect: Publicación and admins. */
export const removeRedirect = (id: string) =>
  send('DELETE', `/api/redirects/${encodeURIComponent(id)}`);

/** The site is offered in a language besides Spanish, or isn't any more: Publicación. */
export const showLanguage = (language: TranslationLanguage, shown: boolean) =>
  send('PUT', `/api/languages/${language}`, { shown });

/**
 * What the site says besides its pages, in a language: `was`, each text's translation as it was read, so nobody else's
 * is lost. `published`, the site says so at once: Publicación.
 */
export const saveShortTexts = (
  language: TranslationLanguage,
  texts: readonly { spanish: string; text: string; was: string }[],
  published: boolean,
) => send('PUT', `/api/languages/${language}/texts`, { texts, published });

/** A version of the menu, the footer and the channels, which becomes the draft (content spec §3b). */
export const saveNavigation = (document: SiteNavigation) =>
  send('POST', '/api/navigation/revisions', { document });

/** The site shows that version of them: Publicación. */
export const publishNavigation = (revisionId: string) =>
  send('POST', '/api/navigation/publish', { revisionId });

/** A version of the home page, which becomes the draft (content spec §3c). */
export const saveHome = (document: SiteHome) => send('POST', '/api/home/revisions', { document });

/** The site shows that version of it: Publicación. */
export const publishHome = (revisionId: string) =>
  send('POST', '/api/home/publish', { revisionId });

export interface FeedFields {
  kind: FeedKind;
  name: string;
  url: string;
  sourceUrl: string;
}

/** The feeds at an address, to choose from. Every write of a feed's is Publicación's. */
export const findFeeds = (address: string) => send('POST', '/api/feeds/find', { address });

export const addFeed = (feed: FeedFields) => send('POST', '/api/feeds', feed);

const feedPath = (id: string): string => `/api/feeds/${encodeURIComponent(id)}`;

export const renameFeed = (id: string, name: string) => send('PATCH', feedPath(id), { name });

export const removeFeed = (id: string) => send('DELETE', feedPath(id));

/** Reads it now instead of when it's due. */
export const readFeed = (id: string) => send('POST', `${feedPath(id)}/read`);

/** Keeps one of a feed's things off the site, or lets it back. */
export const hideFeedItem = (id: string, hidden: boolean) =>
  send('POST', `/api/feeds/items/${encodeURIComponent(id)}/${hidden ? 'hide' : 'show'}`);

/** Whose a picture is, as it's read beside it, and where to find them; both empty, it isn't said. */
interface CreditSaid {
  text: string;
  url: string;
}

/** A picture for the library, with what is seen in it; one too big is refused here, before a byte is sent. */
export const addImage = (file: File, alt: string, credit: CreditSaid): Promise<WriteAnswer> =>
  file.size > MAX_IMAGE_BYTES
    ? Promise.resolve({ ok: false, status: 413, error: 'tooLarge', body: {} })
    : sendFile('/api/images', file, {
        'x-image-alt': encodeURIComponent(alt),
        'x-image-credit': encodeURIComponent(credit.text),
        'x-image-credit-url': encodeURIComponent(credit.url),
      });

const imagePath = (id: string): string => `/api/images/${encodeURIComponent(id)}`;

export const describeImage = (id: string, alt: string, credit: CreditSaid) =>
  send('PATCH', imagePath(id), { alt, credit });

/** Deletes it for good, once no page has it. */
export const removeImage = (id: string) => send('DELETE', imagePath(id));

export interface NoticeFields {
  text: string;
  pageId: string | null;
  url: string | null;
  startsAt: string;
  endsAt: string | null;
}

/** A line over the site's menu, from its start to its end: Publicación. */
export const addNotice = (notice: NoticeFields) => send('POST', '/api/notices', notice);

export const changeNotice = (id: string, notice: NoticeFields) =>
  send('PUT', `/api/notices/${encodeURIComponent(id)}`, notice);

/** Off the site now, or never on it if it hadn't started. */
export const endNotice = (id: string) => send('POST', `/api/notices/${encodeURIComponent(id)}/end`);
