import { describe, expect, it } from 'vitest';

import type { Campaign, ContactDetail, Organisation, Target } from './types';

import {
  anotherOrganisation,
  campaignChange,
  contactChange,
  isNobody,
  listFrom,
  newCampaign,
  newContact,
  newOrganisation,
  organisationChange,
  positiveInteger,
  targetChange,
  templateInput,
} from './forms';

/**
 * A form's fields as typed: anything not given reads as empty, as an untouched field does; a field that repeats (a
 * contact's emails) as its boxes one a line, as the page reads them.
 */
const reader =
  (fields: Readonly<Record<string, string>>) =>
  (name: string): string =>
    fields[name] ?? '';

// Fictional records only (CLAUDE.md).
const contact: ContactDetail = {
  id: 'k1',
  organisation: { id: 'o1', name: 'Sindicato Ejemplo', kind: 'union' },
  organisationId: 'o1',
  personName: 'Berta Ejemplo',
  role: null,
  stage: 'to_contact',
  owner: null,
  anonymised: false,
  private: false,
  emails: ['berta@ejemplo.test', 'secretaria@ejemplo.test'],
  phones: [],
  websites: [],
  socials: ['https://instagram.com/berta'],
  createdAt: '2026-10-15T10:00:00Z',
};

/** The contact's edit form, filled as the page fills it. */
const asTyped = {
  organisationId: 'o1',
  personName: 'Berta Ejemplo',
  emails: 'berta@ejemplo.test\nsecretaria@ejemplo.test\n',
  stage: 'to_contact',
  socials: 'https://instagram.com/berta',
};

describe('lists as typed', () => {
  it('splits by line or comma, without blanks or repeats', () => {
    expect(
      listFrom('https://ejemplo.test/a\n\n https://ejemplo.test/b \r\nhttps://ejemplo.test/a'),
    ).toEqual(['https://ejemplo.test/a', 'https://ejemplo.test/b']);
    expect(listFrom('educación, , sanidad', ',')).toEqual(['educación', 'sanidad']);
  });

  it('reads a positive whole number, empty as none', () => {
    expect(positiveInteger(' 3 ')).toBe(3);
    expect(positiveInteger('')).toBeNull();
    expect(positiveInteger('0')).toBeUndefined();
    expect(positiveInteger('1.5')).toBeUndefined();
    expect(positiveInteger('dos')).toBeUndefined();
  });
});

describe('a new contact', () => {
  it('sends what was filled in, its lists without blanks or repeats', () => {
    expect(
      newContact(
        reader({
          organisationId: 'o1',
          personName: ' Berta Ejemplo ',
          role: '',
          emails: 'berta@ejemplo.test\n\n berta@ejemplo.test \nsecretaria@ejemplo.test',
          phones: '',
          websites: 'https://ejemplo.test',
          socials: 'https://instagram.com/berta\n\nhttps://x.com/berta_ej',
          stage: 'contacted',
        }),
      ),
    ).toEqual({
      organisationId: 'o1',
      personName: 'Berta Ejemplo',
      emails: ['berta@ejemplo.test', 'secretaria@ejemplo.test'],
      websites: ['https://ejemplo.test'],
      socials: ['https://instagram.com/berta', 'https://x.com/berta_ej'],
      stage: 'contacted',
    });
    // A stage that is gone (PLAN R101) is left to the database's default.
    expect(newContact(reader({ personName: 'Berta Ejemplo', stage: 'qualified' }))).toEqual({
      personName: 'Berta Ejemplo',
    });
  });

  it('may be someone at no organisation, but never nobody', () => {
    const alone = newContact(reader({ organisationId: '', personName: 'Berta Ejemplo' }));
    expect(alone).not.toHaveProperty('organisationId');
    expect(isNobody(alone)).toBe(false);
    expect(isNobody(newContact(reader({ organisationId: 'o1' })))).toBe(false);
    expect(isNobody(newContact(reader({ organisationId: '', personName: ' ' })))).toBe(true);
    expect(isNobody({ organisationId: null, personName: null })).toBe(true);
    // An organisation about to join the directory counts.
    expect(isNobody({ personName: null, newOrganisation: 'Medio Ejemplo' })).toBe(false);
    expect(isNobody({ personName: null, newOrganisation: ' ' })).toBe(true);
  });

  it('adds an organisation to the directory first with "Otra…", never sending the choice itself', () => {
    const read = reader({
      organisationId: 'otra',
      newOrganisation: ' Medio Ejemplo ',
      personName: 'Ana',
    });
    expect(anotherOrganisation(read)).toBe('Medio Ejemplo');
    expect(newContact(read)).not.toHaveProperty('organisationId');
    expect(anotherOrganisation(reader({ organisationId: 'otra' }))).toBe('');
    expect(
      anotherOrganisation(reader({ organisationId: 'o1', newOrganisation: 'X' })),
    ).toBeUndefined();
  });
});

