import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? '' });

const DEFAULT_MODEL = process.env.MODEL ?? 'claude-haiku-4-5';
const MAX_TOKENS = Number(process.env.MAX_TOKENS ?? 512);
const TIMEOUT_MS = 15_000;

export interface CallOptions {
  system: string;
  input: string;
  model?: string;
  maxTokens?: number;
}

/** One real model call (Anthropic). Capped tokens + timeout. */
export async function callModel({ system, input, model, maxTokens }: CallOptions): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const res = await client.messages.create(
    {
      model: model ?? DEFAULT_MODEL,
      max_tokens: maxTokens ?? MAX_TOKENS,
      system,
      messages: [{ role: 'user', content: input }],
    },
    { timeout: TIMEOUT_MS },
  );
  return res.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim();
}
