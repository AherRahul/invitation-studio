import { checkPass, currentUser, endSession, needUser } from '@/server/accounts';
import { one, together } from '@/server/db';
import { body, handle, HttpError, limit, ok, sameSite } from '@/server/guard';
import { passInput } from '@/server/rules';

export const GET = () => handle(async () => ok({ me: await currentUser() }));

/** Closes the account and removes everything kept for it, guest lists included. */
export const DELETE = (req: Request) => handle(async () => {
  sameSite(req);
  const user = await needUser(), { password } = await body(req, passInput);
  limit(`close:${user.id}`, 10);
  const row = await one<{ pass: string }>('SELECT pass FROM users WHERE id = ?', [user.id]);
  if (!row || !(await checkPass(password, row.pass))) throw new HttpError(403, 'That is not your password.');
  await together([
    { sql: 'DELETE FROM guests WHERE event_id IN (SELECT id FROM events WHERE user_id = ?)', args: [user.id] },
    ...['events', 'designs', 'files', 'saved', 'mails', 'sessions', 'resets'].map((t) => ({ sql: `DELETE FROM ${t} WHERE user_id = ?`, args: [user.id] })),
    { sql: 'DELETE FROM users WHERE id = ?', args: [user.id] },
  ]);
  await endSession();
  return ok();
});
