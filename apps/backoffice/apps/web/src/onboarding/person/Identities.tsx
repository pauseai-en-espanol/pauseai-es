'use client';

import {
  inferIdentityKind,
  mayBeDiscord,
  networksOf,
  spacedPhone,
} from '@backoffice/domain/identities';
import { type Network, readSocial, socialOn } from '@backoffice/domain/socials';
import { Mail, Phone, Plus, Table2 } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { fill } from '@/fill';
import { NetworkIcon } from '@/socials/NetworkIcon';
import { SocialProfile } from '@/socials/SocialProfile';
import { socialInWords } from '@/socials/text';
import { useAnnounce } from '@/ui/announce';
import { ConfirmAction } from '@/ui/ConfirmAction';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { Identity } from '../types';
import type { PersonPageText } from './text';

import { addIdentity, removeIdentity } from '../actions';
import { normalised } from '../forms';
import * as styles from '../styles';

/** Copies an email address, and says so. */
const CopyEmail = ({ email, text }: { email: string; text: PersonPageText['identities'] }) => {
  const announce = useAnnounce();
  return (
    <button
      type="button"
      className={ui.textButton}
      onClick={() => {
        void navigator.clipboard
          .writeText(email)
          .then(() => announce(text.emailCopied))
          .catch(() => undefined);
      }}
    >
      {text.copyEmail}
    </button>
  );
};

/** Each kind's mark, beside its words (said to screen readers, and shown by the value itself). */
const KIND_ICONS = { phone: Phone, email: Mail, airtable: Table2 } as const;

const KindIcon = ({ identity }: { identity: Identity }) => {
  if (identity.kind === 'discord' || identity.kind === 'social') {
    return (
      <span className={styles.networkIcon}>
        <NetworkIcon
          network={
            identity.kind === 'discord'
              ? 'discord'
              : (readSocial(identity.value)?.network ?? 'other')
          }
        />
      </span>
    );
  }
  const Icon = KIND_ICONS[identity.kind];
  return <Icon className={styles.identityIcon} aria-hidden="true" />;
};

/**
 * A person's phones, emails, Discord usernames and profiles on social networks (onboarding spec, concepts: identities):
 * one row each, its kind's mark, the value and "Quitar" at the row's end, asked about first; a profile opens. Below them
 * one field adds another, whatever it is (PLAN R63): what was typed says its kind (domain/identities
 * inferIdentityKind), and the hint shows how it will be stored. A user name alone says nothing of its network, so it is
 * asked about when added, a button each (R123). If someone else has it, a link to them (the API's `409 taken
 * { personId }`); if this person does, which detail it is (`personId: null`).
 */
