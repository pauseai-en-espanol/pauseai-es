'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState } from 'react';

import * as onboarding from '@/onboarding/styles';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import { createContact, createOrganisation, updateContact } from './actions';
import { Field, OwnerSelect, Select } from './Field';
import {
  ANOTHER_ORGANISATION,
  anotherOrganisation,
  contactChange,
  type ContactInput,
  isNobody,
  newContact,
} from './forms';
import { RepeatedField, type RepeatedFieldText } from './RepeatedField';
import { SocialsField, type SocialsFieldText } from './SocialsField';
import { CONTACT_STAGES, type ContactDetail, type ContactStage, createdId } from './types';
import { useDisclosure } from './useDisclosure';
import { VisibilityChoice, type VisibilityText } from './Visibility';

export interface ContactFormText {
  organisation: string;
  organisationHint: string;
  organisationNone: string;
  /** "Otra…": one the directory doesn't have yet. */
  organisationAnother: string;
  newOrganisation: string;
  newOrganisationHint: string;
  personName: string;
  personNameHint: string;
  role: string;
  emails: string;
  /** The first is the one written to; the others go in copy. */
  emailsHint: string;
  email: RepeatedFieldText;
  phones: string;
  phonesHint: string;
  phone: RepeatedFieldText;
  websites: string;
  website: RepeatedFieldText;
  socials: SocialsFieldText;
  stage: string;
  stages: Readonly<Record<ContactStage, string>>;
  owner: string;
  noOwner: string;
  /** "Quién lo ve", when it's made (PLAN M5, step 6). */
  visibility: VisibilityText;
  create: string;
  edit: string;
  save: string;
  cancel: string;
  saved: string;
  errors: Readonly<Record<string, string>>;
}

type Defaults = Partial<
  Pick<
    ContactDetail,
    | 'organisationId'
    | 'personName'
    | 'role'
    | 'emails'
    | 'phones'
    | 'websites'
    | 'socials'
    | 'stage'
    | 'owner'
  >
>;

/**
 * The fields a contact's two forms share (PLAN R101): their organisation, from the directory or added to it there and
 * then; who they are; any number of emails, phones, webs and profiles (R123); where things stand; who owns them.
 */
