'use client';

import { type FormEvent } from 'react';

import { formText } from '@/auth/client';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import { saveMailingSettings } from './actions';

/**
 * Who emails to members come from, by name, and where replies go (member emails spec §5), for admins in Ajustes.
 * Blank is none: the product's name, and replies to the sender. The database checks the address again.
 */
export const MailingSettingsForm = ({
  fromName,
  replyTo,
  text,
}: {
  fromName: string | null;
  replyTo: string | null;
  text: {
    fromName: string;
    fromNameHint: string;
    replyTo: string;
    replyToHint: string;
    save: string;
    saved: string;
    errors: Readonly<Record<string, string>>;
  };
}) => {
  const write = useWrite(text.errors);
  const invalid = write.refusal?.error === 'invalid' ? write.refusal.field : undefined;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = formText(event.currentTarget, 'mailingFromName').trim();
    const address = formText(event.currentTarget, 'mailingReplyTo').trim();
    await write.run(
      () =>
        saveMailingSettings({
          mailingFromName: name === '' ? null : name,
          mailingReplyTo: address === '' ? null : address,
        }),
      { done: text.saved },
    );
  };

  return (
    <form method="post" className={ui.form} onSubmit={submit}>
      <div className={ui.field}>
        <label className={ui.label} htmlFor="ajuste-remitente">
          {text.fromName}
        </label>
        <input
          id="ajuste-remitente"
          name="mailingFromName"
          className={ui.input}
          defaultValue={fromName ?? ''}
          maxLength={80}
          aria-invalid={invalid === 'mailingFromName'}
          aria-describedby="ajuste-remitente-pista"
        />
        <span id="ajuste-remitente-pista" className={ui.hint}>
          {text.fromNameHint}
        </span>
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor="ajuste-responder">
          {text.replyTo}
        </label>
        <input
          id="ajuste-responder"
          name="mailingReplyTo"
          type="email"
          className={ui.input}
          defaultValue={replyTo ?? ''}
          maxLength={254}
          autoComplete="off"
          aria-invalid={invalid === 'mailingReplyTo'}
          aria-describedby="ajuste-responder-pista"
        />
        <span id="ajuste-responder-pista" className={ui.hint}>
          {text.replyToHint}
        </span>
      </div>
      <FormError message={write.error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {text.save}
        </button>
      </div>
    </form>
  );
};
