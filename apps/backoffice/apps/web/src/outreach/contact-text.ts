import type { Translator } from '@backoffice/i18n/messages';

import { madridToday } from '@/onboarding/format';
import { networkNames } from '@/socials/text';

import type { ContactFormText } from './ContactForm';
import type { EraseText, NoteText } from './ContactPanels';
import type { OrganisationFormText } from './OrganisationForm';
import type { ShareText, VisibilityText } from './Visibility';

import { kindNames, outreachErrors, stageNames } from './text';

/** Every word the contact and organisation pages hand their client components, built once by the server page. */

/** "Correo {number}", "Añadir otro correo", "Quitar el correo {number}": the boxes of a contact's list. */
const repeated = (t: Translator, kind: 'email' | 'phone' | 'website') => ({
  item: String(t.raw(`contacts.${kind}Item`)),
  add: t(`contacts.${kind}Add`),
  remove: String(t.raw(`contacts.${kind}Remove`)),
});

export const contactFormText = (t: Translator): ContactFormText => ({
  organisation: t('contacts.organisation'),
  organisationHint: t('contacts.organisationHint'),
  organisationNone: t('contacts.organisationNone'),
  organisationAnother: t('contacts.organisationAnother'),
  newOrganisation: t('contacts.newOrganisation'),
  newOrganisationHint: t('contacts.newOrganisationHint'),
  personName: t('contacts.personName'),
  personNameHint: t('contacts.personNameHint'),
  role: t('contacts.role'),
  emails: t('contacts.emails'),
  emailsHint: t('contacts.emailsHint'),
  email: repeated(t, 'email'),
  phones: t('contacts.phones'),
  phonesHint: t('contacts.phonesHint'),
  phone: repeated(t, 'phone'),
  websites: t('contacts.websites'),
  website: repeated(t, 'website'),
  socials: {
    label: t('contacts.socials'),
    hint: t('contacts.socialsHint'),
    item: String(t.raw('contacts.socialItem')),
    network: String(t.raw('contacts.socialNetwork')),
    choose: t('contacts.socialChoose'),
    add: t('contacts.socialAdd'),
    remove: String(t.raw('contacts.socialRemove')),
    networks: networkNames(t),
  },
  stage: t('contacts.stage'),
  stages: stageNames(t),
  owner: t('contacts.owner'),
  noOwner: t('outreach.summary.noOwner'),
  visibility: visibilityText(t),
  create: t('contacts.create'),
  edit: t('contacts.edit'),
  save: t('contacts.save'),
  cancel: t('contacts.cancel'),
  saved: t('contacts.saved'),
  errors: outreachErrors(t),
});

export const noteText = (t: Translator): NoteText => ({
  note: t('contacts.note'),
  warning: t('contacts.notesWarning'),
  happened: {
    label: t('contacts.happenedOn'),
    hint: t('contacts.happenedOnHint'),
    today: madridToday(),
  },
  mine: t('outreach.private.noteMine'),
  mineHint: t('outreach.private.noteMineHint'),
  mineAlready: t('outreach.private.noteMineAlready'),
  save: t('contacts.saveNote'),
  saved: t('contacts.noteSaved'),
  missing: t('contacts.noteMissing'),
  errors: { ...outreachErrors(t), incomplete: t('contacts.happenedOnFuture') },
});

/** Erasing, the contact's name filled in where the question names them. */
export const eraseText = (t: Translator, name: string): EraseText => ({
  erase: t('contacts.erase'),
  question: t('contacts.eraseQuestion', { name }),
  understand: t('contacts.eraseUnderstand'),
  confirm: t('contacts.eraseConfirm'),
  cancel: t('contacts.cancel'),
  done: t('contacts.erased'),
  errors: { ...outreachErrors(t), stale: t('contacts.eraseAlready') },
});

export const organisationFormText = (t: Translator): OrganisationFormText => ({
  name: t('organisations.name'),
  kind: t('organisations.kind'),
  kindHint: t('organisations.kindHint'),
  kinds: kindNames(t),
  territory: t('organisations.territory'),
  territoryHint: t('organisations.territoryHint'),
  website: t('organisations.website'),
  visibility: visibilityText(t),
  create: t('organisations.create'),
  edit: t('organisations.edit'),
  save: t('organisations.save'),
  cancel: t('organisations.cancel'),
  saved: t('organisations.saved'),
  errors: outreachErrors(t),
});

/** "Quién lo ve" (PLAN M5, step 6). */
export function visibilityText(t: Translator): VisibilityText {
  return {
    legend: t('outreach.private.legend'),
    team: t('outreach.private.team'),
    teamHint: t('outreach.private.teamHint'),
    mine: t('outreach.private.mine'),
    mineHint: t('outreach.private.mineHint'),
  };
}

/** Sharing one's private contact or organisation (PLAN M5, step 6). */
export const shareText = (t: Translator, kind: 'contact' | 'organisation'): ShareText => ({
  intro: t(
    kind === 'contact' ? 'outreach.private.contactIntro' : 'outreach.private.organisationIntro',
  ),
  share: t('outreach.private.share'),
  shared: t('outreach.private.shared'),
  matchesIntro: t('outreach.private.matchesIntro'),
  history: t('outreach.private.history'),
  historyHint: t('outreach.private.historyHint'),
  merge: String(t.raw('outreach.private.merge')),
  merged: t('outreach.private.merged'),
  errors: outreachErrors(t),
});
