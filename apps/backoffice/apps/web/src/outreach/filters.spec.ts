import { describe, expect, it } from 'vitest';

import {
  contactApiQuery,
  contactFiltersFromPage,
  contactPageQuery,
  foldedContactFilters,
  hasContactFilters,
  MAX_SKIPPED,
  nextApiQuery,
  nextFiltersFromPage,
  nextPageQuery,
  NO_CONTACT_FILTERS,
  organisationApiQuery,
  organisationFiltersFromPage,
} from './filters';

const ID = '0190a0b0-0000-7000-8000-000000000001';
const OTHER = '0190a0b0-0000-7000-8000-000000000002';

describe('the contact filters', () => {
  it('reads the Spanish address, dropping what it cannot mean', () => {
    expect(
      contactFiltersFromPage({
        buscar: ' sindicato ',
        tipo: 'union',
        relacion: 'engaged',
        responsable: 'yo',
        quien: 'yo',
      }),
    ).toEqual({
      q: 'sindicato',
      kind: 'union',
      stage: 'engaged',
      owner: 'me',
      visibility: 'private',
    });
    // Stages that are gone (PLAN R101) mean nothing in the address.
    expect(contactFiltersFromPage({ tipo: 'club', relacion: 'friend', responsable: 'x' })).toEqual(
      NO_CONTACT_FILTERS,
    );
    expect(contactFiltersFromPage({ relacion: 'identified' })).toEqual(NO_CONTACT_FILTERS);
  });

  it("writes the page's address and the API's query", () => {
    const filters = contactFiltersFromPage({ relacion: 'to_contact', responsable: ID });
    expect(contactPageQuery(filters)).toBe(`?relacion=to_contact&responsable=${ID}`);
    expect(contactApiQuery(filters)).toBe(`?stage=to_contact&owner=${ID}`);
    // "Quién lo ve" (PLAN M5, step 6): `quien=equipo` in the address, `visibility=team` for the API.
    expect(contactPageQuery({ ...NO_CONTACT_FILTERS, visibility: 'team' })).toBe('?quien=equipo');
    expect(contactApiQuery({ ...NO_CONTACT_FILTERS, visibility: 'team' })).toBe('?visibility=team');
    expect(contactApiQuery({ ...NO_CONTACT_FILTERS, owner: 'none', kind: 'media' })).toBe(
      '?kind=media&owner=none',
    );
    expect(hasContactFilters(filters)).toBe(true);
    expect(hasContactFilters(NO_CONTACT_FILTERS)).toBe(false);
    expect(contactApiQuery(NO_CONTACT_FILTERS)).toBe('');
  });
});

describe('the organisation filters', () => {
  it('reads the address and writes the query', () => {
    const filters = organisationFiltersFromPage({ buscar: 'Ejemplo', tipo: 'media' });
    expect(organisationApiQuery(filters)).toBe('?q=Ejemplo&kind=media');
    expect(organisationApiQuery(organisationFiltersFromPage({ tipo: 'club' }))).toBe('');
  });
});

describe("Siguiente's address", () => {
  it('reads the campaign and the targets left for later', () => {
    expect(nextFiltersFromPage({ campana: ID, saltar: `${OTHER},nope,${OTHER}` })).toEqual({
      campaign: ID,
      skip: [OTHER],
    });
    expect(nextFiltersFromPage({ campana: 'todas' })).toEqual({ campaign: '', skip: [] });
  });

  it('keeps the address short, dropping the oldest left for later first', () => {
    const many = Array.from(
      { length: MAX_SKIPPED + 5 },
      (_, index) => `0190a0b0-0000-7000-8000-${String(index).padStart(12, '0')}`,
    );
    const query = nextPageQuery({ campaign: '', skip: many });
    const kept = new URLSearchParams(query).get('saltar')?.split(',') ?? [];
    expect(kept).toHaveLength(MAX_SKIPPED);
    expect(kept[0]).toBe(many[5]);
  });

  it('asks the API for the campaign only', () => {
    expect(nextApiQuery({ campaign: ID, skip: [] })).toBe(`?campaign=${ID}`);
    expect(nextApiQuery({ campaign: '', skip: [] })).toBe('');
    expect(nextApiQuery({ campaign: '', skip: [ID, ID] })).toBe(`?skip=${ID}`);
  });
});

describe('Contactos folds its filters under "Más filtros" (PLAN R67)', () => {
  it('says how many of the folded ones are on, the search apart', () => {
    expect(foldedContactFilters(NO_CONTACT_FILTERS)).toBe(0);
    expect(foldedContactFilters({ ...NO_CONTACT_FILTERS, q: 'Ana' })).toBe(0);
    expect(
      foldedContactFilters({
        ...NO_CONTACT_FILTERS,
        stage: 'ally',
        owner: 'me',
        visibility: 'team',
      }),
    ).toBe(3);
  });
});
