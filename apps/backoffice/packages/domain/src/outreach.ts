/**
 * Outreach letters (outreach spec §3): one per campaign (PLAN R101); a merge field that doesn't resolve fails the
 * letter rather than leaving a blank, nobody's gender is guessed from their name, a dash a person wouldn't type fails
 * it too, and nothing here sends anything. The letter is text for a person to read,
 * adjust and send; `mailtoLink` only opens their own mail client with it.
 */

/**
 * Who a letter is addressed to (PLAN R101): a person, at an organisation of the directory or at none, or an
 * organisation's own inbox (no person).
 */
export interface Addressee {
  /** The directory's organisation's name; none for someone at no organisation. */
  org?: string | null;
  personName?: string | null;
}

/**
 * The Spanish greeting, always neutral: "Estimado/a", since guessing from a first name would misgender real people in a
 * cold email. An inbox gets "compañeras y compañeros", the ordinary register of union correspondence. Null when there
 * is nobody to greet: no person, and no organisation either (an erased contact that had none).
 */
export const salutation = (addressee: Addressee): string | null => {
  const person = addressee.personName?.trim();
  if (person) {
    return `Estimado/a ${person}:`;
  }
  const org = addressee.org?.trim();
  return org ? `Estimadas compañeras y compañeros de ${org}:` : null;
};

/** The fields a template may use. */
export const MERGE_FIELDS = ['saludo', 'org', 'role', 'firma'] as const;
export type MergeField = (typeof MERGE_FIELDS)[number];

const FIELD = /\{\{\s*([\w.]+)\s*\}\}/gu;

/** The fields a text uses, once each, in order. */
export const fieldsIn = (text: string): string[] => [
  ...new Set([...text.matchAll(FIELD)].map((match) => match[1] ?? '')),
];

/**
 * Fills in `{{field}}`s. An unknown or empty field is reported, and left as it was, rather than rendered as a blank:
 * a half-merged email is worse than none.
 */
export const merge = (
  text: string,
  fields: Readonly<Partial<Record<string, string | null>>>,
): { output: string; missing: string[] } => {
  const missing = new Set<string>();
  const output = text.replaceAll(FIELD, (whole, key: string) => {
    const value = Object.hasOwn(fields, key) ? fields[key] : undefined;
    if (value === undefined || value === null || value.trim() === '') {
      missing.add(key);
      return whole;
    }
    return value;
  });
  return { output, missing: [...missing] };
};

export const countWords = (text: string): number => text.split(/\s+/u).filter(Boolean).length;

export interface ProseIssue {
  /** `emDash` and `enDash` fail a letter; a `phrase` only warns. */
  rule: 'emDash' | 'enDash' | 'phrase';
  found: string;
  /** The words around it, on one line. */
  context: string;
  fatal: boolean;
}

/**
 * The campaign's own letters, written by hand, use no em or en dashes: they punctuate with commas, colons and
 * semicolons. A dash is the mark of a compressed sentence, and a reader who notices reads the whole email as
 * machine-written.
 */
const DASHES: readonly [RegExp, ProseIssue['rule']][] = [
  [/—/gu, 'emDash'],
  [/–/gu, 'enDash'],
];

/** Openers and connectives that read as filler in Spanish correspondence: rare in the letters, common in generated
 * prose. Deliberately short; not a style guide. */
const PHRASES: readonly RegExp[] = [
  /\bcabe (?:señalar|destacar|mencionar|resaltar)\b/giu,
  /\bes importante (?:señalar|destacar|recordar|mencionar)\b/giu,
  /\ben (?:definitiva|resumen|conclusión)\b/giu,
  /\bno duden? en (?:ponerse|contactar|escribir)/giu,
  /\bun mundo (?:cada vez más|en constante)/giu,
  /\bpanorama (?:actual|cambiante)\b/giu,
  /\bha llegado para quedarse\b/giu,
  /\bde la mano de la (?:tecnología|innovación)\b/giu,
  /\bsin lugar a dudas\b/giu,
  /\bplantea (?:importantes|numerosos|múltiples)\b/giu,
  /\bel presente (?:correo|escrito|documento)\b/giu,
  /\bquedamos a su (?:entera )?disposición\b/giu,
  /\bnos complace\b/giu,
  /\besperamos su pronta respuesta\b/giu,
];

const CONTEXT = 45;

/** Checks the text that reaches the recipient: the merged letter, since a dash arrives through an organisation's name
 * as easily as through the template. */
