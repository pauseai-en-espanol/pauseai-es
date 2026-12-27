'use client';

import { describedBy } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { NavigationText } from './navigation-text';

import { publishNavigation } from './actions';

/** Publicación's: the site shows this version of the menu, the footer and its icons (content spec §3b). */
export const PublishNavigation = ({
  revisionId,
  label,
  reasonId,
  text,
}: {
  /** Undefined while there's nothing to publish, for the reason `reasonId` gives. */
  revisionId: string | undefined;
  label: string;
  reasonId?: string;
  text: NavigationText;
}) => {
  const write = useWrite(text.errors);
  return (
    <div>
      <button
        type="button"
        className={ui.button}
        aria-disabled={write.pending || revisionId === undefined}
        aria-describedby={describedBy(
          revisionId === undefined && reasonId,
          write.error !== undefined && 'publicar-menu-error',
        )}
        onClick={() => {
          if (revisionId !== undefined) {
            void write.run(() => publishNavigation(revisionId), { done: text.published });
          }
        }}
      >
        {label}
      </button>
      <FormError id="publicar-menu-error" message={write.error} />
    </div>
  );
};
