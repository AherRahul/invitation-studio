import { z } from 'zod';
import { film } from '@/server/gemini';
import { guard, handle, HttpError } from '@/server/guard';

export const maxDuration = 300;
const input = z.object({ prompt: z.string().trim().min(3).max(1000), seconds: z.number().int().min(3).max(8) });

export const POST = (req: Request) => handle(async () => {
  guard(req, 'clip', 5); // the costliest call in the app, so the tightest limit
  const body = input.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new HttpError(400, 'Describe the moving background first.');
  const bytes = await film(body.data.prompt, body.data.seconds, req.signal);
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'video/mp4' } });
});