export const checkProse = (text: string): ProseIssue[] => {
  const issues: ProseIssue[] = [];
  const scan = (pattern: RegExp, rule: ProseIssue['rule'], fatal: boolean): void => {
    for (const match of text.matchAll(pattern)) {
      const at = match.index;
      const found = match[0];
      issues.push({
        rule,
        found,
        context: text
          .slice(Math.max(0, at - CONTEXT), at + found.length + CONTEXT)
          .replaceAll(/\s+/gu, ' ')
          .trim(),
        fatal,
      });
    }
  };
  for (const [pattern, rule] of DASHES) {
    scan(pattern, rule, true);
  }
  for (const pattern of PHRASES) {
    scan(pattern, 'phrase', false);
  }
  return issues;
};

/** Targets without a priority go last: most of a list is not urgent, and marking everything urgent marks nothing. */
export const NO_PRIORITY = Number.MAX_SAFE_INTEGER;

/** The order targets go out in: priority, then a stable tie-break. */
export const bySendOrder = (
  a: { priority?: number | null; id: string },
  b: { priority?: number | null; id: string },
): number => (a.priority ?? NO_PRIORITY) - (b.priority ?? NO_PRIORITY) || a.id.localeCompare(b.id);

export interface LetterTemplate {
  subject: string;
  body: string;
  maxWords?: number | null;
  /** The sources of the claims the letter makes. */
  sources: readonly string[];
}

export interface LetterContact extends Addressee {
  role?: string | null;
}

/** Why a letter can't be written. */
export type LetterProblem =
  | { kind: 'noTemplate' }
  | { kind: 'unresolved'; fields: string[] }
  | { kind: 'prose'; issue: ProseIssue };

/** What a person should look at before sending. */
export type LetterWarning =
  { kind: 'prose'; issue: ProseIssue } | { kind: 'long'; words: number; maxWords: number };

export type Letter =
  | {
      ok: true;
      subject: string;
      body: string;
      words: number;
      /** The letter's sources: for the sender to check the claims. */
      sources: string[];
      warnings: LetterWarning[];
    }
  | { ok: false; problems: LetterProblem[] };

/** Writes one letter (outreach spec §3), or says every reason it can't. */
export const renderLetter = ({
  template,
  contact,
  signature,
}: {
  /** The campaign's letter, if it has one. */
  template: LetterTemplate | undefined;
  contact: LetterContact;
  signature: string;
}): Letter => {
  if (!template) {
    return { ok: false, problems: [{ kind: 'noTemplate' }] };
  }
  const problems: LetterProblem[] = [];
  const fields: Record<MergeField, string | null | undefined> = {
    saludo: salutation(contact),
    org: contact.org,
    role: contact.role,
    firma: signature,
  };
  const subject = merge(template.subject, fields);
  const body = merge(template.body, fields);
  const unresolved = [...new Set([...subject.missing, ...body.missing])];
  if (unresolved.length > 0) {
    problems.push({ kind: 'unresolved', fields: unresolved });
  }
  const warnings: LetterWarning[] = [];
  for (const issue of [...checkProse(subject.output), ...checkProse(body.output)]) {
    if (issue.fatal) {
      problems.push({ kind: 'prose', issue });
    } else {
      warnings.push({ kind: 'prose', issue });
    }
  }
  if (problems.length > 0) {
    return { ok: false, problems };
  }
  const words = countWords(body.output);
  if (template.maxWords && words > template.maxWords) {
    warnings.push({ kind: 'long', words, maxWords: template.maxWords });
  }
  return {
    ok: true,
    subject: subject.output,
    body: body.output,
    words,
    sources: [...template.sources],
    warnings,
  };
};

/** An address in a `mailto:` link: escaped, but readable. */
const mailtoAddress = (address: string): string =>
  encodeURIComponent(address.trim()).replaceAll('%40', '@');

/**
 * A `mailto:` link (RFC 6068) that opens the sender's own mail client with the letter filled in, for them to read and
 * send: line breaks as CRLF, everything escaped. Some clients cut long links, so the page offers copy buttons too.
 */
export const mailtoLink = ({
  to,
  cc = [],
  subject,
  body,
}: {
  to: readonly string[];
  cc?: readonly string[];
  subject: string;
  body: string;
}): string => {
  const query = [
    ...(cc.length > 0 ? [`cc=${cc.map(mailtoAddress).join(',')}`] : []),
    `subject=${encodeURIComponent(subject)}`,
    `body=${encodeURIComponent(body.replaceAll(/\r?\n/gu, '\r\n'))}`,
  ];
  return `mailto:${to.map(mailtoAddress).join(',')}?${query.join('&')}`;
};
