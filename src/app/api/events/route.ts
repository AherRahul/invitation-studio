import type { EventInfo } from '@/features/events/types';
import { needUser } from '@/server/accounts';
import { createEvent } from '@/server/events';
import { body, handle, ok, sameSite } from '@/server/guard';
import { newEvent } from '@/server/rules';

export const POST = (req: Request) => handle(async () => {
  sameSite(req);
  const u = await needUser(), e = await body(req, newEvent);
  return ok(await createEvent(u, e.design, e.card, e.picture, e.info satisfies EventInfo));
});
