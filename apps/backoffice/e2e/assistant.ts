import { STAFF_URL } from './servers.js';

export interface ToolAnswer {
  status: number;
  /** Each thing it answers with, in order; none when the key opens nothing. */
  content: string[];
  /** The first of them. */
  text: string;
}

/** The writing assistant's tools (ADR-0008), asked as a program does: over HTTP, with its person's key and no browser. */
export const toolsWith =
  (key: string) =>
  async (name: string, args: Record<string, unknown>): Promise<ToolAnswer> => {
    const response = await fetch(`${STAFF_URL}/api/mcp`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
    });
    if (!response.ok) {
      return { status: response.status, content: [], text: '' };
    }
    // A client of the protocol's older versions is answered with a stream of one message.
    const message = /^data: (.+)$/mu.exec(await response.text())?.[1] ?? '';
    const { result } = JSON.parse(message) as { result: { content: { text: string }[] } };
    const content = result.content.map(({ text }) => text);
    return { status: response.status, content, text: content[0] ?? '' };
  };
