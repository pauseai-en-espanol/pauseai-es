import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import * as styles from '@/ui/styles';

import type { ContentSummary } from './types';

const t = getTranslator();
const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

/** What the site shows of an item, in a few words: scheduled, not shown, the draft, or an earlier revision. */
const stateOf = (item: ContentSummary): string =>
  item.publishAt !== null
    ? fill(raw('content.state.scheduled'), { date: formatInstant(item.publishAt) })
    : !item.published
      ? t('content.state.notShown')
      : item.publishedIsDraft
        ? t('content.state.draftShown')
        : t('content.state.earlierShown');

/** How its draft was made (content spec §3e). */
const madeOf = ({ authorship: { written, translated } }: ContentSummary): string =>
  [
    written === null ? t('content.made.notSaid') : t(`content.made.written.${written}`),
    ...(translated === null ? [] : [t(`content.made.translated.${translated}`)]),
  ].join('. ');

/** An item's last cells in a list: how it was made, what the site shows of it, which leads to what would change, and its last version. */
export const ItemCells = ({ item }: { item: ContentSummary }) => (
  <>
    <td>{madeOf(item)}</td>
    <td>
      {item.published && !item.publishedIsDraft ? (
        <Link href={`/contenido/${item.id}?vista=cambios#editar`} className={styles.link}>
          {stateOf(item)}
        </Link>
      ) : (
        stateOf(item)
      )}
    </td>
    <td>
      {item.savedBy === null
        ? fill(raw('content.savedByNobody'), { date: formatInstant(item.savedAt) })
        : fill(raw('content.savedBy'), { date: formatInstant(item.savedAt), name: item.savedBy })}
    </td>
  </>
);
