import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';
import { SYSTEM } from '@/features/studio/design/prompt';
import { HttpError } from './guard';

export const claudeReady = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

/** Dollars per million tokens for claude-opus-5-6. Only used to show about how much something cost. */
const PRICE = { in: 4, out: 20, read: 0.2, write: 5 };
const costOf = (u: Anthropic.Beta.BetaUsage) => (u.input_tokens * PRICE.in + u.output_tokens * PRICE.out + (u.cache_read_input_tokens ?? 0) * PRICE.read + (u.cache_creation_input_tokens ?? 0) * PRICE.write) / 1e6;

interface Ask<T extends z.ZodType> { schema: T; system?: string; content: string | Anthropic.Beta.BetaContentBlockParam[]; signal?: AbortSignal }

/** One structured request. Streamed because a full design is long enough to outlast plain timeouts. */
export async function ask<T extends z.ZodType>({ schema, system = SYSTEM, content, signal }: Ask<T>): Promise<{ data: z.infer<T>; cost: number }> {
  if (!claudeReady()) throw new HttpError(503, 'Claude is not set up on this server.');
  const client = new Anthropic();
  // Only the shape is passed on, not the SDK's parser: that one fails on a half-written answer before
  // the stop reason can be read, which would hide a refusal behind a "please try again".
  const { type, schema: shape } = betaZodOutputFormat(schema);
  try {
    const message = await client.beta.messages.stream({
      model: process.env.CLAUDE_MODEL || 'claude-opus-5-6',
      max_tokens: 48000,
      // If a safety check declines by mistake, the API retries on another model inside this call.
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'medium', format: { type, schema: shape } },
      messages: [{ role: 'user', content }],
    }, { signal }).finalMessage();

    const u = message.usage, cost = costOf(u);
    console.info('[claude]', message.model, message.stop_reason, JSON.stringify({ in: u.input_tokens, stored: u.cache_creation_input_tokens, cached: u.cache_read_input_tokens, out: u.output_tokens, dollars: Number(cost.toFixed(3)) }));
    if (message.stop_reason === 'refusal') throw new HttpError(422, 'Claude could not help with this request. Try wording it differently.');
    if (message.stop_reason !== 'end_turn') throw new HttpError(502, 'The design did not finish. Please try again.');
    const block = message.content.filter((b) => b.type === 'text').at(-1);
    const parsed = schema.safeParse(JSON.parse(block?.text ?? 'null'));
    if (!parsed.success) throw new HttpError(502, 'The design came back incomplete. Please try again.');
    return { data: parsed.data, cost };
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new HttpError(503, 'The Claude API key on this server was rejected.');
    if (e instanceof Anthropic.RateLimitError) throw new HttpError(429, 'Claude is busy right now. Please try again in a minute.');
    // An empty account comes back as a plain 400, so it has to be read from the words.
    if (e instanceof Anthropic.BadRequestError && /credit balance/i.test(e.message)) { console.error('[claude] The Anthropic account is out of credit.'); throw new HttpError(503, 'The AI helper is out of credit right now. You can still change everything by hand.'); }
    if (e instanceof Anthropic.BadRequestError) { console.error('[claude]', e.message); throw new HttpError(502, 'Claude did not accept this request. The server log has the reason.'); }
    if (e instanceof Anthropic.APIConnectionError) throw new HttpError(502, 'Could not reach Claude. Check the connection and try again.');
    if (e instanceof Anthropic.APIError) throw new HttpError(502, 'Claude had a problem. Please try again.');
    // The SDK raises a plain error when the JSON was cut short.
    console.error('[claude]', e);
    throw new HttpError(502, 'The design came back incomplete. Please try again.');
  }
}
export const askClaude = async <T extends z.ZodType>(schema: T, content: string, signal: AbortSignal): Promise<z.infer<T>> => (await ask({ schema, content, signal })).data;
