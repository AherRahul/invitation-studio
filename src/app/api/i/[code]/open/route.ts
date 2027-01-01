import { run } from '@/server/db';
import { handle, ok, sameSite } from '@/server/guard';

type Props = { params: Promise<{ code: string }> };
/** Notes that a guest opened their own link. Sent by the page, so chat apps fetching a preview do not count. */
export const POST = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const g = new URL(req.url).searchParams.get('g') ?? '';
  if (g) await run('UPDATE guests SET opened_at = ? WHERE token = ? AND opened_at IS NULL AND event_id = (SELECT id FROM events WHERE code = ?)', [Date.now(), g, (await params).code]);
  return ok();
});
