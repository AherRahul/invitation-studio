import { createServer, type Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sample } from './ai-sample';

/** The AI routes against a local stand-in, so the request shape is checked and nothing is billed. */
let server: Server, seen: { body: Record<string, any>; headers: Record<string, unknown> } | null, reply: { text: string; stop: string; status?: number };
const say = (event: string, data: object) => `event: ${event}\ndata: ${JSON.stringify({ type: event, ...data })}\n\n`;

beforeEach(async () => {
  seen = null;
  server = createServer((req, res) => {
    let raw = '';
    req.on('data', (d) => (raw += d)).on('end', () => {
      seen = { body: JSON.parse(raw), headers: req.headers };
      if (reply.status) { res.writeHead(reply.status, { 'content-type': 'application/json' }); res.end(JSON.stringify({ type: 'error', error: { type: 'x', message: 'no' } })); return; }
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.end(say('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 0 } } })
        + say('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }) + say('content_block_delta', { index: 0, delta: { type: 'text_delta', text: reply.text } }) + say('content_block_stop', { index: 0 })
        + say('message_delta', { delta: { stop_reason: reply.stop, stop_sequence: null }, usage: { output_tokens: 20 } }) + say('message_stop', {}));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  vi.stubEnv('ANTHROPIC_API_KEY', 'test'); vi.stubEnv('ANTHROPIC_BASE_URL', `http://127.0.0.1:${(server.address() as { port: number }).port}`);
  vi.spyOn(console, 'info').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { server.close(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules(); });

const post = (body: unknown, headers: Record<string, string> = {}) => new Request('http://studio/api', { method: 'POST', body: JSON.stringify(body), headers });
const brief = { brief: 'Wedding of Priya and Arjun', lang: 'en', given: { venue: 'Royal Gardens' }, variant: 0, round: 0 };
const design = async (req: Request) => (await import('@/app/api/design/route')).POST(req);

describe('design route', () => {
  it('sends a schema-bound request and returns the design', async () => {
    reply = { text: JSON.stringify(sample), stop: 'end_turn' };
    const res = await design(post(brief));
    expect(res.status).toBe(200);
    expect((await res.json()).name).toBe('Banyan courtyard');
    const { body, headers } = seen!;
    expect(body).toMatchObject({ model: 'claude-opus-5-6', stream: true, fallbacks: 'default', output_config: { effort: 'medium', format: { type: 'json_schema' } } });
    expect(headers['anthropic-beta']).toContain('server-side-fallback-2026-07-01');
    // Settings this model rejects outright.
    for (const k of ['temperature', 'top_p', 'thinking', 'tool_choice']) expect(body).not.toHaveProperty(k);
    expect(body.messages[0].content).toContain('Royal Gardens');
    const schema = JSON.stringify(body.output_config.format.schema);
    expect(schema).toContain('"additionalProperties":false');
    expect(schema).not.toContain('"nullable"');
  });
  it.each([['refusal', 422], ['max_tokens', 502], ['schema_enforcement_failed', 502]])('turns %s into a plain message', async (stop, status) => {
    reply = { text: '{"name":', stop };
    const res = await design(post(brief));
    expect(res.status).toBe(status);
    expect((await res.json()).error).toMatch(/try|wording/i);
  });
  it('explains a rejected key without leaking anything', async () => {
    reply = { text: '', stop: '', status: 401 };
    const res = await design(post(brief));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toContain('key on this server was rejected');
  });
  it('refuses bad input, other sites and wrong access codes before spending anything', async () => {
    expect((await design(post({ brief: '' }))).status).toBe(400);
    expect((await design(post(brief, { 'sec-fetch-site': 'cross-site' }))).status).toBe(403);
    vi.stubEnv('STUDIO_ACCESS_CODE', 'गुपित');
    expect((await design(post(brief))).status).toBe(401);
    expect((await design(post(brief, { 'x-studio-code': '%' }))).status).toBe(401);
    expect(seen).toBeNull();
    reply = { text: JSON.stringify(sample), stop: 'end_turn' };
    expect((await design(post(brief, { 'x-studio-code': encodeURIComponent('गुपित') }))).status).toBe(200);
  });
  it('stops after too many requests', async () => {
    reply = { text: JSON.stringify(sample), stop: 'end_turn' };
    const { guard } = await import('@/server/guard');
    for (let i = 0; i < 5; i++) guard(post({}), 'clip', 5);
    expect(() => guard(post({}), 'clip', 5)).toThrow(/wait a few minutes/);
  });
});

describe('artwork routes', () => {
  const steps = (content: object[]) => Response.json({ steps: [{ type: 'model_output', content }] });
  it('asks for text-free art in the right shape', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'g');
    const fake = vi.fn(async (_url: string, _init?: RequestInit) => steps([{ type: 'image', data: Buffer.from('png').toString('base64'), mime_type: 'image/png' }]));
    vi.stubGlobal('fetch', fake);
    const res = await (await import('@/app/api/art/route')).POST(post({ prompt: 'marigold field', aspect: '9:16' }));
    expect(res.headers.get('content-type')).toBe('image/png');
    expect(await res.text()).toBe('png');
    const sent = JSON.parse(fake.mock.calls[0][1]!.body as string);
    expect(sent).toMatchObject({ model: 'gemini-nano-banana-3', response_format: { type: 'image', aspect_ratio: '9:16' } });
    expect(sent.input).toContain('no text');
  });
  it('waits for a clip to be ready before downloading it', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'g'); vi.useFakeTimers({ toFake: ['setTimeout'] });
    const states = ['PROCESSING', 'ACTIVE'];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.endsWith('/interactions') ? steps([{ type: 'video', uri: 'https://x/v1beta/files/abc-1' }]) : url.includes(':download') ? new Response('mp4') : Response.json({ state: states.shift() })));
    const pending = (await import('@/app/api/clip/route')).POST(post({ prompt: 'floating lamps', seconds: 6 }));
    await vi.advanceTimersByTimeAsync(3500);
    expect(await (await pending).text()).toBe('mp4');
    expect(states).toEqual([]);
    vi.useRealTimers();
  });
});
