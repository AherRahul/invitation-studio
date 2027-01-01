import { z } from 'zod';
import { DRAFT_SYSTEM, lookRequest } from '@/features/drafts/prompt';
import { aiLook, type AiRecipe } from '@/features/drafts/schema';
import { ask } from '@/server/claude';
import { changeDesk, check, draftIn, needDesk, pile, readDesk, recipeFrom } from '@/server/drafts';
import { body, guard, handle, ok } from '@/server/guard';

export const maxDuration = 300;
type Props = { params: Promise<{ id: string }> };
const look = z.object({ picture: z.string().regex(/^[A-Za-z0-9+/=]+$/).min(100), note: z.string().trim().max(600) });

/** Shows Claude its own card. Without a note it repairs what it sees; with one it makes that change. */
export const POST = (req: Request, { params }: Props) => handle(async () => {
  needDesk(); guard(req, 'draft-looks', 150);
  const { id } = await params, { picture, note } = await body(req, look, 4_000_000), before = draftIn(await readDesk(), id);
  const { slug, ...recipe } = before.recipe;
  const { data, cost } = await ask({ schema: aiLook, system: DRAFT_SYSTEM, content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: picture } }, { type: 'text', text: lookRequest(recipe as AiRecipe, before.faults, note) }] });
  return ok(await changeDesk((desk) => {
    const d = draftIn(desk, id);
    d.looked = true; d.cost += cost; desk.spent += cost; d.notes = [...(note ? [`You asked: ${note}`] : []), ...data.notes.slice(0, 4)];
    if (data.changed && d.version === before.version) {
      const next = recipeFrom(data.changed, desk, slug), faults = check(next);
      // A repair that breaks a rule the first version kept is not a repair.
      if (faults.length <= d.faults.length || note) { d.recipe = next; d.faults = faults; d.version++; }
    }
    if (data.verdict === 'drop' && !note && d.status === 'new') d.status = 'dropped';
    return d;
  }));
});

export const PATCH = (req: Request, { params }: Props) => handle(async () => {
  needDesk(); guard(req, 'draft-picks', 600);
  const { id } = await params, { status } = await body(req, z.object({ status: z.enum(['new', 'kept', 'dropped']) }));
  return ok(await pile(id, status));
});
