import { fill } from '@/fill';
import * as ui from '@/ui/styles';

import type { DocumentChange } from './document-changes';
import type { DocumentChangesText } from './document-changes-text';
import type { DocumentRevision } from './types';

import { Parts } from './Marks';
import * as styles from './styles';

/** Over the editor, while the latest version isn't the site's: who saved it, if an assistant did, and the way to the list. */
export const SeeChanges = ({
  draft: { savedBy, byAssistant },
  text,
}: {
  draft: Pick<DocumentRevision<unknown>, 'byAssistant' | 'savedBy'>;
  text: DocumentChangesText;
}) => (
  <p className={ui.text}>
    {byAssistant && savedBy !== null ? `${fill(text.bySaver, { name: savedBy })} ` : null}
    <a href="#cambios" className={ui.link}>
      {text.see}
    </a>
  </p>
);

/**
 * What the site would change in its menu or its home page if a version were published (content spec §3b, §3c), one thing
 * after another: what goes struck through, what comes underlined. `isSame`, the version is the one it shows, word for
 * word; when it isn't and no change is in words, it says so rather than nothing.
 */
export const DocumentChanges = ({
  changes,
  isSame,
  text,
}: {
  changes: readonly DocumentChange[];
  isSame: boolean;
  text: DocumentChangesText;
}) => (
  <section aria-labelledby="cambios" className={styles.documentChanges}>
    <h2 id="cambios" className={ui.h2}>
      {text.title}
    </h2>
    <p className={ui.text}>
      {isSame ? text.none : changes.length === 0 ? text.unsaid : text.intro}
    </p>
    {changes.length === 0 ? null : (
      <ol className={styles.changes}>
        {changes.map(({ under, parts, moved }, index) => (
          <li key={index}>
            <p className={ui.hint}>{under}</p>
            <p>
              <Parts parts={parts} text={text} />
              {moved === true ? ` · ${text.moved}` : null}
            </p>
          </li>
        ))}
      </ol>
    )}
  </section>
);
