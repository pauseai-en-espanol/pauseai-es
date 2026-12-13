import { COUNTRY_CODES } from '@backoffice/domain/places';
import {
  ATTENTION_REASONS,
  type AttentionReason,
  isStage,
  type Stage,
} from '@backoffice/domain/stages';

/**
 * The filters of Personas and the Onboarding Pipeline, and their two spellings: the page's address, in Spanish, so a list can be
 * bookmarked and shared (`?etapa=new&responsable=yo`), and the API's query (docs/spec/staff-api.md, People).
 */
export interface PeopleFilters {
  /** A name, a phone number or an email. */
  q: string;
  stages: Stage[];
  /** 'me', 'none', a staff member's id, or '' for anyone. */
  owner: string;
  attention: boolean;
  inCommunity: 'yes' | 'no' | '';
  /** On the team: linked to an active team account (PLAN M5, step 5). */
  team: 'yes' | 'no' | '';
  /** "Llegó por" (PLAN M5): an entry's id, 'none' for not said, or '' for any. */
  arrival: string;
  /** Whether "Llegó el" is known. */
  arrivedOn: 'known' | 'unknown' | '';
  /** "Fecha de alta" from this day (yyyy-mm-dd), included, or '' (member emails spec §4). */
  arrivedFrom: string;
  /** "Fecha de alta" up to this day, included, or ''. */
  arrivedTo: string;
  /** With a range, also those whose "Fecha de alta" nobody knows. */
  includeUnknownArrival: boolean;
  /** Their email (member emails spec §7): 'refused' (said no to email), 'none' (has none), or '' for any. */
  email: 'refused' | 'none' | '';
  /** One attention reason: Hoy's "Ver los N sin asignar" asks for `unassigned`. */
  reason: AttentionReason | '';
  province: string;
  /** Where they live (PLAN R74): a country's code, 'none' for not said, or '' for any. */
  country: string;
}

export const NO_FILTERS: PeopleFilters = {
  q: '',
  stages: [],
  owner: '',
  attention: false,
  inCommunity: '',
  team: '',
  arrival: '',
  arrivedOn: '',
  arrivedFrom: '',
  arrivedTo: '',
  includeUnknownArrival: false,
  email: '',
  reason: '',
  province: '',
  country: '',
};

/** The reasons as the address spells them, in Spanish. */
const REASON_WORDS: Readonly<Record<AttentionReason, string>> = {
  unassigned: 'sin-asignar',
  action_due: 'accion-pendiente',
  no_next_step: 'sin-siguiente-paso',
  follow_up: 'toca-seguimiento',
  left_community: 'ha-salido',
  possible_duplicate: 'posible-duplicado',
};

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

const all = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const first = (value: string | string[] | undefined): string => all(value)[0]?.trim() ?? '';

/** A day as the address and the API spell it, or '' for anything else. */
const day = (value: string): string =>
  /^\d{4}-\d{2}-\d{2}$/u.test(value) && !Number.isNaN(Date.parse(value)) ? value : '';

/** The filters an address asks for; anything it can't mean is left out. */
export const filtersFromPage = (params: SearchParams): PeopleFilters => {
  const owner = first(params.responsable);
  const community = first(params.comunidad);
  const team = first(params.equipo);
  const arrival = first(params.llegada);
  const arrivedOn = first(params.fecha);
  const email = first(params.correo);
  const country = first(params.pais);
  const reason = ATTENTION_REASONS.find((key) => REASON_WORDS[key] === first(params.motivo));
  return {
    q: first(params.buscar).slice(0, 200),
    stages: [...new Set(all(params.etapa).filter(isStage))],
    owner: owner === 'yo' ? 'me' : owner === 'nadie' ? 'none' : UUID.test(owner) ? owner : '',
    attention: first(params.atencion) === '1',
    inCommunity: community === 'si' ? 'yes' : community === 'no' ? 'no' : '',
    team: team === 'si' ? 'yes' : team === 'no' ? 'no' : '',
    arrival: arrival === 'ninguna' ? 'none' : UUID.test(arrival) ? arrival : '',
    arrivedOn: arrivedOn === 'sabida' ? 'known' : arrivedOn === 'no-se-sabe' ? 'unknown' : '',
    arrivedFrom: day(first(params.desde)),
    arrivedTo: day(first(params.hasta)),
    includeUnknownArrival: first(params['sin-fecha']) === '1',
    email: email === 'no-quiere' ? 'refused' : email === 'sin-correo' ? 'none' : '',
    reason: reason ?? '',
    province: first(params.provincia).slice(0, 100),
    country:
      country === 'ninguno'
        ? 'none'
        : COUNTRY_CODES.includes(country.toUpperCase())
          ? country.toUpperCase()
          : '',
  };
};

const query = (params: URLSearchParams): string => {
  const text = params.toString();
  return text === '' ? '' : `?${text}`;
};

/** A reason as the address spells it, for a form that keeps it. */
export const pageReason = (reason: AttentionReason): string => REASON_WORDS[reason];

