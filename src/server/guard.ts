import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import type { z } from 'zod';

/** What every route passes through first: where the call came from, how often, and how errors are answered. */
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

/** Browsers say where a call was made from. Anything started by another site is refused. */
export function sameSite(req: Request) {
  const from = req.headers.get('origin'), here = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  let foreign = req.headers.get('sec-fetch-site') === 'cross-site';
  if (from) try { foreign ||= new URL(from).host !== here; } catch { foreign = true; }
  if (foreign) throw new HttpError(403, 'This request came from another site.');
}

/** The counters live in this process only: right for one server, not for many (see docs/PLAN.md, Risks). */
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
export const ip = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
/** At most `max` calls in ten minutes for one key. */
export function limit(key: string, max: number) {
  const now = Date.now(), recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= max) throw new HttpError(429, 'That is a lot of requests. Please wait a few minutes.');
  hits.set(key, [...recent, now]);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.at(-1)! > WINDOW) hits.delete(k);
}

/** AI routes cost money, so they also ask for the access code when one is set. */
export function guard(req: Request, bucket: string, max: number) {
  sameSite(req);
  const code = process.env.STUDIO_ACCESS_CODE;
  if (code) {
    let sent = '';
    try { sent = decodeURIComponent(req.headers.get('x-studio-code') ?? ''); } catch { /* not valid encoding, so not the code either */ }
    const a = Buffer.from(code), b = Buffer.from(sent);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, 'Enter the access code to use AI features.');
  }
  limit(`${bucket}:${ip(req)}`, max);
}

/** Reads a JSON body and checks its shape. The first problem is told in plain words. */
export async function body<T extends z.ZodType>(req: Request, shape: T, max = 400_000): Promise<z.output<T>> {
  const text = await req.text();
  if (text.length > max) throw new HttpError(413, 'That is too much to save at once.');
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* answered below */ }
  const r = shape.safeParse(json);
  if (!r.success) throw new HttpError(400, r.error.issues[0]?.message ?? 'Something in the form is not right.');
  return r.data;
}

export async function handle(run: () => Promise<Response>): Promise<Response> {
  try { return await run(); } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
    console.error('[studio]', e);
    return Response.json({ error: 'Something went wrong on our side. Please try again.' }, { status: 500 });
  }
}
export const ok = (data: object = { ok: true }) => Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
