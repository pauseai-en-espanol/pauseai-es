import {
  type Campaign,
  type ContactDetail,
  isCampaignStatus,
  isContactStage,
  isOrganisationKind,
  isTargetStatus,
  type Organisation,
  type OrganisationKind,
  type Target,
} from './types';

/**
 * What the outreach forms send: trimmed, in the API's shapes (docs/spec/staff-api.md, M3), and for a change only what
 * changed, an emptied field as null. Pure, so it is tested here; `read` gives a form field's text as typed, and a field
 * that repeats (a contact's emails, PLAN R101) as its values one a line.
 */

type Read = (name: string) => string;

/** A list typed one item a line (sources, a contact's emails), or with commas: no blanks, no repeats. */
export const listFrom = (value: string, separator: string | RegExp = /\r?\n/u): string[] => [
  ...new Set(
    value
      .split(separator)
      .map((item) => item.trim())
      .filter((item) => item !== ''),
  ),
];

/** A text field as the API takes it: trimmed, and null when emptied. */
const optional = (value: string): string | null => (value.trim() === '' ? null : value.trim());

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((item, index) => item === b[index]);

/** A positive whole number as typed, null when empty; undefined when it isn't one. */
export const positiveInteger = (value: string): number | null | undefined => {
  const text = value.trim();
  if (text === '') {
    return null;
  }
  const number = Number(text);
  return Number.isInteger(number) && number > 0 ? number : undefined;
};

/** What `POST /api/outreach/contacts` takes (PLAN R101). */
export interface ContactInput {
  organisationId?: string | null;
  personName?: string | null;
  role?: string | null;
  emails?: string[];
  phones?: string[];
  websites?: string[];
  socials?: string[];
  stage?: string;
  ownerId?: string | null;
  /** "Solo yo" (PLAN M5, step 6): only when made, and false to share it with the team. */
  private?: boolean;
  /** With `private: false`, "Compartir también mis notas" (PLAN R52): its history while private goes along. */
  shareHistory?: boolean;
}

const CONTACT_TEXTS = ['personName', 'role'] as const;
/** A contact's emails, phones, webs and profiles: any number of each, one box each in the form. */
export const CONTACT_LISTS = ['emails', 'phones', 'websites', 'socials'] as const;

/** The organisation choice that adds one to the directory, named in its own box ("Otra…"). */
export const ANOTHER_ORGANISATION = 'otra';

/** The directory's organisation chosen, or none: never "Otra…", which the page adds first. */
const chosenOrganisation = (read: Read): string | null => {
  const id = optional(read('organisationId'));
  return id === ANOTHER_ORGANISATION ? null : id;
};

/** The organisation to add to the directory first, when "Otra…" is chosen: its name, or '' when left empty. */
export const anotherOrganisation = (read: Read): string | undefined =>
  read('organisationId') === ANOTHER_ORGANISATION ? read('newOrganisation').trim() : undefined;

/** A new contact from its form: what was filled in, nothing for what wasn't. */
export const newContact = (read: Read): ContactInput => {
  const input: ContactInput = {};
  for (const key of CONTACT_TEXTS) {
    const value = optional(read(key));
    if (value !== null) {
      input[key] = value;
    }
  }
  const organisationId = chosenOrganisation(read);
  if (organisationId !== null) {
    input.organisationId = organisationId;
  }
  const ownerId = optional(read('ownerId'));
  if (ownerId !== null) {
    input.ownerId = ownerId;
  }
  const stage = read('stage');
  if (isContactStage(stage)) {
    input.stage = stage;
  }
  for (const key of CONTACT_LISTS) {
    const list = listFrom(read(key));
    if (list.length > 0) {
      input[key] = list;
    }
  }
  if (read('visibility') === 'private') {
    input.private = true;
  }
  return input;
};

/**
 * Whether a contact, as it would be saved, is nobody: a contact is a person, an organisation or both (outreach spec
 * §1). An organisation about to be added counts.
 */
export const isNobody = (contact: {
  personName?: string | null;
  organisationId?: string | null;
  newOrganisation?: string | undefined;
}): boolean =>
  !contact.personName?.trim() && !contact.organisationId && !contact.newOrganisation?.trim();

/** A contact's changes from its edit form: only what changed, an emptied field as null. */
export const contactChange = (contact: ContactDetail, read: Read): ContactInput => {
  const change: ContactInput = {};
  for (const key of CONTACT_TEXTS) {
    const value = optional(read(key));
    if (value !== contact[key]) {
      change[key] = value;
    }
  }
  // "Otra…" changes it too, to the one the page adds first.
  const organisationId = chosenOrganisation(read);
  if (organisationId !== contact.organisationId && anotherOrganisation(read) === undefined) {
    change.organisationId = organisationId;
  }
  const ownerId = optional(read('ownerId'));
  if (ownerId !== (contact.owner?.userId ?? null)) {
    change.ownerId = ownerId;
  }
  const stage = read('stage');
  if (isContactStage(stage) && stage !== contact.stage) {
    change.stage = stage;
  }
  for (const key of CONTACT_LISTS) {
    const list = listFrom(read(key));
    if (!sameList(list, contact[key])) {
      change[key] = list;
    }
  }
  return change;
};

