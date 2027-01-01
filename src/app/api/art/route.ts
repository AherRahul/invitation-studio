import { z } from 'zod';
import { ASPECTS } from '@/features/studio/design/client';
import { paint } from '@/server/gemini';
import { guard, handle, HttpError } from '@/server/guard';

export const maxDuration = 120;
const input = z.object({ prompt: z.string().trim().min(3).max(1000), aspect: z.enum(ASPECTS) });

export const POST = (req: Request) => handle(async () => {
  guard(req, 'art', 20);
  const body = input.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new HttpError(400, 'Describe the artwork first.');
  const { bytes, type } = await paint(body.data.prompt, body.data.aspect, req.signal);
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': type } });
});
