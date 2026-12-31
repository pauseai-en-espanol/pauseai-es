// A stand-in for Claude's API in e2e runs («Traducir con IA», ADR-0009). It gives back what it's sent with « (ia)» after
// each line of text, in the shape asked for, as a stream. Run directly by Node (type stripping), so it imports nothing
// from the project.
import { createServer } from 'node:http';

interface Asked {
  messages: { content: string }[];
  output_config: { format: { schema: { properties: Record<string, unknown> } } };
}

/** What is inside the last `tag` of a text. */
const inTag = (text: string, tag: string): string => {
  const [, ...found] = text.split(`<${tag}>\n`);
  return found.at(-1)?.split(`\n</${tag}>`)[0] ?? '';
};

const said = (text: string): string =>
  text
    .split('\n')
    .map((line) => (line === '' || line.startsWith('::') ? line : `${line} (ia)`))
    .join('\n');

const answerTo = ({ messages, output_config }: Asked): Record<string, unknown> => {
  const prompt = messages[0]?.content ?? '';
  const { properties } = output_config.format.schema;
  if ('translations' in properties) {
    const texts = prompt.matchAll(/<text number="(\d+)"[^>]*>\n([\s\S]*?)\n<\/text>/gu);
    return {
      translations: [...texts].map(([, number, text]) => ({
        text: said(text ?? ''),
        number: Number(number),
      })),
    };
  }
  if ('edits' in properties) {
    const lines = inTag(inTag(prompt, 'translation'), 'body').split('\n');
    const last = lines.filter((line) => line !== '' && !line.startsWith('::')).at(-1) ?? '';
    return { edits: [{ find: last, replace: `${last} (al día)`, field: 'body' }] };
  }
  const spanish = inTag(prompt, 'spanish');
  return Object.fromEntries(
    Object.keys(properties).map((field) => [field, said(inTag(spanish, field))]),
  );
};

const event = (type: string, data: Record<string, unknown>): string =>
  `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

const server = createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/healthz') {
    response.end('ok');
    return;
  }
  const chunks: Buffer[] = [];
  request.on('data', (chunk: Buffer) => chunks.push(chunk));
  request.on('end', () => {
    const asked = JSON.parse(Buffer.concat(chunks).toString('utf8')) as Asked;
    const text = JSON.stringify(answerTo(asked));
    response.writeHead(200, { 'content-type': 'text/event-stream' });
    response.end(
      [
        event('message_start', {
          message: {
            id: 'msg_e2e',
            type: 'message',
            role: 'assistant',
            model: 'claude-e2e',
            content: [],
            stop_reason: null,
            stop_sequence: null,
            usage: { input_tokens: 1, output_tokens: 1 },
          },
        }),
        event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }),
        event('content_block_delta', { index: 0, delta: { type: 'text_delta', text } }),
        event('content_block_stop', { index: 0 }),
        event('message_delta', {
          delta: { stop_reason: 'end_turn', stop_sequence: null },
          usage: { output_tokens: 1 },
        }),
        event('message_stop', {}),
      ].join(''),
    );
  });
});

server.listen(Number(process.env.PORT), '127.0.0.1');
