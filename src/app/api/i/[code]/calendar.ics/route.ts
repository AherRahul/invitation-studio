import { icsFor } from '@/features/events/calendar';
import { eventByCode } from '@/server/events';
import { handle, HttpError } from '@/server/guard';

type Props = { params: Promise<{ code: string }> };
export const GET = (_: Request, { params }: Props) => handle(async () => {
  const e = await eventByCode((await params).code);
  if (!e) throw new HttpError(404, 'This invitation does not exist any more.');
  return new Response(icsFor(e.code, e.info), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="invitation.ics"', 'Cache-Control': 'no-store' } });
});
