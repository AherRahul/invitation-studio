import { needUser } from '@/server/accounts';
import { all, together } from '@/server/db';
import { body, handle, ok, sameSite } from '@/server/guard';
import { savedInput } from '@/server/rules';

/** Designs someone has marked with a heart, newest first. */
export const GET = () => handle(async () => { const u = await needUser(); return ok({ slugs: (await all<{ slug: string }>('SELECT slug FROM saved WHERE user_id = ? ORDER BY at DESC', [u.id])).map((r) => r.slug) }); });
export const PUT = (req: Request) => handle(async () => {
  sameSite(req);
  const u = await needUser(), { slugs } = await body(req, savedInput), now = Date.now();
  await together([{ sql: 'DELETE FROM saved WHERE user_id = ?', args: [u.id] }, ...[...new Set(slugs)].map((s, i) => ({ sql: 'INSERT INTO saved (user_id, slug, at) VALUES (?, ?, ?)', args: [u.id, s, now - i] }))]);
  return ok();
});
