import { randomUUID } from 'node:crypto';

import { NoAnswer, noAnswerFor, type NoAnswerKey } from './ask.js';

/**
 * Translations under way (ADR-0009). One takes longer than a request may, so whoever asks for it gets its id at once,
 * and asks for it until it's there. In memory: the API runs as one copy, and one lost to a restart is asked for again.
 */

export type JobState<T> =
  { state: 'done'; result: T } | { state: 'failed'; error: NoAnswerKey } | { state: 'working' };

/** For two or three tabs at once; more is a mistake, or somebody else's program. */
const MOST_EACH = 3;
/** Of everyone's: far more than a day's work, and a stop to what a fault could spend. */
const MOST_AN_HOUR = 120;
const AN_HOUR = 3_600_000;
/** What nobody came for is forgotten. */
const KEPT_FOR = 900_000;

export const translationJobs = <T>({
  onFailure,
  now = Date.now,
}: {
  /** Told of each that failed for a reason somebody has to look at. */
  onFailure: (error: NoAnswer) => void;
  now?: () => number;
}) => {
  const jobs = new Map<string, { owner: string; at: number; job: JobState<T> }>();
  let started: number[] = [];

  const tidy = () => {
    const at = now();
    started = started.filter((one) => at - one < AN_HOUR);
    for (const [id, { job, at: since }] of jobs) {
      if (job.state !== 'working' && at - since > KEPT_FOR) {
        jobs.delete(id);
      }
    }
  };

  return {
    /** Starts one for `owner`: its id, or undefined where there are too many already. */
    start: (owner: string, run: () => Promise<T>): string | undefined => {
      tidy();
      const under = [...jobs.values()].filter(
        (one) => one.owner === owner && one.job.state === 'working',
      );
      if (under.length >= MOST_EACH || started.length >= MOST_AN_HOUR) {
        return undefined;
      }
      const id = randomUUID();
      started.push(now());
      jobs.set(id, { owner, at: now(), job: { state: 'working' } });
      void run().then(
        (result) => jobs.set(id, { owner, at: now(), job: { state: 'done', result } }),
        (error: unknown) => {
          const why = noAnswerFor(error);
          jobs.set(id, { owner, at: now(), job: { state: 'failed', error: why.key } });
          if (why.key === 'failed' || why.key === 'spent') {
            onFailure(why);
          }
        },
      );
      return id;
    },
    /** How `owner`'s is going; undefined for one there isn't, or that is somebody else's. */
    get: (owner: string, id: string): JobState<T> | undefined => {
      tidy();
      const one = jobs.get(id);
      return one?.owner === owner ? one.job : undefined;
    },
  };
};
