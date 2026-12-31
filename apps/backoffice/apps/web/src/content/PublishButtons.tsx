'use client';

import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { ContentText } from './text';

import { publishRevision, withdrawContent } from './actions';
import { useIsReplaced } from './use-to-publish';

/**
 * What Publicación and admins do with an item (content spec §5, step C2): show a revision on the site (the draft, or
 * the one this page is about), and stop showing it. Each says what it did in the page's live region; the page reads
 * itself again.
 */
export const PublishButtons = ({
  id,
  revisionId,
  label,
  isLatest = false,
  canWithdraw,
  text,
}: {
  id: string;
  /** The revision to publish; none when it's what the site shows already. */
  revisionId: string | null;
  label: string;
  /** Whether it's the latest: once another is saved, nothing is published until this page has read it. */
  isLatest?: boolean;
  /** Whether the site shows the item now. */
  canWithdraw: boolean;
  text: ContentText;
}) => {
  const write = useWrite(text.errors);
  const isReplaced = useIsReplaced(revisionId) && isLatest;
  const errorId = `publicar-${id}-error`;
  return (
    <div>
      <div className={ui.rowActions}>
        {revisionId ? (
          <button
            type="button"
            className={ui.button}
            aria-disabled={write.pending || isReplaced}
            aria-describedby={write.error ? errorId : undefined}
            onClick={() => {
              if (!isReplaced) {
                void write.run(() => publishRevision(id, revisionId), {
                  done: text.publish.published,
                });
              }
            }}
          >
            {label}
          </button>
        ) : null}
        {canWithdraw ? (
          <button
            type="button"
            className={ui.secondaryButton}
            aria-disabled={write.pending}
            aria-describedby={write.error ? errorId : undefined}
            onClick={() =>
              void write.run(() => withdrawContent(id), { done: text.publish.withdrawn })
            }
          >
            {text.publish.withdraw}
          </button>
        ) : null}
      </div>
      <FormError id={errorId} message={write.error} />
    </div>
  );
};
