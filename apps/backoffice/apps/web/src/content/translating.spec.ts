import { describe, expect, it, vi } from 'vitest';

import type { WriteAnswer } from '@/write';

import { isSameTexts, type Texts, translatedTexts, waitFor, withTranslated } from './translating';

const BEFORE: Texts = {
  title: 'La propuesta',
  description: 'Qué pedimos.',
  claim: '',
  answer: '',
  body: 'Una pausa.',
  sources: '',
  keywords: '',
};
const answer = (body: Record<string, unknown>, status = 200): WriteAnswer => ({
  ok: status < 400,
  status,
  ...(typeof body.error === 'string' ? { error: body.error } : {}),
  body,
});
const STARTED = answer({ id: 'una' }, 202);

const waiting = async (...answers: WriteAnswer[]) => {
  const ask = vi.fn(async () => answers[Math.min(ask.mock.calls.length, answers.length) - 1]!);
  return [await waitFor(STARTED, () => true, { ask, every: 0 }), ask.mock.calls.length] as const;
};

describe('what comes back of «Traducir con IA» (ADR-0009)', () => {
  it('goes in the fields it’s for, and leaves the rest as they were', () => {
    const came = withTranslated(BEFORE, {
      texts: { title: 'La proposta', body: 7 },
      differs: true,
    });
    expect(came).toEqual({ texts: { ...BEFORE, title: 'La proposta' }, differs: true });
    expect(withTranslated(BEFORE, {})).toBeUndefined();
    expect(isSameTexts(BEFORE, { ...BEFORE })).toBe(true);
    expect(isSameTexts(BEFORE, { ...BEFORE, keywords: 'x' })).toBe(false);
  });

  it('is each short text’s, by its words in Spanish', () => {
    expect(translatedTexts({ texts: { Riesgos: 'Riscos', Pausa: null } })).toEqual([
      ['Riesgos', 'Riscos'],
    ]);
    expect(translatedTexts({})).toEqual([]);
  });

  it('is waited for until it’s there', async () => {
    const working = answer({ state: 'working' });
    const [came, times] = await waiting(
      working,
      answer({}, 502),
      working,
      answer({ state: 'done', result: { texts: {} } }),
    );
    expect(came).toMatchObject({ ok: true, body: { texts: {} } });
    expect(times).toBe(4);
  });

  it('says why there’s none', async () => {
    expect((await waiting(answer({ state: 'failed', error: 'spent' })))[0]).toMatchObject({
      ok: false,
      error: 'spent',
    });
    expect((await waiting(answer({ error: 'notFound' }, 404)))[0]).toMatchObject({ error: 'gone' });
    const [lost, times] = await waiting({ ok: false, status: 0, error: 'network', body: {} });
    expect(lost).toMatchObject({ ok: false, error: 'network' });
    expect(times).toBe(6);
  });

  it('asks for nothing when it wasn’t started, or nobody waits for it any more', async () => {
    const ask = vi.fn();
    const refused = answer({ error: 'tooMany' }, 429);
    expect(await waitFor(refused, () => true, { ask })).toBe(refused);
    expect(await waitFor(STARTED, () => false, { ask })).toMatchObject({ ok: false });
    expect(ask).not.toHaveBeenCalled();
  });
});