/** What `POST /api/outreach/campaigns` takes. */
export interface CampaignInput {
  slug?: string;
  name?: string;
  goal?: string | null;
  language?: string;
  fromName?: string | null;
  fromEmail?: string | null;
  signature?: string;
  status?: string;
  ownerId?: string | null;
}

const CAMPAIGN_TEXTS = ['goal', 'fromName', 'fromEmail'] as const;

/** A new campaign from its form. The language is Spanish unless said otherwise. */
export const newCampaign = (read: Read): CampaignInput => {
  const input: CampaignInput = {
    slug: read('slug').trim().toLowerCase(),
    name: read('name').trim(),
    language: read('language').trim().toLowerCase() || 'es',
  };
  for (const key of CAMPAIGN_TEXTS) {
    const value = optional(read(key));
    if (value !== null) {
      input[key] = value;
    }
  }
  const signature = read('signature').trim();
  if (signature !== '') {
    input.signature = signature;
  }
  return input;
};

/** A campaign's changes: only what changed (never its slug). */
export const campaignChange = (campaign: Campaign, read: Read): CampaignInput => {
  const change: CampaignInput = {};
  const name = read('name').trim();
  if (name !== campaign.name) {
    change.name = name;
  }
  const language = read('language').trim().toLowerCase();
  if (language !== '' && language !== campaign.language) {
    change.language = language;
  }
  for (const key of CAMPAIGN_TEXTS) {
    const value = optional(read(key));
    if (value !== campaign[key]) {
      change[key] = value;
    }
  }
  const signature = read('signature').trim();
  if (signature !== campaign.signature) {
    change.signature = signature;
  }
  const status = read('status');
  if (isCampaignStatus(status) && status !== campaign.status) {
    change.status = status;
  }
  const ownerId = optional(read('ownerId'));
  if (ownerId !== (campaign.owner?.userId ?? null)) {
    change.ownerId = ownerId;
  }
  return change;
};

/** What `PUT /api/outreach/campaigns/:id/template` takes: the campaign's whole letter. */
export interface TemplateInput {
  subject: string;
  body: string;
  maxWords?: number;
  sources: string[];
  notes?: string;
}

/** A template from its form; undefined when the word limit isn't a positive whole number. */
export const templateInput = (read: Read): TemplateInput | undefined => {
  const maxWords = positiveInteger(read('maxWords'));
  if (maxWords === undefined) {
    return undefined;
  }
  const notes = read('notes').trim();
  return {
    subject: read('subject').trim(),
    // The body keeps its own line breaks and spacing: it is the letter.
    body: read('body').replaceAll(/\r\n/gu, '\n').trim(),
    ...(maxWords === null ? {} : { maxWords }),
    sources: listFrom(read('sources')),
    ...(notes === '' ? {} : { notes }),
  };
};

/** A campaign's slug, as the database takes it. */
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/u;

/** What `PATCH /api/outreach/targets/:id` takes. */
export interface TargetChange {
  status?: string;
  ownerId?: string | null;
  priority?: number | null;
  nextAction?: string | null;
  nextActionDue?: string | null;
  notes?: string | null;
}

/** A target's changes from its form; undefined when the priority isn't a positive whole number. */
export const targetChange = (target: Target, read: Read): TargetChange | undefined => {
  const priority = positiveInteger(read('priority'));
  if (priority === undefined) {
    return undefined;
  }
  const change: TargetChange = {};
  const status = read('status');
  if (isTargetStatus(status) && status !== target.status) {
    change.status = status;
  }
  const ownerId = optional(read('ownerId'));
  if (ownerId !== (target.owner?.userId ?? null)) {
    change.ownerId = ownerId;
  }
  if (priority !== target.priority) {
    change.priority = priority;
  }
  for (const key of ['nextAction', 'nextActionDue', 'notes'] as const) {
    const value = optional(read(key));
    if (value !== target[key]) {
      change[key] = value;
    }
  }
  return change;
};

/** What `POST /api/outreach/organisations` takes. */
export interface OrganisationInput {
  name?: string;
  kind?: OrganisationKind;
  territory?: string | null;
  website?: string | null;
  /** "Solo yo" (PLAN M5, step 6): only when made, and false to share it with the team. */
  private?: boolean;
  /** With `private: false`, "Compartir también mis notas" (PLAN R52): its history while private goes along. */
  shareHistory?: boolean;
}

const ORGANISATION_TEXTS = ['territory', 'website'] as const;

export const newOrganisation = (read: Read): OrganisationInput => {
  const kind = read('kind');
  const input: OrganisationInput = {
    name: read('name').trim(),
    kind: isOrganisationKind(kind) ? kind : 'other',
  };
  for (const key of ORGANISATION_TEXTS) {
    const value = optional(read(key));
    if (value !== null) {
      input[key] = value;
    }
  }
  if (read('visibility') === 'private') {
    input.private = true;
  }
  return input;
};

export const organisationChange = (organisation: Organisation, read: Read): OrganisationInput => {
  const change: OrganisationInput = {};
  const name = read('name').trim();
  if (name !== organisation.name) {
    change.name = name;
  }
  const kind = read('kind');
  if (isOrganisationKind(kind) && kind !== organisation.kind) {
    change.kind = kind;
  }
  for (const key of ORGANISATION_TEXTS) {
    const value = optional(read(key));
    if (value !== organisation[key]) {
      change[key] = value;
    }
  }
  return change;
};
