import { needUser } from '@/server/accounts';
import { run } from '@/server/db';
import { deleteEvent, hostEvent } from '@/server/events';
import { body, handle, ok, sameSite } from '@/server/guard';
import { editEvent } from '@/server/rules';

type Props = { params: Promise<{ id: string }> };
export const PATCH = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const u = await needUser(), e = await hostEvent(u, (await params).id), next = await body(req, editEvent);
  await run('UPDATE events SET info = ?, card = ?, picture = ?, closed = ?, updated_at = ? WHERE id = ?',
    [JSON.stringify(next.info ?? e.info), JSON.stringify(next.card ?? e.card), next.picture === undefined ? e.picture : next.picture, (next.closed ?? e.closed) ? 1 : 0, Date.now(), e.id]);
  return ok();
});
export const DELETE = (req: Request, { params }: Props) => handle(async () => { sameSite(req); await deleteEvent(await needUser(), (await params).id); return ok(); });