describe("a contact's changes", () => {
  it('sends nothing when nothing changed', () => {
    expect(contactChange(contact, reader(asTyped))).toEqual({});
  });

  it('sends only what changed, an emptied field as null and an emptied list as none', () => {
    expect(
      contactChange(
        contact,
        reader({
          ...asTyped,
          personName: '',
          role: 'Secretaría general',
          emails: 'secretaria@ejemplo.test\nberta@ejemplo.test',
          phones: '+34 600 000 000',
          socials: '',
          ownerId: 'u1',
          organisationId: '',
          stage: 'engaged',
        }),
      ),
    ).toEqual({
      personName: null,
      role: 'Secretaría general',
      // The order matters: a letter goes to the first.
      emails: ['secretaria@ejemplo.test', 'berta@ejemplo.test'],
      phones: ['+34 600 000 000'],
      socials: [],
      ownerId: 'u1',
      organisationId: null,
      stage: 'engaged',
    });
    expect(contactChange(contact, reader({ ...asTyped, emails: '' }))).toEqual({ emails: [] });
  });

  it('leaves the organisation to the page with "Otra…", which adds it first', () => {
    expect(
      contactChange(
        contact,
        reader({ ...asTyped, organisationId: 'otra', newOrganisation: 'Medio' }),
      ),
    ).toEqual({});
  });
});

describe('campaigns', () => {
  const campaign: Campaign = {
    id: 'c1',
    slug: 'carta-ejemplo',
    name: 'Carta de ejemplo',
    goal: null,
    language: 'es',
    fromName: null,
    fromEmail: null,
    signature: '',
    status: 'draft',
    owner: null,
    createdAt: '2026-10-15T10:00:00Z',
  };

  it('makes a new one in Spanish unless said otherwise', () => {
    expect(newCampaign(reader({ slug: ' Carta-Ejemplo ', name: 'Carta de ejemplo' }))).toEqual({
      slug: 'carta-ejemplo',
      name: 'Carta de ejemplo',
      language: 'es',
    });
  });

  it('changes only what changed, never the slug', () => {
    expect(
      campaignChange(
        campaign,
        reader({
          slug: 'otra',
          name: 'Carta de ejemplo',
          language: 'es',
          status: 'active',
          fromEmail: 'equipo@ejemplo.test',
          signature: 'Equipo de ejemplo',
        }),
      ),
    ).toEqual({
      status: 'active',
      fromEmail: 'equipo@ejemplo.test',
      signature: 'Equipo de ejemplo',
    });
  });

  it('takes a template whole, its body as written', () => {
    expect(
      templateInput(
        reader({
          subject: ' Asunto ',
          body: '{{saludo}}\r\n\r\nTexto.\r\n',
          maxWords: '250',
          sources: 'https://ejemplo.test',
        }),
      ),
    ).toEqual({
      subject: 'Asunto',
      body: '{{saludo}}\n\nTexto.',
      maxWords: 250,
      sources: ['https://ejemplo.test'],
    });
    expect(templateInput(reader({ subject: 'a', body: 'b', maxWords: 'cien' }))).toBeUndefined();
  });
});

describe('targets', () => {
  const target: Target = {
    id: 't1',
    contact,
    status: 'pending',
    owner: null,
    priority: null,
    nextAction: null,
    nextActionDue: null,
    sentAt: null,
    repliedAt: null,
    meetingAt: null,
    notes: null,
  };

  it('sends only what changed', () => {
    expect(targetChange(target, reader({ status: 'pending' }))).toEqual({});
    expect(
      targetChange(
        target,
        reader({
          status: 'ready',
          priority: '2',
          nextAction: 'Llamar',
          nextActionDue: '2026-10-20',
        }),
      ),
    ).toEqual({ status: 'ready', priority: 2, nextAction: 'Llamar', nextActionDue: '2026-10-20' });
  });

  it('refuses a priority that is not a positive whole number', () => {
    expect(targetChange(target, reader({ status: 'pending', priority: '0' }))).toBeUndefined();
  });
});

describe('organisations', () => {
  it('makes a new one as "other" unless a kind is chosen', () => {
    expect(newOrganisation(reader({ name: ' Asociación Ejemplo ' }))).toEqual({
      name: 'Asociación Ejemplo',
      kind: 'other',
    });
  });

  it('is the team’s unless "Solo yo" is chosen, a contact as an organisation (PLAN M5, step 6)', () => {
    expect(newOrganisation(reader({ name: 'A', visibility: 'team' }))).not.toHaveProperty(
      'private',
    );
    expect(newOrganisation(reader({ name: 'A', visibility: 'private' }))).toMatchObject({
      private: true,
    });
    expect(newContact(reader({ personName: 'X', visibility: 'private' }))).toMatchObject({
      private: true,
    });
    expect(newContact(reader({ personName: 'X' }))).not.toHaveProperty('private');
  });

  it('changes only what changed', () => {
    const organisation: Organisation = {
      id: 'o1',
      name: 'Asociación Ejemplo',
      kind: 'other',
      territory: null,
      website: null,
      private: false,
      createdAt: '',
    };
    expect(
      organisationChange(
        organisation,
        reader({
          name: 'Asociación Ejemplo',
          kind: 'association',
          website: 'https://ejemplo.test',
        }),
      ),
    ).toEqual({ kind: 'association', website: 'https://ejemplo.test' });
  });
});
