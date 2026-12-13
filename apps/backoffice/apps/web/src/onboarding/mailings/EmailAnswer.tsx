'use client';

import { ConfirmAction } from '@/ui/ConfirmAction';

import type { MailingText } from './text';

import { setEmailAnswer } from './actions';

/**
 * A person's answer to email changed by the team, only at their request (member emails spec §7): "Ha pedido no
 * recibir correos", or, once they said no, "Ha pedido volver a recibirlos"; asked about in place first.
 */
export const EmailAnswerButton = ({
  personId,
  refused,
  label,
  question,
  text,
}: {
  personId: string;
  /** Whether their latest answer is no: the button then records a yes. */
  refused: boolean;
  label: string;
  question: string;
  text: { confirm: string; cancel: string; done: string; errors: MailingText['errors'] };
}) => (
  <ConfirmAction
    label={label}
    text={{
      question,
      confirm: text.confirm,
      cancel: text.cancel,
      done: text.done,
      errors: text.errors,
    }}
    run={() => setEmailAnswer(personId, refused)}
  />
);
