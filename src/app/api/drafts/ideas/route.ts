import { z } from 'zod';
import { DESIGNS } from '@/features/catalog';
import { shelfOf } from '@/features/catalog/occasions';
import { DRAFT_SYSTEM, ideasRequest } from '@/features/drafts/prompt';
import { aiIdeas } from '@/features/drafts/schema';
import { ask } from '@/server/claude';
import { changeDesk, needDesk, readDesk } from '@/server/drafts';
import { body, guard, handle, HttpError, ok } from '@/server/guard';

export const maxDuration = 300;
const input = z.object({ shelf: z.string().max(40), count: z.number().int().min(1).max(12), note: z.string().trim().max(600) });

/** Plans a batch in one go, knowing everything already in the catalogue and on the desk, so cards do not repeat. */
export const POST = (req: Request) => handle(async () => {
  needDesk(); guard(req, 'draft-ideas', 30);
  const { shelf, count, note } = await body(req, input), s = shelfOf(shelf), { drafts } = await readDesk();
  if (!s) throw new HttpError(400, 'Choose an occasion first.');
  const have = [...DESIGNS.map((d) => `${d.name}: ${d.about}`), ...drafts.filter((d) => d.status !== 'shelved').map((d) => `${d.recipe.name}: ${d.recipe.about}`)];
  const names = [...new Set([...DESIGNS.map((d) => d.facts.names), ...drafts.map((d) => d.recipe.facts.names)].filter(Boolean))];
  const { data, cost } = await ask({ schema: aiIdeas, system: DRAFT_SYSTEM, content: ideasRequest(count, s.ids.join(', '), note, have, names) });
  await changeDesk((desk) => { desk.spent += cost; });
  const cut = (t: string) => t.slice(0, 600);
  return ok({ ideas: data.ideas.slice(0, count).map((i) => ({ ...i, name: i.name.slice(0, 60), idea: cut(i.idea), layout: cut(i.layout), art: cut(i.art), people: i.people.slice(0, 80), place: i.place.slice(0, 120) })), cost });
});
