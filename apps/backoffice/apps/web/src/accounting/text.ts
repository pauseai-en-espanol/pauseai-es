import { messages, type Translator } from '@backoffice/i18n/messages';

import type { Staff } from '@/session';

import { ACCOUNT_KINDS, type AccountKind, ENTRY_KINDS, type EntryKind } from './types';

/**
 * Who sees the books (ADR-0006 decision 5): tesorería records, admins read. The pages ask so they can say it in words;
 * the API and the database refuse anyone else anyway.
 */
export const canReadBooks = (me: Staff): boolean =>
  me.staff.roles.includes('tesoreria') || me.staff.roles.includes('admin');

export const canKeepBooks = (me: Staff): boolean => me.staff.roles.includes('tesoreria');

export const kindNames = (t: Translator): Readonly<Record<EntryKind, string>> =>
  Object.fromEntries(ENTRY_KINDS.map((kind) => [kind, t(`books.kinds.${kind}`)])) as Record<
    EntryKind,
    string
  >;

export const accountKindNames = (t: Translator): Readonly<Record<AccountKind, string>> =>
  Object.fromEntries(
    ACCOUNT_KINDS.map((kind) => [kind, t(`books.accountKinds.${kind}`)]),
  ) as Record<AccountKind, string>;

export const statusNames = (t: Translator): Readonly<Record<'draft' | 'posted', string>> => ({
  draft: t('books.statuses.draft'),
  posted: t('books.statuses.posted'),
});

/** The refusals' words for the books' forms, by the API's code or the field it named (write.ts). */
export const bookErrors = (t: Translator): Readonly<Record<string, string>> => ({
  ...messages.es.books.errors,
  invalid: t('errors.invalid'),
  stale: t('books.errors.posted'),
  incomplete: t('books.errors.unbalanced'),
  limit: t('errors.limit'),
  network: t('errors.network'),
  signIn: t('errors.signIn'),
});

export const chartErrors = (t: Translator): Readonly<Record<string, string>> => ({
  ...messages.es.books.chart.errors,
  invalid: t('errors.invalid'),
  network: t('errors.network'),
  linked: t('books.chart.errors.inUse'),
});

export const yearErrors = (t: Translator): Readonly<Record<string, string>> => ({
  ...messages.es.books.years.errors,
  invalid: t('errors.invalid'),
  network: t('errors.network'),
  incomplete: t('books.years.errors.assemblyDate'),
});

export const bankErrors = (t: Translator): Readonly<Record<string, string>> => ({
  ...messages.es.books.bank.errors,
  invalid: t('errors.invalid'),
  stale: t('books.bank.errors.matchedAlready'),
  limit: t('errors.limit'),
  network: t('errors.network'),
  signIn: t('errors.signIn'),
});

export const budgetErrors = (t: Translator): Readonly<Record<string, string>> => ({
  ...messages.es.books.budget.errors,
  invalid: t('books.budget.errors.amount'),
  incomplete: t('books.budget.errors.nested'),
  network: t('errors.network'),
  signIn: t('errors.signIn'),
});
