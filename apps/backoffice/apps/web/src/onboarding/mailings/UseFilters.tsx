'use client';

import { useRouter } from 'next/navigation';

import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import { updateMailing } from './actions';

/**
 * Personas chosen for an email (member emails spec §9): the list's filters become the draft's criteria, and its page
 * opens again, with who it would reach now.
 */
export const UseFiltersForEmail = ({
  mailingId,
  criteria,
  text,
}: {
  mailingId: string;
  criteria: Record<string, unknown>;
  text: { use: string; done: string; errors: Readonly<Record<string, string>> };
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  return (
    <div>
      <button
        type="button"
        className={ui.button}
        aria-disabled={write.pending}
        onClick={async () => {
          const answer = await write.run(() => updateMailing(mailingId, { criteria }), {
            done: text.done,
            refresh: false,
          });
          if (answer?.ok) {
            router.push(`/correos/${encodeURIComponent(mailingId)}`);
          }
        }}
      >
        {text.use}
      </button>
      <FormError message={write.error} />
    </div>
  );
};
