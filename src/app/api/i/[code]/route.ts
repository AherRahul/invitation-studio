import { after } from 'next/server';
import { one } from '@/server/db';
import { eventByCode, guestByToken, saveReply } from '@/server/events';
import { body, handle, HttpError, ip, limit, ok, sameSite } from '@/server/guard';
import { letter, mailReady, send, site } from '@/server/mail';
import { reply } from '@/server/rules';

type Props = { params: Promise<{ code: string }> };
/** What this guest answered before. Only their own token opens it. */
export const GET = (req: Request, { params }: Props) => handle(async () => {
  limit(`look:${ip(req)}`, 200);
  const e = await eventByCode((await params).code), g = e && (await guestByToken(e.id, new URL(req.url).searchParams.get('g') ?? ''));
  return ok({ mine: g ? { g: g.token, name: g.name, status: g.status, adults: g.adults, kids: g.kids, message: g.message } : null });
});
/** A guest's answer. No account needed; the token that comes back lets them change it later. */
export const POST = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  limit(`reply:${ip(req)}`, 60);
  const e = await eventByCode((await params).code);
  if (!e) throw new HttpError(404, 'This invitation does not exist any more.');
  const g = await saveReply(e, await body(req, reply));
  if (e.info.notify && mailReady()) after(async () => {
    const host = await one<{ email: string }>('SELECT email FROM users WHERE id = ?', [e.user_id]);
    const said = g.status === 'yes' ? `is coming (${g.adults + g.kids})` : g.status === 'maybe' ? 'might come' : 'cannot come';
    if (host) await send({ to: host.email, subject: `${g.name} ${said}`, ...letter({ heading: `${g.name} ${said}`, lines: [e.info.title, g.message && `"${g.message}"`].filter(Boolean) as string[], button: { name: 'See the guest list', to: `${site()}/host/${e.id}` }, foot: 'You can turn these emails off in the event settings.' }) }).catch((x) => console.error('[mail]', x));
  });
  return ok({ g: g.token, name: g.name, status: g.status, adults: g.adults, kids: g.kids, message: g.message });
});
