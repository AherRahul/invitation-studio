import { askClaude } from '@/server/claude';
import { guard, handle, HttpError } from '@/server/guard';
import { designRequest } from '@/features/studio/design/prompt';
import { aiDesign, briefInput } from '@/features/studio/design/schema';

export const maxDuration = 300;

export const POST = (req: Request) => handle(async () => {
  guard(req, 'design', 30);
  const input = briefInput.safeParse(await req.json().catch(() => null));
  if (!input.success) throw new HttpError(400, 'Write a sentence about the occasion first.');
  const { brief, lang, given, variant, round } = input.data;
  return Response.json(await askClaude(aiDesign, designRequest(brief, lang, given ?? {}, variant, round), req.signal));
});
