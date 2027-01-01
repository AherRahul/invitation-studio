import { z } from 'zod';
import { askClaude } from '@/server/claude';
import { guard, handle, HttpError } from '@/server/guard';
import { reviseRequest } from '@/features/studio/design/prompt';
import { aiRevision } from '@/features/studio/design/schema';

export const maxDuration = 300;
const input = z.object({ instruction: z.string().trim().min(2).max(1000), lang: z.enum(['en', 'hi', 'mr']), isCard: z.boolean(), design: z.unknown() });

export const POST = (req: Request) => handle(async () => {
  guard(req, 'revise', 30);
  const body = input.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new HttpError(400, 'Say what you would like to change.');
  const payload = JSON.stringify(body.data.design);
  if (payload.length > 120_000) throw new HttpError(413, 'This design is too large to change in one go. Try one scene at a time.');
  return Response.json(await askClaude(aiRevision, reviseRequest(body.data.instruction, body.data.lang, body.data.isCard, payload), req.signal));
});
