import { needUser } from '@/server/accounts';
import { run } from '@/server/db';
import { addGuests, guestsOf, hostEvent } from '@/server/events';
import { body, handle, HttpError, ok, sameSite } from '@/server/guard';
import { editGuest, guestIds, newGuests } from '@/server/rules';

type Props = { params: Promise<{ id: string }> };
/** The host's own view of the list. Every change answers with the fresh list. */
export const GET = (_: Request, { params }: Props) => handle(async () => { const e = await hostEvent(await needUser(), (await params).id); return ok({ guests: await guestsOf(e.id) }); });
export const POST = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const e = await hostEvent(await needUser(), (await params).id), r = await addGuests(e.id, (await body(req, newGuests)).guests);
  return ok({ ...r, guests: await guestsOf(e.id) });
});
export const PATCH = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const e = await hostEvent(await needUser(), (await params).id), g = await body(req, editGuest);
  const n = await run('UPDATE guests SET name = ?, email = ?, phone = ?, adults = ?, kids = ?, replied_at = CASE WHEN ? = \'waiting\' THEN NULL WHEN status <> ? THEN ? ELSE replied_at END, status = ? WHERE id = ? AND event_id = ?',
    [g.name, g.email, g.phone, g.status === 'yes' || g.status === 'maybe' ? Math.max(g.adults, g.kids ? 0 : 1) : 0, g.status === 'yes' || g.status === 'maybe' ? g.kids : 0, g.status, g.status, Date.now(), g.status, g.id, e.id]);
  if (!n) throw new HttpError(404, 'This guest is not on the list any more.');
  return ok({ guests: await guestsOf(e.id) });
});
export const DELETE = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const e = await hostEvent(await needUser(), (await params).id), { ids } = await body(req, guestIds);
  await run(`DELETE FROM guests WHERE event_id = ? AND id IN (${ids.map(() => '?').join(',')})`, [e.id, ...ids]);
  return ok({ guests: await guestsOf(e.id) });
});
