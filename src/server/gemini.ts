import 'server-only';
import { HttpError } from './guard';

/** Gemini Interactions API over REST: its Node SDK needs Node 22, this app supports Node 20. */
const URL_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const geminiReady = () => Boolean(process.env.GEMINI_API_KEY);

interface Part { type: string; data?: string; mime_type?: string; uri?: string }

async function interact(body: object, kind: 'image' | 'video', signal: AbortSignal): Promise<Part> {
  if (!geminiReady()) throw new HttpError(503, 'AI artwork is not set up on this server.');
  const res = await fetch(`${URL_BASE}/interactions`, {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! }, body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error('[gemini]', res.status, (await res.text()).slice(0, 500));
    throw new HttpError(res.status === 429 ? 429 : 502, res.status === 429 ? 'The artwork service is busy. Try again in a minute.' : 'The artwork service refused this request. The server log has the reason.');
  }
  const json = (await res.json()) as { steps?: { type: string; content?: Part[] }[] };
  const part = json.steps?.filter((s) => s.type === 'model_output').flatMap((s) => s.content ?? []).findLast((c) => c.type === kind);
  if (!part) throw new HttpError(422, 'No artwork came back. Try describing it differently.');
  return part;
}

// Lettering is always the studio's own text layers, so the models are told to leave it out.
const RULES = 'Absolutely no text, letters, numbers, watermarks or logos. No people or faces. Keep the centre calm and uncluttered so words can be placed over it.';

export async function paint(prompt: string, aspect: string, signal: AbortSignal) {
  const part = await interact({
    model: process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3',
    input: `Background artwork for an invitation. ${prompt}\n${RULES}`,
    response_format: { type: 'image', aspect_ratio: aspect, image_size: '2K' },
  }, 'image', signal);
  if (!part.data) throw new HttpError(502, 'The artwork came back empty. Please try again.');
  return { bytes: Buffer.from(part.data, 'base64'), type: part.mime_type ?? 'image/png' };
}

export async function film(prompt: string, seconds: number, signal: AbortSignal) {
  const part = await interact({
    model: process.env.GEMINI_VIDEO_MODEL || 'gemini-omni-1.2-flash',
    input: `Slow, seamless moving background for an invitation video. ${prompt}\nLocked camera, gentle motion. ${RULES}`,
    response_format: { type: 'video', aspect_ratio: '9:16', resolution: '720p', duration: `${seconds}s`, delivery: 'uri' },
  }, 'video', signal);
  if (part.data) return Buffer.from(part.data, 'base64');
  const id = /files\/([\w-]+)/.exec(part.uri ?? '')?.[1];
  if (!id) throw new HttpError(502, 'The clip came back empty. Please try again.');
  const headers = { 'x-goog-api-key': process.env.GEMINI_API_KEY! };
  // The file is usable only once Google marks it ACTIVE. The caller's signal ends the wait.
  for (;;) {
    const info = (await (await fetch(`${URL_BASE}/files/${id}`, { headers, signal })).json()) as { state?: string };
    if (info.state === 'ACTIVE') break;
    if (info.state !== 'PROCESSING') throw new HttpError(502, 'The clip could not be finished. Please try again.');
    await new Promise((r) => setTimeout(r, 3000));
  }
  const file = await fetch(`${URL_BASE}/files/${id}:download?alt=media`, { headers, signal });
  if (!file.ok) throw new HttpError(502, 'The clip could not be downloaded. Please try again.');
  return Buffer.from(await file.arrayBuffer());
}
