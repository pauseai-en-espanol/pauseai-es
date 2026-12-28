'use client';

import { describedBy } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import { publishHome, publishNavigation } from './actions';

const PUBLISH = { home: publishHome, navigation: publishNavigation } as const;

/** Publicación's: the site shows this version of its menu, footer and icons, or of its home page (content spec §3). */
export const PublishVersion = ({
  of,
  revisionId,
  label,
  reasonId,
  text,
}: {
  of: keyof typeof PUBLISH;
  /** Undefined while there's nothing to publish, for the reason `reasonId` gives. */
  revisionId: string | undefined;
  label: string;
  reasonId?: string;
  text: { published: string; errors: Readonly<Record<string, string>> };
}) => {
  const write = useWrite(text.errors);
  const errorId = `publicar-${of}-error`;
  return (
    <div>
      <button
        type="button"
        className={ui.button}
        aria-disabled={write.pending || revisionId === undefined}
        aria-describedby={describedBy(
          revisionId === undefined && reasonId,
          write.error !== undefined && errorId,
        )}
        onClick={() => {
          if (revisionId !== undefined) {
            void write.run(() => PUBLISH[of](revisionId), { done: text.published });
          }
        }}
      >
        {label}
      </button>
      <FormError id={errorId} message={write.error} />
    </div>
  );
};
