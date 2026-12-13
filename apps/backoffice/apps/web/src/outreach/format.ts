import { fieldsIn, MERGE_FIELDS } from '@backoffice/domain/outreach';

import { fill } from '@/fill';

import {
  type ContactSummary,
  type LetterProblem,
  type LetterWarning,
  type ProseIssue,
  TARGET_STATUSES,
  type TargetStatus,
} from './types';

/**
 * The outreach pages' words and orders, pure, for the server pages and their client components alike (no message
 * formatter): a campaign's board by status, where each target stands in the queue, and a letter's problems and warnings
 * in words.
 */

/** A campaign's targets by status, in the board's order of statuses, each group still in send order. */
export const groupByStatus = <T extends { status: TargetStatus }>(
  targets: readonly T[],
): { status: TargetStatus; targets: T[] }[] =>
  TARGET_STATUSES.map((status) => ({
    status,
    targets: targets.filter((target) => target.status === status),
  })).filter((group) => group.targets.length > 0);

/** The statuses that still wait to go out: the queue Siguiente serves. */
export const QUEUED: readonly TargetStatus[] = ['pending', 'ready'];

/** Where each target still to send stands in the queue, from 1, in the order given (the API's send order). */
export const queuePositions = (
  targets: readonly { id: string; status: TargetStatus }[],
): Map<string, number> => {
  const positions = new Map<string, number>();
  for (const target of targets) {
    if (QUEUED.includes(target.status)) {
      positions.set(target.id, positions.size + 1);
    }
  }
  return positions;
};

/** "Prioridad 1", or "Sin prioridad": none sorts last. */
export const priorityLabel = (
  priority: number | null,
  words: { priority: string; none: string },
): string =>
  priority === null ? words.none : fill(words.priority, { priority: String(priority) });

/** A campaign's counts by target status, in the board's order, without the empty ones; and how many in all. */
export const countsByStatus = (
  counts: Readonly<Partial<Record<TargetStatus, number>>>,
): { rows: [TargetStatus, number][]; total: number } => {
  const rows = TARGET_STATUSES.flatMap((status): [TargetStatus, number][] => {
    const count = counts[status] ?? 0;
    return count > 0 ? [[status, count]] : [];
  });
  return { rows, total: rows.reduce((sum, [, count]) => sum + count, 0) };
};

type Named = Pick<ContactSummary, 'personName' | 'organisation' | 'anonymised'>;

/**
 * Who a contact is, in a line: the person, or the organisation's own inbox. The database keeps a contact from being
 * neither until it is erased.
 */
export const contactName = (contact: Named, words: { inbox: string; anonymised: string }): string =>
  contact.personName?.trim() ||
  (contact.anonymised || !contact.organisation
    ? words.anonymised
    : fill(words.inbox, { org: contact.organisation.name }));

/** Who a contact is and where: "Berta Ejemplo · Asociación Ejemplo", the name alone for someone at no organisation. */
export const contactLabel = (
  contact: Named,
  words: { inbox: string; anonymised: string },
): string =>
  contact.organisation && contact.personName?.trim()
    ? `${contactName(contact, words)} · ${contact.organisation.name}`
    : contactName(contact, words);

/** Where a contact is and what they do: "Asociación Ejemplo · Presidencia", either alone, or nothing. */
export const placeAndRole = (contact: Pick<ContactSummary, 'organisation' | 'role'>): string =>
  [contact.organisation?.name, contact.role].filter(Boolean).join(' · ');

/** Where a problem is put right: the contact's page, or a part of the campaign's. */
export type Fix = 'contact' | 'campaign' | 'template';

/** The words a letter's problems and warnings take: templates keep their `{name}` placeholders. */
export interface LetterWords {
  noTemplate: string;
  /** "Faltan datos para: {fields}." */
  unresolved: string;
  /** "… «{context}» …" */
  emDash: string;
  enDash: string;
  /** "Frase de relleno «{found}» en «{context}»." */
  phrase: string;
  /** "{words} palabras; el límite es {maxWords}." */
  long: string;
  unknownProblem: string;
  unknownWarning: string;
  /** Each merge field in words. */
  fields: Readonly<Record<string, string>>;
}

/** Merge fields filled from the contact's own data: a gap in one is fixed on their page. */
const CONTACT_FIELDS: ReadonlySet<string> = new Set(['saludo', 'org', 'role']);

/** Merge fields in words, "el cargo ({{role}})"; one that isn't a merge field, as the template wrote it. */
export const fieldNames = (fields: readonly string[], names: Readonly<Record<string, string>>) =>
  fields
    .map((field) =>
      names[field] === undefined ? `{{${field}}}` : `${names[field]} ({{${field}}})`,
    )
    .join(', ');

const proseText = (issue: ProseIssue, words: LetterWords): string =>
  fill(words[issue.rule], { found: issue.found, context: issue.context });

/** A problem in words, and where to put it right. */
export const problemText = (
  problem: LetterProblem,
  words: LetterWords,
): { text: string; fixes: Fix[] } => {
  switch (problem.kind) {
    case 'noTemplate':
      return { text: words.noTemplate, fixes: ['template'] };
    case 'unresolved': {
      const fixes = new Set<Fix>();
      for (const field of problem.fields) {
        fixes.add(
          CONTACT_FIELDS.has(field) ? 'contact' : field === 'firma' ? 'campaign' : 'template',
        );
      }
      return {
        text: fill(words.unresolved, { fields: fieldNames(problem.fields, words.fields) }),
        fixes: [...fixes],
      };
    }
    case 'prose':
      return { text: proseText(problem.issue, words), fixes: ['template'] };
    default:
      return { text: words.unknownProblem, fixes: [] };
  }
};

/** A warning in words. */
export const warningText = (warning: LetterWarning, words: LetterWords): string => {
  switch (warning.kind) {
    case 'prose':
      return proseText(warning.issue, words);
    case 'long':
      return fill(words.long, {
        words: String(warning.words),
        maxWords: String(warning.maxWords),
      });
    default:
      return words.unknownWarning;
  }
};

/** The fields a template uses that aren't merge fields: each makes every letter fail (outreach spec §3). */
export const unknownMergeFields = (...texts: readonly string[]): string[] => [
  ...new Set(
    texts.flatMap(fieldsIn).filter((field) => !(MERGE_FIELDS as readonly string[]).includes(field)),
  ),
];

/**
 * Whether a source is a web address, to show as a link: anything else (a note like "BOE, 12 de marzo", or a
 * `javascript:` someone typed) is shown as text.
 */
export const isWebLink = (value: string): boolean => /^https?:\/\/[^\s"<>]+$/iu.test(value.trim());
