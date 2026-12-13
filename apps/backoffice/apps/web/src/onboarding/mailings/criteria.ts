import { countryName } from '@backoffice/domain/places';
import { isStage } from '@backoffice/domain/stages';
import { type getTranslator } from '@backoffice/i18n/messages';

import type { TeamMember } from '@/team/data';

import type { ArrivalChannel } from '../types';
import type { MailingSummary } from './types';

import { formatDay } from '../format';

type Translator = ReturnType<typeof getTranslator>;

/** "Fecha de alta: del 1 de noviembre al 30 de noviembre", or from or up to a day. */
export const arrivalRange = (t: Translator, from: string, to: string): string => {
  const range =
    from && to
      ? t('people.arrivedRangeBoth', { from: formatDay(from), to: formatDay(to) })
      : from
        ? t('people.arrivedRangeFrom', { from: formatDay(from) })
        : t('people.arrivedRangeTo', { to: formatDay(to) });
  return t('people.arrivedRange', { range });
};

/**
 * Who an email is meant for, in words (member emails spec §9): one line per filter, as Personas' chips say them.
 * Empty: no filter, everyone who may get it.
 */
export const criteriaWords = (
  criteria: Record<string, unknown>,
  {
    t,
    team,
    channels,
  }: { t: Translator; team: readonly TeamMember[]; channels: readonly ArrivalChannel[] },
): string[] => {
  const text = (key: string): string =>
    typeof criteria[key] === 'string' ? (criteria[key] as string) : '';
  const words: string[] = [];
  const stages = Array.isArray(criteria.stages) ? criteria.stages.filter(isStage) : [];
  if (stages.length > 0) {
    words.push(
      t('mailings.stages', { stages: stages.map((stage) => t(`stages.${stage}`)).join(', ') }),
    );
  }
  const owner = text('owner');
  if (owner) {
    words.push(
      `${t('people.owner')}: ${
        owner === 'none'
          ? t('people.ownerNone')
          : (team.find((member) => member.userId === owner)?.displayName ?? owner)
      }`,
    );
  }
  if (typeof criteria.inCommunity === 'boolean') {
    words.push(
      `${t('people.inCommunity')}: ${criteria.inCommunity ? t('people.inCommunityYes') : t('people.inCommunityNo')}`,
    );
  }
  if (typeof criteria.team === 'boolean') {
    words.push(`${t('people.team')}: ${criteria.team ? t('people.teamYes') : t('people.teamNo')}`);
  }
  const arrival = text('arrival');
  if (arrival) {
    words.push(
      `${t('people.arrival')}: ${
        arrival === 'none'
          ? t('people.arrivalNone')
          : (channels.find((channel) => channel.id === arrival)?.label ?? arrival)
      }`,
    );
  }
  const from = text('arrivedFrom');
  const to = text('arrivedTo');
  if (from || to) {
    words.push(arrivalRange(t, from, to));
    if (criteria.includeUnknownArrival === true) {
      words.push(t('people.includeUnknownArrivalChip'));
    }
  }
  const province = text('province');
  if (province) {
    words.push(`${t('people.province')}: ${province}`);
  }
  const country = text('country');
  if (country) {
    words.push(
      `${t('people.country')}: ${country === 'none' ? t('people.countryNone') : countryName(country)}`,
    );
  }
  return words;
};

/** How far an email went, in words: nothing for a draft. */
export const progressOf = (
  t: Translator,
  mailing: Pick<MailingSummary, 'status' | 'counts'>,
): string => {
  if (mailing.status === 'draft') {
    return '';
  }
  const { counts } = mailing;
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return counts.skipped + counts.failed > 0
    ? t('mailings.progressMore', {
        sent: counts.sent,
        total,
        skipped: counts.skipped,
        failed: counts.failed,
      })
    : t('mailings.progress', { sent: counts.sent, total });
};
