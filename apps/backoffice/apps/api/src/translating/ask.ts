import Anthropic from '@anthropic-ai/sdk';

/**
 * The one place that calls Claude (ADR-0009): a question, and its answer in the shape asked for. What is asked is the
 * site's texts; nothing about anyone comes this way.
 */

export interface Question {
  /** Who is asked and how to do it: ours. */
  system: string;
  /** What to do it with: the site's texts. */
  prompt: string;
  /** The answer's shape, as a JSON schema: every property required, and no other. */
  schema: Record<string, unknown>;
}

export type Ask = (question: Question) => Promise<unknown>;

/**
 * Why there's no answer, as the staff app says it: `spent`, no credit left, or the limit put on it reached; `busy`, not
 * now; `refused`, Claude won't; `unfit`, it couldn't be done as it should; `failed`, something to be looked at.
 */
export type NoAnswerKey = 'busy' | 'failed' | 'refused' | 'spent' | 'unfit';

/** No answer. Its message is for the log: never the texts, nor the key. */
export class NoAnswer extends Error {
  constructor(
    readonly key: NoAnswerKey,
    message: string,
  ) {
    super(message);
    this.name = 'NoAnswer';
  }
}

export interface ClaudeConfig {
  key: string;
  /** Anthropic's own unless said otherwise: a stand-in, for the tests. */
  baseUrl?: string | undefined;
}

const MODEL = 'claude-opus-5-6';
/** The longest page there may be, and what is thought before writing it. */
const MAX_TOKENS = 64_000;

/** The limit put on the key's own spending comes as a plain 400, told apart by its words alone. */
const isSpent = (error: InstanceType<typeof Anthropic.APIError>): boolean =>
  error.status === 402 ||
  error instanceof Anthropic.EnforcedSpendLimitReachedError ||
  (error.status === 400 && /usage limits|credit balance/iu.test(error.message));

/** What an error of the library's is to whoever asked. */
export const noAnswerFor = (error: unknown): NoAnswer => {
  if (error instanceof NoAnswer) {
    return error;
  }
  if (!(error instanceof Anthropic.APIError)) {
    // The library's own, as a connection cut half way: its name says enough.
    return new NoAnswer(
      'busy',
      `Claude did not answer: ${error instanceof Error ? error.name : 'unknown'}`,
    );
  }
  const said = `Claude answered ${error.status ?? 'nothing'} (${error.type ?? error.name}, ${error.requestID ?? 'no request id'})`;
  if (isSpent(error)) {
    return new NoAnswer('spent', said);
  }
  // Tried again by the library twice already.
  const isLater =
    error instanceof Anthropic.APIConnectionError ||
    error instanceof Anthropic.RateLimitError ||
    error instanceof Anthropic.InternalServerError ||
    error.type === 'overloaded_error' ||
    error.type === 'api_error';
  return new NoAnswer(isLater ? 'busy' : 'failed', said);
};

/** Asks Claude, with the key it's given. */
export const askClaude = ({ key, baseUrl }: ClaudeConfig): Ask => {
  const client = new Anthropic({
    apiKey: key,
    // Nothing from the environment instead of the key, and nothing of what is asked in the log.
    authToken: null,
    logLevel: 'off',
    ...(baseUrl === undefined ? {} : { baseURL: baseUrl }),
  });
  const once = async ({ system, prompt, schema }: Question) => {
    try {
      return await client.beta.messages
        .stream({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          thinking: { type: 'adaptive' },
          output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
          system,
          messages: [{ role: 'user', content: prompt }],
          // A text about what AI could do may look like asking how: another model is asked, and answers here.
          fallbacks: 'default',
          betas: ['server-side-fallback-2026-07-01'],
        })
        .finalMessage();
    } catch (error) {
      throw noAnswerFor(error);
    }
  };
  return async (question) => {
    let message = await once(question);
    if (message.stop_reason === 'schema_enforcement_failed') {
      message = await once(question);
    }
    if (message.stop_reason !== 'end_turn') {
      throw new NoAnswer(
        message.stop_reason === 'refusal' ? 'refused' : 'unfit',
        `Claude stopped: ${message.stop_reason} (${message.id})`,
      );
    }
    const said = message.content.filter((block) => block.type === 'text').at(-1);
    try {
      return JSON.parse(said?.text ?? '') as unknown;
    } catch {
      throw new NoAnswer('unfit', `Claude's answer isn't JSON (${message.id})`);
    }
  };
};
