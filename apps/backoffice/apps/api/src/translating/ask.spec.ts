import type { AddressInfo } from 'node:net';

import { createServer, type Server } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';

import { askClaude } from './ask.js';

/** What the stand-in says to each request, in order; the last one, from then on. */
type Said = { status: number; error: Record<string, unknown> } | { stop: string; text?: string };

const event = (name: string, data: Record<string, unknown>) =>
  `event: ${name}\ndata: ${JSON.stringify({ type: name, ...data })}\n\n`;

const streamed = ({ stop, text }: { stop: string; text?: string }): string =>
  [
    event('message_start', {
      message: {
        id: 'msg_prueba',
        type: 'message',
        role: 'assistant',
        model: 'claude-opus-5-6',
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      },
    }),
    ...(text === undefined
      ? []
      : [
          event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }),
          event('content_block_delta', { index: 0, delta: { type: 'text_delta', text } }),
          event('content_block_stop', { index: 0 }),
        ]),
    event('message_delta', {
      delta: { stop_reason: stop, stop_sequence: null },
      usage: { output_tokens: 1 },
    }),
    event('message_stop', {}),
  ].join('');

let server: Server | undefined;
afterEach(() => server?.close());

const claude = async (...answers: Said[]) => {
  const requests: { headers: Record<string, unknown>; body: Record<string, unknown> }[] = [];
  server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      requests.push({
        headers: request.headers,
        body: JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>,
      });
      const said = answers[Math.min(requests.length, answers.length) - 1];
      if (said && 'status' in said) {
        response.writeHead(said.status, {
          'content-type': 'application/json',
          'x-should-retry': 'false',
        });
        response.end(JSON.stringify({ type: 'error', error: said.error }));
      } else if (said) {
        response.writeHead(200, { 'content-type': 'text/event-stream' });
        response.end(streamed(said));
      }
    });
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    requests,
    ask: askClaude({ key: 'clave-de-prueba', baseUrl: `http://127.0.0.1:${port}` }),
  };
};

const QUESTION = { system: 'Traduce.', prompt: 'Hola', schema: { type: 'object' } };

describe('askClaude (ADR-0009)', () => {
  it('asks with the key it’s given, in the shape asked for, and gives back what was said', async () => {
    const { ask, requests } = await claude({ stop: 'end_turn', text: '{"title":"Hola"}' });
    expect(await ask(QUESTION)).toEqual({ title: 'Hola' });
    expect(requests).toHaveLength(1);
    expect(requests[0]?.headers).toMatchObject({
      authorization: 'Bearer clave-de-prueba',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
    });
    expect(requests[0]?.body).toMatchObject({
      model: 'claude-opus-5-6',
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: QUESTION.schema } },
      system: 'Traduce.',
      messages: [{ role: 'user', content: 'Hola' }],
    });
  });

  it('asks again when what it said wasn’t in the shape, once', async () => {
    const { ask, requests } = await claude(
      { stop: 'schema_enforcement_failed', text: '{"tit' },
      { stop: 'end_turn', text: '{}' },
    );
    expect(await ask(QUESTION)).toEqual({});
    expect(requests).toHaveLength(2);
    const twice = await claude({ stop: 'schema_enforcement_failed' });
    await expect(twice.ask(QUESTION)).rejects.toMatchObject({ key: 'unfit' });
    expect(twice.requests).toHaveLength(2);
  });

  const LIMIT = 'You have reached your specified API usage limits.';
  it.each<[string, Said]>([
    ['refused', { stop: 'refusal' }],
    ['unfit', { stop: 'max_tokens', text: '{"title":"Ho' }],
    ['unfit', { stop: 'end_turn', text: 'Hola' }],
    ['spent', { status: 400, error: { type: 'invalid_request_error', message: LIMIT } }],
    ['spent', { status: 402, error: { type: 'billing_error', message: 'No credit' } }],
    ['busy', { status: 429, error: { type: 'rate_limit_error', message: 'Slow down' } }],
    ['busy', { status: 529, error: { type: 'overloaded_error', message: 'Overloaded' } }],
    ['failed', { status: 401, error: { type: 'authentication_error', message: 'Bad key' } }],
    ['failed', { status: 400, error: { type: 'invalid_request_error', message: 'Bad schema' } }],
  ])('says %s when that is why there’s no answer (%o)', async (key, said) => {
    const { ask } = await claude(said);
    const error = await ask(QUESTION).catch((one: unknown) => one);
    expect(error).toMatchObject({ name: 'NoAnswer', key });
    // Never what was asked, nor with what key.
    expect(String(error)).not.toMatch(/Hola|clave-de-prueba/u);
  });

  it('says it’s busy when there’s nobody there', async () => {
    const { ask } = await claude({ stop: 'end_turn' });
    await new Promise((resolve) => server?.close(resolve));
    await expect(ask(QUESTION)).rejects.toMatchObject({ key: 'busy' });
  });
});
