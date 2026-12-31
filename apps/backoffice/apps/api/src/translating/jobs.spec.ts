import { describe, expect, it, vi } from 'vitest';

import { NoAnswer } from './ask.js';
import { translationJobs } from './jobs.js';

const ALBA = 'persona-1';
const BERTO = 'persona-2';
const never = () => new Promise<string>(() => {});

describe('translationJobs (ADR-0009)', () => {
  it('is working until it’s done, and only whoever asked for it can see it', async () => {
    const jobs = translationJobs<string>({ onFailure: vi.fn() });
    let end: (text: string) => void = () => {};
    const id =
      jobs.start(ALBA, async () => new Promise<string>((resolve) => (end = resolve))) ?? '';
    expect(jobs.get(ALBA, id)).toEqual({ state: 'working' });
    end('Hola');
    await vi.waitFor(() => expect(jobs.get(ALBA, id)).toEqual({ state: 'done', result: 'Hola' }));
    expect(jobs.get(BERTO, id)).toBeUndefined();
    expect(jobs.get(ALBA, 'otra')).toBeUndefined();
  });

  it('says why one failed, and tells whoever looks after it only of what they can put right', async () => {
    const onFailure = vi.fn();
    const jobs = translationJobs<string>({ onFailure });
    const failing = (error: unknown) =>
      jobs.start(ALBA, async () => {
        throw error;
      }) ?? '';
    const [busy, spent] = [
      failing(new NoAnswer('busy', 'later')),
      failing(new NoAnswer('spent', 'no credit')),
    ];
    await vi.waitFor(() =>
      expect(jobs.get(ALBA, spent)).toEqual({ state: 'failed', error: 'spent' }),
    );
    expect(jobs.get(ALBA, busy)).toEqual({ state: 'failed', error: 'busy' });
    expect(onFailure.mock.calls.map(([error]) => (error as NoAnswer).key)).toEqual(['spent']);
  });

  it('takes three at once from each, and so many an hour from everyone', () => {
    let at = 0;
    const jobs = translationJobs<string>({ onFailure: vi.fn(), now: () => at });
    const three = [1, 2, 3].map(() => jobs.start(ALBA, never));
    expect(three.every((id) => id !== undefined)).toBe(true);
    expect(jobs.start(ALBA, never)).toBeUndefined();
    expect(jobs.start(BERTO, never)).toBeDefined();
    for (let one = 4; one < 120; one += 1) {
      expect(jobs.start(`otra-${one}`, never)).toBeDefined();
    }
    expect(jobs.start('otra', never)).toBeUndefined();
    at = 3_600_000;
    expect(jobs.start('otra', never)).toBeDefined();
  });

  it('forgets one nobody came for', async () => {
    let at = 0;
    const jobs = translationJobs<string>({ onFailure: vi.fn(), now: () => at });
    const id = jobs.start(ALBA, async () => 'Hola') ?? '';
    await vi.waitFor(() => expect(jobs.get(ALBA, id)?.state).toBe('done'));
    at = 900_001;
    expect(jobs.get(ALBA, id)).toBeUndefined();
  });
});
