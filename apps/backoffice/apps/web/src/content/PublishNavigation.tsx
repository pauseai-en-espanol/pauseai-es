'use client';

import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { NavigationText } from './navigation-text';

import { publishNavigation } from './actions';

/** Publicación's: the site shows this version of the menu, the footer and the channels (content spec §3b). */
export const PublishNavigation = ({
  revisionId,
  label,
  text,
}: {
  revisionId: string;
  label: string;
  text: NavigationText;
}) => {
  const write = useWrite(text.errors);
  return (
    <div>
      <button
        type="button"
        className={ui.button}
        aria-disabled={write.pending}
        aria-describedby={write.error ? 'publicar-menu-error' : undefined}
        onClick={() =>
          void write.run(() => publishNavigation(revisionId), { done: text.published })
        }
      >
        {label}
      </button>
      <FormError id="publicar-menu-error" message={write.error} />
    </div>
  );
};
