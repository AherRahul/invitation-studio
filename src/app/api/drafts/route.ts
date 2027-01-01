import { z } from 'zod';
import { drawRequest, DRAFT_SYSTEM } from '@/features/drafts/prompt';
import { aiRecipe, idea } from '@/features/drafts/schema';
import type { Draft } from '@/features/drafts/types';
import { uid } from '@/features/studio/engine/types';
import { ask } from '@/server/claude';
import { changeDesk, check, needDesk, readDesk, recipeFrom } from '@/server/drafts';
import { body, guard, handle, ok } from '@/server/guard';

export const maxDuration = 300;

export const GET = () => handle(async () => { needDesk(); return ok(await readDesk()); });

/** Draws one idea. It is saved even if the page has gone away meanwhile, because it has been paid for. */
export const POST = (req: Request) => handle(async () => {
  needDesk(); guard(req, 'drafts', 150);
  const { idea: plan } = await body(req, z.object({ idea }));
  const { data, cost } = await ask({ schema: aiRecipe, system: DRAFT_SYSTEM, content: drawRequest(plan) });
  return ok(await changeDesk((desk) => {
    const recipe = recipeFrom(data, desk), draft: Draft = { id: uid() + uid(), at: Date.now(), status: 'new', idea: plan, recipe, version: 1, looked: false, notes: [], faults: check(recipe), cost };
    desk.drafts.unshift(draft); desk.spent += cost;
    return draft;
  }));
});
