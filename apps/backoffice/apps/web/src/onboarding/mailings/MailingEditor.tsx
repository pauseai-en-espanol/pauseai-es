'use client';

import {
  BODY_MAX,
  composeMailing,
  fillMailing,
  type MailingProblem,
  mailingProblems,
  SUBJECT_MAX,
} from '@backoffice/domain/member-emails';
import { namelessDraft } from '@backoffice/domain/message-templates';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { describedBy, formText } from '@/auth/client';
import { fill } from '@/fill';
import * as onboarding from '@/onboarding/styles';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { MailingText } from './text';

import * as messages from '../messages/styles';
import { createMailing, updateMailing } from './actions';

/** A problem in words. */
const problemText = (problem: MailingProblem, text: MailingText['problem']): string =>
  problem.kind === 'unknown'
    ? fill(text.unknown, { placeholder: problem.placeholder })
    : text[problem.kind];

/** The database's refusal by its rule's name, in the words of the problem it found. */
const REFUSED: Readonly<Record<string, keyof MailingText['problem']>> = {
  mailings_placeholders_check: 'brace',
  mailings_nameless_check: 'namelessNames',
  mailings_subject_check: 'subject',
};

/**
 * An email to members written or rewritten (Correos, member emails spec §5, §9): its subject, what it says with
 * {nombre}, how it reads for someone without a name if the admin wants to say it, and where replies go. What the
 * database would refuse is listed as it's typed and said on saving; below, the email as two people will read it, the
 * end the app adds included. A new one is made for whom `criteria` finds, and its page opens.
 */
