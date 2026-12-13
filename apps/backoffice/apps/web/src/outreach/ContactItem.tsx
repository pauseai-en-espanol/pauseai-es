import type { ReactNode } from 'react';

import Link from 'next/link';

import { StagePill } from '@/onboarding/PersonItem';
import * as onboarding from '@/onboarding/styles';
import { RELATIONSHIP_ICONS, RELATIONSHIP_TONE } from '@/ui/icons';
import { Status } from '@/ui/Status';

import type { SummaryWords } from './text';
import type { ContactStage, ContactSummary } from './types';

import { contactName, placeAndRole } from './format';

/** Whether a contact is one's own or erased, in words with its mark: "Solo tú lo ves", "Datos borrados". */
export const ContactFlags = ({
  contact,
  words,
}: {
  contact: Pick<ContactSummary, 'anonymised' | 'private'>;
  words: Pick<SummaryWords, 'anonymised' | 'private'>;
}) =>
  contact.anonymised || contact.private ? (
    <ul className={onboarding.reasons}>
      {contact.private ? (
        <li>
          <Status kind="info" label={words.private} />
        </li>
      ) : null}
      {contact.anonymised ? (
        <li>
          <Status kind="info" label={words.anonymised} />
        </li>
      ) : null}
    </ul>
  ) : null;

/** Where a relationship stands, as a pill in its colour with its icon and word (PLAN R67). */
export const RelationshipTag = ({ stage, label }: { stage: ContactStage; label: string }) => (
  <StagePill tone={RELATIONSHIP_TONE[stage]} icon={RELATIONSHIP_ICONS[stage]} label={label} />
);

/**
 * A contact in a list (Contactos, an organisation's, a campaign's): who, linked to their page, at which organisation,
 * their relationship and owner, and whether they were erased. Never their email or phone.
 * `children` are the list's own facts and buttons, kept outside the link.
 */
export const ContactItem = ({
  contact,
  words,
  children,
  as: Tag = 'li',
  showOwner = true,
}: {
  contact: ContactSummary;
  words: SummaryWords;
  children?: ReactNode;
  as?: 'li' | 'div';
  /** The contact's own owner; a campaign's board shows the target's instead. */
  showOwner?: boolean;
}) => (
  <Tag className={onboarding.personItem}>
    <div className={onboarding.personHead}>
      <Link className={onboarding.personName} href={`/contactos/${encodeURIComponent(contact.id)}`}>
        {contactName(contact, words)}
      </Link>
      <RelationshipTag stage={contact.stage} label={words.stages[contact.stage]} />
    </div>
    {placeAndRole(contact) ? <p>{placeAndRole(contact)}</p> : null}
    <ul className={onboarding.meta}>
      {contact.organisation ? <li>{words.kinds[contact.organisation.kind]}</li> : null}
      {showOwner ? (
        <li>
          {words.owner}: {contact.owner?.displayName || words.noOwner}
        </li>
      ) : null}
    </ul>
    <ContactFlags contact={contact} words={words} />
    {children}
  </Tag>
);
