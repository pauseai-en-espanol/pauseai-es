import type { IndexEntry } from '@/backoffice/client';

/** Which of the site's sections a page is in: the label over its title (messages/es.json's `content`). */
export const sectionOf = ({ kind, path }: Pick<IndexEntry, 'kind' | 'path'>) => {
  if (kind === 'article') {
    return 'article';
  }
  return path.startsWith('/riesgos/') ? 'risk' : 'page';
};
