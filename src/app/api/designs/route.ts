import { needUser } from '@/server/accounts';
import { all } from '@/server/db';
import { handle, ok } from '@/server/guard';

export const GET = () => handle(async () => {
  const u = await needUser();
  return ok({ designs: (await all<{ doc: string }>('SELECT doc FROM designs WHERE user_id = ? ORDER BY updated_at DESC LIMIT 200', [u.id])).map((r) => JSON.parse(r.doc)) });
});