const ContactFields = ({
  prefix,
  defaults,
  organisations,
  owners,
  text,
  refused,
  errorId,
}: {
  prefix: string;
  defaults: Defaults;
  organisations: readonly { id: string; name: string }[];
  owners: readonly { userId: string; displayName: string }[];
  text: ContactFormText;
  /** The field the API or the page refused, by its name. */
  refused: string | undefined;
  errorId: string | undefined;
}) => {
  const [another, setAnother] = useState(false);
  const field = (name: string) => ({
    id: `${prefix}-${name}`,
    name,
    invalid: refused === name,
    errorId: refused === name ? errorId : undefined,
  });
  return (
    <>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${prefix}-organisationId`}>
          {text.organisation}
        </label>
        <select
          id={`${prefix}-organisationId`}
          name="organisationId"
          className={onboarding.select}
          defaultValue={defaults.organisationId ?? ''}
          aria-describedby={`${prefix}-organisationId-pista`}
          onChange={(event) => setAnother(event.target.value === ANOTHER_ORGANISATION)}
        >
          <option value="">{text.organisationNone}</option>
          {organisations.map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
            </option>
          ))}
          <option value={ANOTHER_ORGANISATION}>{text.organisationAnother}</option>
        </select>
        <span id={`${prefix}-organisationId-pista`} className={ui.hint}>
          {text.organisationHint}
        </span>
      </div>
      {another ? (
        <Field
          {...field('newOrganisation')}
          label={text.newOrganisation}
          hint={text.newOrganisationHint}
          maxLength={200}
        />
      ) : null}
      <Field
        {...field('personName')}
        label={text.personName}
        hint={text.personNameHint}
        defaultValue={defaults.personName}
        maxLength={200}
      />
      <Field {...field('role')} label={text.role} defaultValue={defaults.role} maxLength={200} />
      <RepeatedField
        {...field('emails')}
        label={text.emails}
        hint={text.emailsHint}
        text={text.email}
        type="email"
        maxLength={254}
        defaultValues={defaults.emails ?? []}
      />
      <RepeatedField
        {...field('phones')}
        label={text.phones}
        hint={text.phonesHint}
        text={text.phone}
        type="tel"
        maxLength={50}
        defaultValues={defaults.phones ?? []}
      />
      <RepeatedField
        {...field('websites')}
        label={text.websites}
        text={text.website}
        type="url"
        maxLength={300}
        defaultValues={defaults.websites ?? []}
      />
      <SocialsField
        {...field('socials')}
        text={text.socials}
        defaultValues={defaults.socials ?? []}
      />
      <Select
        id={`${prefix}-stage`}
        name="stage"
        label={text.stage}
        values={CONTACT_STAGES}
        names={text.stages}
        defaultValue={defaults.stage ?? 'to_contact'}
      />
      <OwnerSelect
        id={`${prefix}-ownerId`}
        label={text.owner}
        owners={owners}
        current={defaults.owner ?? null}
        none={text.noOwner}
      />
    </>
  );
};

/** A form's fields as typed; one that repeats (a contact's emails) as its values one a line. */
const reader = (form: HTMLFormElement) => {
  const data = new FormData(form);
  return (name: string) =>
    data
      .getAll(name)
      .filter((value) => typeof value === 'string')
      .join('\n');
};

/**
 * Before a contact is saved: whether it is somebody (a person, an organisation or both, outreach spec §1), checked
 * here and by the database; and, with "Otra…", the organisation added to the directory first, as private as the
 * contact. The field to point at when it can't go, or the organisation to link.
 */
const organisationFirst = async (
  read: (name: string) => string,
  contact: { personName?: string | null; organisationId?: string | null },
  isPrivate: boolean,
  write: ReturnType<typeof useWrite>,
  /** The ones this form already added, by name: a contact refused after it, sent again, doesn't add it twice. */
  added: Map<string, string>,
): Promise<{ problem: string } | { organisationId?: string } | undefined> => {
  const name = anotherOrganisation(read);
  if (name === '') {
    return { problem: 'newOrganisation' };
  }
  if (isNobody({ ...contact, newOrganisation: name })) {
    return { problem: 'personName' };
  }
  if (name === undefined) {
    return {};
  }
  const already = added.get(name);
  if (already !== undefined) {
    return { organisationId: already };
  }
  const answer = await write.run(
    // Its kind is set on its own page; until then it is "Otra".
    () => createOrganisation({ name, kind: 'other', ...(isPrivate ? { private: true } : {}) }),
    { refresh: false },
  );
  const id = answer?.ok ? createdId(answer.body) : undefined;
  if (id !== undefined) {
    added.set(name, id);
  }
  return id === undefined ? undefined : { organisationId: id };
};

/**
 * A new contact (outreach spec §1, PLAN R101): a person, an organisation or both, and how to reach them. With "Otra…"
 * the organisation joins the directory first. Once made, their page opens.
 */
export const NewContactForm = ({
  defaults = {},
  organisations,
  owners,
  text,
}: {
  defaults?: Defaults;
  organisations: readonly { id: string; name: string }[];
  owners: readonly { userId: string; displayName: string }[];
  text: ContactFormText;
}) => {
  const router = useRouter();
  const write = useWrite(text.errors);
  const [problem, setProblem] = useState<string>();
  const added = useRef(new Map<string, string>());

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const read = reader(event.currentTarget);
    const input: ContactInput = newContact(read);
    const first = await organisationFirst(
      read,
      input,
      input.private === true,
      write,
      added.current,
    );
    if (first === undefined) {
      setProblem(undefined);
      return;
    }
    if ('problem' in first) {
      setProblem(first.problem);
      return;
    }
    setProblem(undefined);
    if (first.organisationId !== undefined) {
      input.organisationId = first.organisationId;
    }
    const answer = await write.run(() => createContact(input), { refresh: false });
    const id = answer?.ok ? createdId(answer.body) : undefined;
    if (id !== undefined) {
      router.push(`/contactos/${encodeURIComponent(id)}`);
    }
  };

  const refused = problem ?? (write.refusal?.error === 'invalid' ? write.refusal.field : undefined);
  const error = problem === undefined ? write.error : text.errors[problem];
  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      <ContactFields
        prefix="nuevo"
        defaults={defaults}
        organisations={organisations}
        owners={owners}
        text={text}
        refused={refused}
        errorId={error ? 'nuevo-error' : undefined}
      />
      <VisibilityChoice prefix="nuevo-quien" text={text.visibility} />
      <FormError id="nuevo-error" message={error} />
      <div>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {text.create}
        </button>
      </div>
    </form>
  );
};

/** A contact's details, edited in place: only what changed is sent, an emptied field cleared. */
export const ContactEditor = ({
  contact,
  organisations,
  owners,
  text,
}: {
  contact: ContactDetail;
  organisations: readonly { id: string; name: string }[];
  owners: readonly { userId: string; displayName: string }[];
  text: ContactFormText;
}) => {
  const write = useWrite(text.errors);
  const { open, heading, opener, show, hide } = useDisclosure();
  const [problem, setProblem] = useState<string>();
  const added = useRef(new Map<string, string>());

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const read = reader(event.currentTarget);
    const change = contactChange(contact, read);
    const first = await organisationFirst(
      read,
      {
        personName: change.personName === undefined ? contact.personName : change.personName,
        organisationId:
          change.organisationId === undefined ? contact.organisationId : change.organisationId,
      },
      contact.private,
      write,
      added.current,
    );
    if (first === undefined) {
      setProblem(undefined);
      return;
    }
    if ('problem' in first) {
      setProblem(first.problem);
      return;
    }
    setProblem(undefined);
    if (first.organisationId !== undefined) {
      change.organisationId = first.organisationId;
    }
    if (Object.keys(change).length === 0) {
      hide();
      return;
    }
    const answer = await write.run(() => updateContact(contact.id, change), { done: text.saved });
    if (answer?.ok) {
      hide();
    }
  };

  if (!open) {
    return (
      <div>
        <button
          ref={opener}
          type="button"
          className={ui.secondaryButton}
          onClick={() => {
            write.clear();
            setProblem(undefined);
            show();
          }}
        >
          {text.edit}
        </button>
      </div>
    );
  }

  const refused = problem ?? (write.refusal?.error === 'invalid' ? write.refusal.field : undefined);
  const error = problem === undefined ? write.error : text.errors[problem];
  return (
    <form method="post" className={ui.form} onSubmit={submit} noValidate>
      <h3 ref={heading} tabIndex={-1} className={ui.h3}>
        {text.edit}
      </h3>
      <ContactFields
        prefix="editar"
        defaults={contact}
        organisations={organisations}
        owners={owners}
        text={text}
        refused={refused}
        errorId={error ? 'editar-error' : undefined}
      />
      <FormError id="editar-error" message={error} />
      <div className={ui.rowActions}>
        <button type="submit" className={ui.button} aria-disabled={write.pending}>
          {text.save}
        </button>
        <button type="button" className={ui.textButton} onClick={hide}>
          {text.cancel}
        </button>
      </div>
    </form>
  );
};
