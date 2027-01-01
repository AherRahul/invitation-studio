import { needUser } from '@/server/accounts';
import { guestsOf, hostEvent } from '@/server/events';
import { handle } from '@/server/guard';

type Props = { params: Promise<{ id: string }> };
/** Spreadsheets run cells that start like a formula, and guests type these cells, so such text is defused. */
const cell = (v: string | number) => { const s = String(v), t = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const date = (n: number | null) => (n ? new Date(n).toISOString().slice(0, 10) : '');

export const GET = (_: Request, { params }: Props) => handle(async () => {
  const e = await hostEvent(await needUser(), (await params).id), rows = await guestsOf(e.id);
  const lines = [['Name', 'Answer', 'Adults', 'Kids', 'Message', 'Email', 'Phone', 'Invited', 'Answered'], ...rows.map((g) => [g.name, g.status === 'waiting' ? 'no answer yet' : g.status, g.adults, g.kids, g.message, g.email, g.phone, date(g.sent_at), date(g.replied_at)])];
  // The mark at the front tells Excel this is UTF-8.
  return new Response('\ufeff' + lines.map((l) => l.map(cell).join(',')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="guest-list.csv"', 'Cache-Control': 'no-store' } });
});
