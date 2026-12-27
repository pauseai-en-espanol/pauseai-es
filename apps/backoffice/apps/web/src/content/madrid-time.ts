import { TIME_ZONE } from '@/onboarding/format';

/** An instant in the form of a date and time field (`2026-11-21T18:00`), in Madrid's time, and back. */

const parts = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/u;

/** What the field shows for an instant. */
export const toMadridField = (iso: string): string => parts.format(new Date(iso)).replace(' ', 'T');

/**
 * The instant a field's date and time is in Madrid; undefined when it isn't one. An hour the clocks skip in spring is
 * the next one; of the hour they repeat in autumn, the first.
 */
export const fromMadridField = (local: string): string | undefined => {
  const asUtc = LOCAL.test(local) ? Date.parse(`${local}Z`) : Number.NaN;
  if (Number.isNaN(asUtc)) {
    return undefined;
  }
  // Madrid is one or two hours ahead: the earliest of the two whose clock reads what was typed.
  const candidates = [2, 1].map((hours) => new Date(asUtc - hours * 3_600_000).toISOString());
  return candidates.find((iso) => toMadridField(iso) === local) ?? candidates[1];
};
