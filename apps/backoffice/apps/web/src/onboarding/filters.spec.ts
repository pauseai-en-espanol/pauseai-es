import { describe, expect, it } from 'vitest';

import {
  apiQuery,
  exportHref,
  filtersFromPage,
  filtersOfCriteria,
  hasFilters,
  mailingCriteria,
  NO_FILTERS,
  outsideCriteria,
  pageQuery,
} from './filters';

const OWNER = '0190f8c4-0000-7000-8000-000000000103';

describe('the people filters', () => {
  it('read the page address in Spanish', () => {
    expect(
      filtersFromPage({
        buscar: '  Ana ',
        etapa: ['new', 'contacting', 'no-es-etapa', 'new'],
        responsable: 'yo',
        atencion: '1',
        comunidad: 'si',
        // "Entró por" is no filter since it became "Canal de alta" (PLAN R58): an old address's is left out.
        fuente: 'airtable',
        provincia: 'Provincia de ejemplo',
      }),
    ).toEqual({
      q: 'Ana',
      stages: ['new', 'contacting'],
      owner: 'me',
      attention: true,
      inCommunity: 'yes',
      team: '',
      arrival: '',
      arrivedOn: '',
      arrivedFrom: '',
      arrivedTo: '',
      includeUnknownArrival: false,
      email: '',
      reason: '',
      province: 'Provincia de ejemplo',
      country: '',
    });
  });

  it('read and write "Fecha de alta" between two days, and whether they have email (member emails spec)', () => {
    const filters = filtersFromPage({
      desde: '2026-11-01',
      hasta: '2026-11-30',
      'sin-fecha': '1',
      correo: 'no-quiere',
    });
    expect(filters).toMatchObject({
      arrivedFrom: '2026-11-01',
      arrivedTo: '2026-11-30',
      includeUnknownArrival: true,
      email: 'refused',
    });
    expect(pageQuery(filters)).toBe(
      '?desde=2026-11-01&hasta=2026-11-30&sin-fecha=1&correo=no-quiere',
    );
    expect(apiQuery(filters)).toBe(
      '?arrivedFrom=2026-11-01&arrivedTo=2026-11-30&includeUnknownArrival=true&email=refused',
    );
    // A day that isn't one, and "sin fecha" without a range, say nothing.
    expect(filtersFromPage({ desde: '2026-13-45', 'sin-fecha': '1' })).toMatchObject({
      arrivedFrom: '',
      includeUnknownArrival: true,
    });
    expect(pageQuery(filtersFromPage({ 'sin-fecha': '1' }))).toBe('');
    expect(filtersFromPage({ correo: 'sin-correo' }).email).toBe('none');
  });

  it('make an email’s criteria of the list’s filters, all but the search and what changes by the hour', () => {
    const filters = {
      ...NO_FILTERS,
      q: 'Ana',
      attention: true,
      stages: ['new' as const],
      owner: 'me',
      inCommunity: 'yes' as const,
      arrivedFrom: '2026-11-01',
      province: 'Teruel',
      country: 'ES',
    };
    expect(mailingCriteria(filters, OWNER)).toEqual({
      stages: ['new'],
      owner: OWNER,
      inCommunity: true,
      arrivedFrom: '2026-11-01',
      province: 'Teruel',
      country: 'ES',
    });
    expect(outsideCriteria(filters)).toBe(true);
    expect(outsideCriteria({ ...filters, q: '', attention: false })).toBe(false);
    // Any of them alone is said not to count: the search, say.
    expect(outsideCriteria({ ...NO_FILTERS, q: 'Ana' })).toBe(true);
    expect(outsideCriteria({ ...NO_FILTERS, email: 'none' })).toBe(true);
    // And back, for Personas to change them.
    expect(filtersOfCriteria(mailingCriteria(filters, OWNER))).toEqual({
      ...NO_FILTERS,
      stages: ['new'],
      owner: OWNER,
      inCommunity: 'yes',
      arrivedFrom: '2026-11-01',
      province: 'Teruel',
      country: 'ES',
    });
  });

  it('leave out what the address cannot mean', () => {
    expect(
      filtersFromPage({ responsable: 'Pepe', comunidad: 'quizá', fuente: 'fax', atencion: 'si' }),
    ).toEqual(NO_FILTERS);
    expect(filtersFromPage({ responsable: OWNER }).owner).toBe(OWNER);
    expect(filtersFromPage({ responsable: 'nadie' }).owner).toBe('none');
  });

  it('round-trip through the page address', () => {
    const filters = {
      ...NO_FILTERS,
      q: 'García',
      stages: ['contacting' as const],
      owner: 'none',
      inCommunity: 'no' as const,
      arrival: 'none',
      arrivedOn: 'unknown' as const,
      reason: 'unassigned' as const,
    };
    const params = Object.fromEntries(new URLSearchParams(pageQuery(filters)));
    expect(filtersFromPage(params)).toEqual(filters);
    expect(pageQuery(NO_FILTERS)).toBe('');
  });

  it('spell “Llegó por”, “Llegó el” and a reason in Spanish, and ignore what they can’t mean (PLAN M5)', () => {
    const channel = '0190f8c4-0000-7000-8000-0000000000aa';
    expect(
      pageQuery({ ...NO_FILTERS, arrival: channel, arrivedOn: 'known', reason: 'follow_up' }),
    ).toBe(`?llegada=${channel}&fecha=sabida&motivo=toca-seguimiento`);
    expect(
      filtersFromPage({ llegada: 'ninguna', fecha: 'no-se-sabe', motivo: 'sin-asignar' }),
    ).toEqual({
      ...NO_FILTERS,
      arrival: 'none',
      arrivedOn: 'unknown',
      reason: 'unassigned',
    });
    expect(filtersFromPage({ llegada: 'whatsapp', fecha: 'ayer', motivo: 'unassigned' })).toEqual(
      NO_FILTERS,
    );
    expect(
      apiQuery({ ...NO_FILTERS, arrival: 'none', arrivedOn: 'unknown', reason: 'unassigned' }),
    ).toBe('?arrival=none&arrivedOn=unknown&reason=unassigned');
  });

  it('ask for where they live by country, or for those nobody said, in Spanish (PLAN R74)', () => {
    expect(pageQuery({ ...NO_FILTERS, country: 'DE' })).toBe('?pais=de');
    expect(filtersFromPage({ pais: 'mx' })).toEqual({ ...NO_FILTERS, country: 'MX' });
    expect(filtersFromPage({ pais: 'ninguno' })).toEqual({ ...NO_FILTERS, country: 'none' });
    expect(filtersFromPage({ pais: 'narnia' })).toEqual(NO_FILTERS);
    expect(apiQuery({ ...NO_FILTERS, country: 'none' })).toBe('?country=none');
  });

  it('ask for the team, or everyone but the team, in Spanish (PLAN M5, step 5)', () => {
    expect(pageQuery({ ...NO_FILTERS, team: 'yes' })).toBe('?equipo=si');
    expect(filtersFromPage({ equipo: 'no' })).toEqual({ ...NO_FILTERS, team: 'no' });
    expect(filtersFromPage({ equipo: 'todos' })).toEqual(NO_FILTERS);
    expect(apiQuery({ ...NO_FILTERS, team: 'yes' })).toBe('?team=true');
    expect(apiQuery({ ...NO_FILTERS, team: 'no' })).toBe('?team=false');
  });

  it('become the API query', () => {
    expect(
      apiQuery(
        {
          ...NO_FILTERS,
          q: '+34 612',
          stages: ['new', 'active'],
          owner: 'me',
          attention: true,
          inCommunity: 'yes',
          province: 'Madrid',
        },
        { cursor: 'c1', limit: 50 },
      ),
    ).toBe(
      '?q=%2B34+612&stage=new&stage=active&owner=me&attention=1&inCommunity=true&province=Madrid&limit=50&cursor=c1',
    );
    expect(apiQuery(NO_FILTERS)).toBe('');
  });

  it('give the export the same filters', () => {
    expect(exportHref({ ...NO_FILTERS, owner: 'none' })).toBe('/api/export/people.csv?owner=none');
  });

  it('say whether anything is filtered', () => {
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, attention: true })).toBe(true);
  });
});