/** The page's address for the filters. */
export const pageQuery = (filters: PeopleFilters): string => {
  const params = new URLSearchParams();
  if (filters.q) {
    params.set('buscar', filters.q);
  }
  for (const stage of filters.stages) {
    params.append('etapa', stage);
  }
  if (filters.owner) {
    params.set(
      'responsable',
      filters.owner === 'me' ? 'yo' : filters.owner === 'none' ? 'nadie' : filters.owner,
    );
  }
  if (filters.attention) {
    params.set('atencion', '1');
  }
  if (filters.inCommunity) {
    params.set('comunidad', filters.inCommunity === 'yes' ? 'si' : 'no');
  }
  if (filters.team) {
    params.set('equipo', filters.team === 'yes' ? 'si' : 'no');
  }
  if (filters.arrival) {
    params.set('llegada', filters.arrival === 'none' ? 'ninguna' : filters.arrival);
  }
  if (filters.arrivedOn) {
    params.set('fecha', filters.arrivedOn === 'known' ? 'sabida' : 'no-se-sabe');
  }
  if (filters.arrivedFrom) {
    params.set('desde', filters.arrivedFrom);
  }
  if (filters.arrivedTo) {
    params.set('hasta', filters.arrivedTo);
  }
  if (filters.includeUnknownArrival && (filters.arrivedFrom || filters.arrivedTo)) {
    params.set('sin-fecha', '1');
  }
  if (filters.email) {
    params.set('correo', filters.email === 'refused' ? 'no-quiere' : 'sin-correo');
  }
  if (filters.reason) {
    params.set('motivo', REASON_WORDS[filters.reason]);
  }
  if (filters.province) {
    params.set('provincia', filters.province);
  }
  if (filters.country) {
    params.set('pais', filters.country === 'none' ? 'ninguno' : filters.country.toLowerCase());
  }
  return query(params);
};

/** The API's query for the filters. */
export const apiQuery = (
  filters: PeopleFilters,
  { cursor, limit }: { cursor?: string | undefined; limit?: number } = {},
): string => {
  const params = new URLSearchParams();
  if (filters.q) {
    params.set('q', filters.q);
  }
  for (const stage of filters.stages) {
    params.append('stage', stage);
  }
  if (filters.owner) {
    params.set('owner', filters.owner);
  }
  if (filters.attention) {
    params.set('attention', '1');
  }
  if (filters.inCommunity) {
    params.set('inCommunity', filters.inCommunity === 'yes' ? 'true' : 'false');
  }
  if (filters.team) {
    params.set('team', filters.team === 'yes' ? 'true' : 'false');
  }
  if (filters.arrival) {
    params.set('arrival', filters.arrival);
  }
  if (filters.arrivedOn) {
    params.set('arrivedOn', filters.arrivedOn);
  }
  if (filters.arrivedFrom) {
    params.set('arrivedFrom', filters.arrivedFrom);
  }
  if (filters.arrivedTo) {
    params.set('arrivedTo', filters.arrivedTo);
  }
  if (filters.includeUnknownArrival && (filters.arrivedFrom || filters.arrivedTo)) {
    params.set('includeUnknownArrival', 'true');
  }
  if (filters.email) {
    params.set('email', filters.email);
  }
  if (filters.reason) {
    params.set('reason', filters.reason);
  }
  if (filters.province) {
    params.set('province', filters.province);
  }
  if (filters.country) {
    params.set('country', filters.country);
  }
  if (limit !== undefined) {
    params.set('limit', String(limit));
  }
  if (cursor) {
    params.set('cursor', cursor);
  }
  return query(params);
};

/** The admin's export of the list the filters show (docs/spec/staff-api.md, Admin). */
export const exportHref = (filters: PeopleFilters): string =>
  `/api/export/people.csv${apiQuery(filters)}`;

/** Whether any filter is set, so the page offers to clear them. */
export const hasFilters = (filters: PeopleFilters): boolean => pageQuery(filters) !== '';

/**
 * Who an email to members is meant for (member emails spec §4), from the list's filters: all but the search,
 * "Necesita atención" and its reasons, which change by the hour. `owner` 'me' is said as the admin's own id.
 */
export const mailingCriteria = (filters: PeopleFilters, me: string): Record<string, unknown> => ({
  ...(filters.stages.length > 0 ? { stages: filters.stages } : {}),
  ...(filters.owner ? { owner: filters.owner === 'me' ? me : filters.owner } : {}),
  ...(filters.inCommunity ? { inCommunity: filters.inCommunity === 'yes' } : {}),
  ...(filters.team ? { team: filters.team === 'yes' } : {}),
  ...(filters.arrival ? { arrival: filters.arrival } : {}),
  ...(filters.arrivedFrom ? { arrivedFrom: filters.arrivedFrom } : {}),
  ...(filters.arrivedTo ? { arrivedTo: filters.arrivedTo } : {}),
  ...(filters.includeUnknownArrival && (filters.arrivedFrom || filters.arrivedTo)
    ? { includeUnknownArrival: true }
    : {}),
  ...(filters.province ? { province: filters.province } : {}),
  ...(filters.country ? { country: filters.country } : {}),
});

/** Whether the list's filters have something an email leaves out: the search, or "Necesita atención". */
export const outsideCriteria = (filters: PeopleFilters): boolean =>
  filters.q !== '' ||
  filters.attention ||
  filters.reason !== '' ||
  filters.email !== '' ||
  filters.arrivedOn !== '';

/** The list's filters for an email's criteria (member emails spec §9): Personas opened to change them. */
export const filtersOfCriteria = (criteria: Record<string, unknown>): PeopleFilters => {
  const text = (key: string): string =>
    typeof criteria[key] === 'string' ? (criteria[key] as string) : '';
  const yesNo = (key: string): 'yes' | 'no' | '' =>
    criteria[key] === true ? 'yes' : criteria[key] === false ? 'no' : '';
  return {
    ...NO_FILTERS,
    stages: Array.isArray(criteria.stages) ? criteria.stages.filter(isStage) : [],
    owner: text('owner'),
    inCommunity: yesNo('inCommunity'),
    team: yesNo('team'),
    arrival: text('arrival'),
    arrivedFrom: day(text('arrivedFrom')),
    arrivedTo: day(text('arrivedTo')),
    includeUnknownArrival: criteria.includeUnknownArrival === true,
    province: text('province'),
    country: text('country'),
  };
};