export const MailingEditor = ({
  mailing,
  criteria,
  defaultReplyTo,
  end,
  text,
}: {
  /** The draft rewritten; none for a new one. */
  mailing: {
    id: string;
    subject: string;
    body: string;
    bodyNameless: string | null;
    replyTo: string | null;
  } | null;
  /** For a new one: whom it's for, from Personas' filters. */
  criteria: Record<string, unknown>;
  /** Ajustes' Reply-To, used when this one says none. */
  defaultReplyTo: string | null;
  /** The end the app adds, as it will read, its links in words. */
  end: string;
  text: MailingText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const [subject, setSubject] = useState(mailing?.subject ?? '');
  const [body, setBody] = useState(mailing?.body ?? '');
  const [nameless, setNameless] = useState(mailing?.bodyNameless ?? '');
  const [tried, setTried] = useState(false);
  const [stopped, setStopped] = useState<string>();
  const base = mailing ? `correo-${mailing.id}` : 'correo-nuevo';

  const usesName = body.includes('{nombre}');
  const namelessText = usesName && nameless.trim() !== '' ? nameless : null;
  const problems =
    body.trim() === '' && subject.trim() === '' ? [] : mailingProblems(subject, body, namelessText);
  const problemsId = `${base}-problemas`;
  const errorId = `${base}-error`;
  const refused = write.refusal?.body.constraint;
  const refusedWords =
    typeof refused === 'string' && REFUSED[refused] !== undefined
      ? text.problem[REFUSED[refused]]
      : undefined;
  const error = stopped ?? refusedWords ?? write.error;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    const replyTo = formText(event.currentTarget, 'replyTo').trim();
    const why =
      subject.trim() === ''
        ? text.subjectMissing
        : body.trim() === ''
          ? text.bodyMissing
          : problems.length > 0
            ? `${text.problems} ${problems.map((problem) => problemText(problem, text.problem)).join(' ')}`
            : undefined;
    setStopped(why);
    if (why !== undefined) {
      write.clear();
      return;
    }
    const fields = {
      subject: subject.trim(),
      body,
      bodyNameless: namelessText,
      replyTo: replyTo === '' ? null : replyTo,
    };
    if (mailing) {
      await write.run(() => updateMailing(mailing.id, fields), { done: text.saved });
      return;
    }
    const answer = await write.run(() => createMailing({ ...fields, criteria }), {
      done: text.created,
      refresh: false,
    });
    const id = answer?.ok ? answer.body.id : undefined;
    if (typeof id === 'string') {
      router.push(`/correos/${encodeURIComponent(id)}`);
    }
  };

  const previews = usesName
    ? [
        {
          label: fill(text.preview, { name: text.exampleName }),
          text: composeMailing(
            fillMailing({ body, bodyNameless: namelessText }, text.exampleName),
            end,
          ),
        },
        {
          label: text.previewNameless,
          text: composeMailing(fillMailing({ body, bodyNameless: namelessText }, null), end),
        },
      ]
    : [
        {
          label: fill(text.preview, { name: text.exampleName }),
          text: composeMailing(body, end),
        },
      ];

  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-asunto`}>
          {text.subject}
        </label>
        <input
          id={`${base}-asunto`}
          name="subject"
          className={ui.input}
          value={subject}
          onChange={(event) => {
            setStopped(undefined);
            setSubject(event.target.value);
          }}
          required
          maxLength={SUBJECT_MAX}
          aria-invalid={tried && subject.trim() === ''}
          aria-describedby={describedBy(error ? errorId : undefined)}
        />
      </div>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-texto`}>
          {text.body}
        </label>
        <textarea
          id={`${base}-texto`}
          className={onboarding.textarea}
          value={body}
          onChange={(event) => {
            setStopped(undefined);
            setBody(event.target.value);
          }}
          required
          rows={12}
          maxLength={BODY_MAX}
          aria-invalid={tried && problems.length > 0}
          aria-describedby={describedBy(
            `${base}-texto-pista`,
            problems.length > 0 && problemsId,
            error ? errorId : undefined,
          )}
        />
        <span id={`${base}-texto-pista`} className={ui.hint}>
          {text.bodyHint}
        </span>
      </div>
      {usesName ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${base}-sin-nombre`}>
            {text.bodyNameless}
          </label>
          <textarea
            id={`${base}-sin-nombre`}
            className={onboarding.textarea}
            value={nameless}
            placeholder={namelessDraft(body)}
            onChange={(event) => {
              setStopped(undefined);
              setNameless(event.target.value);
            }}
            maxLength={BODY_MAX}
            aria-describedby={describedBy(
              `${base}-sin-nombre-pista`,
              problems.length > 0 && problemsId,
            )}
          />
          <span id={`${base}-sin-nombre-pista`} className={ui.hint}>
            {text.bodyNamelessHint}
          </span>
        </div>
      ) : null}
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${base}-responder`}>
          {text.replyTo}
        </label>
        <input
          id={`${base}-responder`}
          name="replyTo"
          type="email"
          className={ui.input}
          defaultValue={mailing?.replyTo ?? ''}
          maxLength={254}
          autoComplete="off"
          aria-describedby={`${base}-responder-pista`}
        />
        <span id={`${base}-responder-pista`} className={ui.hint}>
          {defaultReplyTo
            ? fill(text.replyToDefault, { address: defaultReplyTo })
            : text.replyToNone}
        </span>
      </div>
      {problems.length > 0 ? (
        <div id={problemsId}>
          <p className={ui.label}>{text.problems}</p>
          <ul className={messages.problems}>
            {problems.map((problem) => (
              <li key={problem.kind === 'unknown' ? problem.placeholder : problem.kind}>
                {problemText(problem, text.problem)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {body.trim() === ''
        ? null
        : previews.map((preview) => (
            <div key={preview.label}>
              <p className={ui.label}>{preview.label}</p>
              <div className={messages.message}>
                {subject.trim() === '' ? null : <strong>{subject.trim()}</strong>}
                {subject.trim() === '' ? null : '\n\n'}
                {preview.text}
              </div>
            </div>
          ))}
      <FormError id={errorId} message={error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {text.save}
        </button>
      </div>
    </form>
  );
};
