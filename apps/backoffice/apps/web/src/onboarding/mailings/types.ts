import { isNullableString, isRecord, isString } from '@/data';

import { parseSummary, type PersonSummary } from '../types';

/** Correos' answers from the API (member emails spec §8), checked before a page renders them. */

export const MAILING_STATUSES = ['draft', 'sending', 'stopped', 'sent'] as const;
export type MailingStatus = (typeof MAILING_STATUSES)[number];
export const RECIPIENT_STATUSES = [
  'queued',
  'sending',
  'sent',
  'failed',
  'skipped',
  'unconfirmed',
] as const;
export type RecipientStatus = (typeof RECIPIENT_STATUSES)[number];
export const LEFT_OUT_REASONS = ['erased', 'left', 'discarded', 'refused', 'no_email'] as const;
export type LeftOutReason = (typeof LEFT_OUT_REASONS)[number];

export type RecipientCounts = Record<RecipientStatus, number>;

export interface MailingSummary {
  id: string;
  subject: string;
  status: MailingStatus;
  createdBy: string | null;
  createdAt: string;
  sentBy: string | null;
  sentAt: string | null;
  stoppedAt: string | null;
  counts: RecipientCounts;
}

export interface Mailing extends MailingSummary {
  body: string;
  bodyNameless: string | null;
  replyTo: string | null;
  criteria: Record<string, unknown>;
  stoppedBy: string | null;
}

export interface MailingList {
  mailings: MailingSummary[];
  /** The day's budget when sending is configured; null: drafts only. */
  sending: { dailyLimit: number } | null;
}

export interface Audience {
  count: number;
  people: PersonSummary[];
  next: string | null;
  leftOut: { erased: number; left: number; discarded: number; refused: number; noEmail: number };
  unknownArrival: number;
  tooMany: boolean;
  days: number;
  /** The day's budget, when sending is configured. */
  dailyLimit: number | null;
}

export interface Recipient {
  person: PersonSummary;
  status: RecipientStatus;
  reason: LeftOutReason | null;
  sentAt: string | null;
}

const oneOf = <T extends string>(values: readonly T[], value: unknown): T | undefined =>
  (values as readonly unknown[]).includes(value) ? (value as T) : undefined;

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const parseCounts = (value: unknown): RecipientCounts | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }
  const counts = {} as RecipientCounts;
  for (const status of RECIPIENT_STATUSES) {
    const count = value[status];
    if (!isCount(count)) {
      return undefined;
    }
    counts[status] = count;
  }
  return counts;
};

const parseMailingSummary = (value: unknown): MailingSummary | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }
  const status = oneOf(MAILING_STATUSES, value.status);
  const counts = parseCounts(value.counts);
  return isString(value.id) &&
    isString(value.subject) &&
    status !== undefined &&
    isNullableString(value.createdBy) &&
    isString(value.createdAt) &&
    isNullableString(value.sentBy) &&
    isNullableString(value.sentAt) &&
    isNullableString(value.stoppedAt) &&
    counts !== undefined
    ? {
        id: value.id,
        subject: value.subject,
        status,
        createdBy: value.createdBy,
        createdAt: value.createdAt,
        sentBy: value.sentBy,
        sentAt: value.sentAt,
        stoppedAt: value.stoppedAt,
        counts,
      }
    : undefined;
};

export const parseMailingList = (body: unknown): MailingList | undefined => {
  if (!isRecord(body) || !Array.isArray(body.mailings)) {
    return undefined;
  }
  const mailings = body.mailings.map(parseMailingSummary);
  if (mailings.some((one) => one === undefined)) {
    return undefined;
  }
  const sending =
    isRecord(body.sending) && isCount(body.sending.dailyLimit)
      ? { dailyLimit: body.sending.dailyLimit }
      : null;
  return { mailings: mailings as MailingSummary[], sending };
};

/** Who the admin's emails come from, as recipients read it, and the association their end names (PLAN R103). */
export interface MailingFrom {
  from: string;
  community: string;
}

export const parseMailingFrom = (body: unknown): MailingFrom | undefined =>
  isRecord(body) && typeof body.from === 'string' && typeof body.community === 'string'
    ? { from: body.from, community: body.community }
    : undefined;

export const parseMailing = (body: unknown): Mailing | undefined => {
  const value = isRecord(body) ? body.mailing : undefined;
  const summary = parseMailingSummary(value);
  if (!summary || !isRecord(value)) {
    return undefined;
  }
  return isString(value.body) &&
    isNullableString(value.bodyNameless) &&
    isNullableString(value.replyTo) &&
    isRecord(value.criteria) &&
    isNullableString(value.stoppedBy)
    ? {
        ...summary,
        body: value.body,
        bodyNameless: value.bodyNameless,
        replyTo: value.replyTo,
        criteria: value.criteria,
        stoppedBy: value.stoppedBy,
      }
    : undefined;
};

const parsePeople = (value: unknown): PersonSummary[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const people = value.map(parseSummary);
  return people.some((one) => one === undefined) ? undefined : (people as PersonSummary[]);
};

export const parseAudience = (body: unknown): Audience | undefined => {
  if (!isRecord(body) || !isRecord(body.leftOut)) {
    return undefined;
  }
  const people = parsePeople(body.people);
  const { erased, left, discarded, refused, noEmail } = body.leftOut;
  return people &&
    isCount(body.count) &&
    isNullableString(body.next) &&
    isCount(erased) &&
    isCount(left) &&
    isCount(discarded) &&
    isCount(refused) &&
    isCount(noEmail) &&
    isCount(body.unknownArrival) &&
    typeof body.tooMany === 'boolean' &&
    isCount(body.days)
    ? {
        count: body.count,
        people,
        next: body.next,
        leftOut: { erased, left, discarded, refused, noEmail },
        unknownArrival: body.unknownArrival,
        tooMany: body.tooMany,
        days: body.days,
        dailyLimit: isCount(body.dailyLimit) ? body.dailyLimit : null,
      }
    : undefined;
};

export const parseRecipients = (
  body: unknown,
): { recipients: Recipient[]; next: string | null } | undefined => {
  if (!isRecord(body) || !Array.isArray(body.recipients) || !isNullableString(body.next)) {
    return undefined;
  }
  const recipients = body.recipients.map((value: unknown): Recipient | undefined => {
    if (!isRecord(value)) {
      return undefined;
    }
    const person = parseSummary(value.person);
    const status = oneOf(RECIPIENT_STATUSES, value.status);
    const reason = value.reason === null ? null : oneOf(LEFT_OUT_REASONS, value.reason);
    return person && status && reason !== undefined && isNullableString(value.sentAt)
      ? { person, status, reason, sentAt: value.sentAt }
      : undefined;
  });
  return recipients.some((one) => one === undefined)
    ? undefined
    : { recipients: recipients as Recipient[], next: body.next };
};
