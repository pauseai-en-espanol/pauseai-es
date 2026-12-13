'use client';

import { useRouter } from 'next/navigation';

import { ConfirmAction } from '@/ui/ConfirmAction';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { MailingText } from './text';

import { deleteMailing, sendMailing, stopMailing, testMailing } from './actions';

/**
 * A draft's buttons (member emails spec §6, §9): a test to oneself; the press, asked about in place with the number
 * the admin sees, which the API checks again (the second factor is asked for if it's over 12 hours old, write.ts);
 * and deleting the draft, after which Correos opens. Without sending configured, only deleting.
 */
export const DraftActions = ({
  id,
  count,
  canSend,
  sendLabel,
  sendQuestion,
  text,
}: {
  id: string;
  /** Who it would reach now: the number the admin sees and the API checks. */
  count: number;
  /** Sending is configured and someone would get it. */
  canSend: boolean;
  /** "Enviar a 37 personas", and its question, worded by the page. */
  sendLabel: string;
  sendQuestion: string;
  text: MailingText;
}) => {
  const router = useRouter();
  const test = useWrite(text.errors);
  const remove = useWrite(text.errors);
  return (
    <div className={ui.form}>
      {canSend ? (
        <div>
          <button
            type="button"
            className={ui.secondaryButton}
            aria-disabled={test.pending}
            aria-describedby={`${id}-prueba-pista`}
            onClick={() =>
              void test.run(() => testMailing(id), { done: text.testDone, refresh: false })
            }
          >
            {text.test}
          </button>{' '}
          <span id={`${id}-prueba-pista`} className={ui.hint}>
            {text.testHint}
          </span>
          <FormError message={test.error} />
        </div>
      ) : null}
      {canSend && count > 0 ? (
        <ConfirmAction
          label={sendLabel}
          text={{
            question: sendQuestion,
            confirm: sendLabel,
            cancel: text.cancel,
            done: text.sendDone,
            errors: text.errors,
          }}
          run={() => sendMailing(id, count)}
        />
      ) : null}
      <div>
        <ConfirmAction
          label={text.delete}
          text={{
            question: text.deleteQuestion,
            confirm: text.confirm,
            cancel: text.cancel,
            done: text.deleteDone,
            errors: text.errors,
          }}
          run={async () => {
            const answer = await remove.run(() => deleteMailing(id), { refresh: false });
            if (answer?.ok) {
              router.push('/correos');
            }
            return answer ?? { ok: false, status: 0, error: 'stale', body: {} };
          }}
        />
      </div>
    </div>
  );
};

/** "Detener" while an email is being sent: what hasn't gone stays unsent. */
export const StopSending = ({ id, text }: { id: string; text: MailingText }) => (
  <ConfirmAction
    label={text.stop}
    text={{
      question: text.stopQuestion,
      confirm: text.stop,
      cancel: text.cancel,
      done: text.stopDone,
      errors: text.errors,
    }}
    run={() => stopMailing(id)}
  />
);
