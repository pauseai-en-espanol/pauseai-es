'use client';

import { Field } from '@ark-ui/react/field';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { formText } from '@/auth/client';
import { fill } from '@/fill';
import { CopyButton } from '@/outreach/CopyButton';
import { ConfirmAction } from '@/ui/ConfirmAction';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';
import { send } from '@/write';

import type { AssistantKey } from './data';

export interface AssistantKeysText {
  listLabel: string;
  none: string;
  name: string;
  nameHint: string;
  add: string;
  /** What to do with the new key, shown this once. */
  copyNow: string;
  keepSafe: string;
  key: string;
  copyKey: string;
  command: string;
  copyCommand: string;
  /** With `{url}`. */
  others: string;
  close: string;
  copied: string;
  copyFailed: string;
  revoke: string;
  /** With `{name}`. */
  revokeLabel: string;
  confirmRevoke: string;
  revoked: string;
  confirm: string;
  cancel: string;
  errors: Readonly<Record<string, string>>;
}

/** What Claude Code runs to add this server, with the key in place, wherever it is opened. */
const claudeCommand = (url: string, key: string): string =>
  `claude mcp add --transport http --scope user paginas-web ${url} --header "Authorization: Bearer ${key}"`;

/**
 * Ajustes' "Asistente de escritura" (ADR-0008): the signed-in person's keys for the program that helps them write the
 * site's pages, each with its days in words (`details`, by id) and a way to revoke it, asked first. A new one is shown
 * once, with how to connect Claude Code, until it is put away or the page is left.
 */
export const AssistantKeys = ({
  keys,
  details,
  text,
}: {
  keys: AssistantKey[];
  details: Readonly<Record<string, string>>;
  text: AssistantKeysText;
}) => {
  const write = useWrite(text.errors);
  const [added, setAdded] = useState<{ key: string; url: string }>();
  const shown = useRef<HTMLDivElement>(null);
  const words = { copied: text.copied, copyFailed: text.copyFailed };

  useEffect(() => {
    if (added) {
      shown.current?.focus();
    }
  }, [added]);

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = formText(form, 'name');
    const answer = await write.run(() => send('POST', '/api/assistant/keys', { name }));
    if (answer?.ok && typeof answer.body.key === 'string') {
      form.reset();
      setAdded({ key: answer.body.key, url: `${window.location.origin}/api/mcp` });
    }
  };

  return (
    <>
      {keys.length === 0 ? (
        <p>{text.none}</p>
      ) : (
        <ul className={ui.cardList} aria-label={text.listLabel}>
          {keys.map((key) => (
            <li key={key.id} className={ui.card}>
              <p className={ui.label}>{key.name}</p>
              <p className={ui.hint}>{details[key.id]}</p>
              <ConfirmAction
                label={fill(text.revokeLabel, { name: key.name })}
                short={text.revoke}
                text={{
                  question: text.confirmRevoke,
                  confirm: text.confirm,
                  cancel: text.cancel,
                  done: text.revoked,
                  errors: text.errors,
                }}
                run={() => send('DELETE', `/api/assistant/keys/${key.id}`)}
              />
            </li>
          ))}
        </ul>
      )}
      {added ? (
        <div
          ref={shown}
          tabIndex={-1}
          role="group"
          aria-labelledby="clave-nueva"
          className={ui.form}
        >
          <div className={ui.done}>
            <p id="clave-nueva" className={ui.label}>
              {text.copyNow}
            </p>
            <p>{text.keepSafe}</p>
          </div>
          <div className={ui.field}>
            <p className={ui.label}>{text.command}</p>
            <code className={ui.breakAnywhere}>{claudeCommand(added.url, added.key)}</code>
            <CopyButton
              label={text.copyCommand}
              value={claudeCommand(added.url, added.key)}
              words={words}
            />
          </div>
          <div className={ui.field}>
            <p className={ui.label}>{text.key}</p>
            <code className={ui.breakAnywhere}>{added.key}</code>
            <CopyButton label={text.copyKey} value={added.key} words={words} />
            <p className={ui.hint}>{fill(text.others, { url: added.url })}</p>
          </div>
          <div>
            <button type="button" className={ui.button} onClick={() => setAdded(undefined)}>
              {text.close}
            </button>
          </div>
        </div>
      ) : (
        <form method="post" className={ui.form} onSubmit={(event) => void add(event)}>
          <Field.Root className={ui.field} required>
            <Field.Label className={ui.label}>{text.name}</Field.Label>
            <Field.Input className={ui.input} name="name" maxLength={60} autoComplete="off" />
            <Field.HelperText className={ui.hint}>{text.nameHint}</Field.HelperText>
          </Field.Root>
          <FormError message={write.error} />
          <div>
            <button type="submit" className={ui.button} aria-disabled={write.pending}>
              {text.add}
            </button>
          </div>
        </form>
      )}
    </>
  );
};