export const Identities = ({
  personId,
  identities,
  text,
}: {
  personId: string;
  identities: readonly Identity[];
  text: PersonPageText;
}) => {
  const t = text.identities;
  const write = useWrite(text.errors);
  const [value, setValue] = useState('');
  const [holder, setHolder] = useState<string>();
  const [already, setAlready] = useState<'email' | 'phone' | 'discord' | 'social'>();
  const [unknown, setUnknown] = useState(false);
  const [asking, setAsking] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const question = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (asking) {
      question.current?.focus();
    }
  }, [asking]);
  const typed = value.trim();
  const networks = networksOf(value);
  const kind = networks.length > 0 ? undefined : inferIdentityKind(value);
  const stored = kind === undefined ? undefined : normalised(kind, value);

  const add = async (identity: {
    kind: 'email' | 'phone' | 'discord' | 'social';
    value: string;
  }) => {
    const answer = await write.run(() => addIdentity(personId, identity), { done: t.added });
    setAsking(false);
    field.current?.focus();
    if (answer?.ok) {
      setValue('');
    } else if (answer?.status === 409 && typeof answer.body.personId === 'string') {
      setHolder(answer.body.personId);
    } else if (answer?.status === 409 && answer.body.personId === null) {
      setAlready(identity.kind);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHolder(undefined);
    setAlready(undefined);
    write.clear();
    setAsking(networks.length > 0);
    setUnknown(networks.length === 0 && kind === undefined);
    if (kind !== undefined) {
      await add({ kind, value: typed });
    }
  };

  const addOn = (network: Network | 'discord') =>
    add(
      network === 'discord'
        ? { kind: 'discord', value: typed }
        : { kind: 'social', value: socialOn(network, value)?.address ?? typed },
    );

  /** How what was typed will be stored, or why it won't. */
  const hint = () => {
    if (typed === '') {
      return t.valueHint;
    }
    if (networks.length > 0) {
      return t.willBe.asked;
    }
    if (kind === undefined || stored === undefined) {
      return typed.includes('/') ? t.notProfile : t.notValid;
    }
    if (kind !== 'social') {
      return fill(t.willBe[kind], { value: kind === 'phone' ? spacedPhone(stored) : stored });
    }
    const social = readSocial(stored);
    return social === undefined || social.network === 'other'
      ? fill(t.willBe.page, { value: stored })
      : fill(t.willBe.social, { network: t.networks[social.network], value: social.name });
  };

  const error = unknown ? (typed === '' ? t.missing : t.unknown) : write.error;
  const userNameWithAt = mayBeDiscord(value) && !typed.startsWith('@');
  /** What a row is called when it's asked about: a profile by its name and network. */
  const inWords = (identity: Identity) => {
    const social = identity.kind === 'social' ? readSocial(identity.value) : undefined;
    return social === undefined
      ? identity.value
      : socialInWords(social.name, social.network, t.networks);
  };

  return (
    <>
      {identities.length === 0 ? null : (
        <ul className={styles.identityList}>
          {identities.map((identity) => (
            <li key={identity.id} className={styles.identityRow}>
              <KindIcon identity={identity} />
              <span className={styles.identityValue}>
                <span className={ui.srOnly}>{text.identityKinds[identity.kind]}: </span>
                <span>
                  {identity.kind === 'social' ? (
                    <SocialProfile address={identity.value} networks={t.networks} />
                  ) : identity.kind === 'phone' ? (
                    spacedPhone(identity.value)
                  ) : (
                    identity.value
                  )}
                </span>
                {identity.kind === 'discord' ? (
                  <span className={ui.hint} aria-hidden="true">
                    {' · '}
                    {t.networks.discord}
                  </span>
                ) : null}
                {identity.verified ? (
                  <span className={ui.hint}>
                    {' · '}
                    <span aria-hidden="true">✓ </span>
                    {t.verified}
                  </span>
                ) : null}
              </span>
              <div className={styles.identityActions}>
                {identity.kind === 'email' ? <CopyEmail email={identity.value} text={t} /> : null}
                {identity.kind === 'airtable' ? null : (
                  <ConfirmAction
                    label={fill(t.remove, { value: inWords(identity) })}
                    short={t.removeShort}
                    text={{
                      question: fill(t.confirmRemove, { value: inWords(identity) }),
                      confirm: t.confirm,
                      cancel: text.cancel,
                      done: t.removed,
                      errors: text.errors,
                    }}
                    run={() => removeIdentity(personId, identity.id)}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <form method="post" className={styles.identityForm} onSubmit={submit} noValidate>
        <label className={ui.label} htmlFor="contacto-valor">
          {t.add}
        </label>
        <div className={styles.identityAdd}>
          <input
            ref={field}
            id="contacto-valor"
            className={ui.input}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setUnknown(false);
              setAsking(false);
            }}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            inputMode="text"
            maxLength={1000}
            required
            aria-invalid={
              unknown || (typed !== '' && networks.length === 0 && stored === undefined)
            }
            aria-describedby={
              userNameWithAt
                ? 'contacto-hint contacto-usuario contacto-error'
                : 'contacto-hint contacto-error'
            }
          />
          <button type="submit" className={ui.secondaryButton} aria-disabled={write.pending}>
            <Plus className={styles.buttonIcon} aria-hidden="true" />
            {t.addButton}
          </button>
        </div>
        {asking ? (
          <div role="group" aria-labelledby="contacto-red" className={styles.networkQuestion}>
            <p ref={question} id="contacto-red" tabIndex={-1} className={ui.label}>
              {fill(t.whichNetwork, { value: typed })}
            </p>
            <div className={styles.networkChoices}>
              {networks.map((network) => (
                <button
                  key={network}
                  type="button"
                  className={styles.networkChoice}
                  aria-disabled={write.pending}
                  onClick={() => void addOn(network)}
                >
                  <NetworkIcon network={network} />
                  {t.networks[network]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <span id="contacto-hint" className={asking ? ui.srOnly : ui.hint}>
          {hint()}
        </span>
        {userNameWithAt ? (
          <span id="contacto-usuario" className={ui.hint}>
            {t.userNameWithAt}
          </span>
        ) : null}
        <div id="contacto-error" role="alert">
          {error ? (
            <div className={ui.alert}>
              <p>
                <span aria-hidden="true">⚠ </span>
                {holder !== undefined
                  ? t.taken
                  : already !== undefined
                    ? t.alreadyHere[already]
                    : error}
              </p>
              {holder === undefined ? null : (
                <Link className={ui.link} href={`/personas/${encodeURIComponent(holder)}`}>
                  {t.takenLink}
                </Link>
              )}
            </div>
          ) : null}
        </div>
      </form>
    </>
  );
};
