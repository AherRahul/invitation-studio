import { needUser } from '@/server/accounts';
import { one, run } from '@/server/db';
import { tidyFiles } from '@/server/events';
import { body, handle, HttpError, ok, sameSite } from '@/server/guard';
import { design } from '@/server/rules';

type Props = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: Props) => handle(async () => {
  const u = await needUser(), r = await one<{ doc: string }>('SELECT doc FROM designs WHERE id = ? AND user_id = ?', [(await params).id, u.id]);
  // Not an error: a card made a moment ago has not been copied yet.
  return ok({ design: r ? JSON.parse(r.doc) : null });
});
export const PUT = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const u = await needUser(), { id } = await params, d = await body(req, design);
  if (d.id !== id) throw new HttpError(400, 'The card and its address do not match.');
  const n = await one<{ n: number }>('SELECT COUNT(*) AS n FROM designs WHERE user_id = ? AND id <> ?', [u.id, id]);
  if (Number(n?.n) >= 200) throw new HttpError(400, 'You have 200 cards. Delete an old one first.');
  // The newer copy wins, so an old tab cannot undo work done on another device.
  await run(`INSERT INTO designs (id, user_id, name, doc, updated_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (id) DO UPDATE SET name = excluded.name, doc = excluded.doc, updated_at = excluded.updated_at WHERE designs.user_id = excluded.user_id AND designs.updated_at <= excluded.updated_at`, [id, u.id, d.name, JSON.stringify(d), d.updatedAt]);
  return ok();
});
export const DELETE = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const u = await needUser();
  await run('DELETE FROM designs WHERE id = ? AND user_id = ?', [(await params).id, u.id]);
  await tidyFiles(u.id);
  return ok();
});
