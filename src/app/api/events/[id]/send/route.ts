import { guestLink } from '@/features/events/types';
import { whenText } from '@/features/events/when';
import { needUser } from '@/server/accounts';
import { run } from '@/server/db';
import { guestsOf, hostEvent } from '@/server/events';
import { body, handle, HttpError, limit, ok, sameSite } from '@/server/guard';
import { countMail, letter, mailReady, mailsLeft, PER_DAY, send, site } from '@/server/mail';
import { guestIds } from '@/server/rules';
import { z } from 'zod';

type Props = { params: Promise<{ id: string }> };
const input = guestIds.extend({ by: z.enum(['email', 'hand']) });

/**
 * Sends invitations by email, or notes that the host sent them another way. Someone who already had
 * one gets a reminder instead, and nobody who has answered is written to again.
 */
export const POST = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const u = await needUser(), e = await hostEvent(u, (await params).id), { ids, by } = await body(req, input);
  const people = (await guestsOf(e.id)).filter((g) => ids.includes(g.id)), mark = (id: string, again: boolean) => run(`UPDATE guests SET ${again ? 'reminded_at' : 'sent_at'} = ? WHERE id = ?`, [Date.now(), id]);
  if (by === 'hand') { for (const g of people) await mark(g.id, !!g.sent_at); return ok({ sent: people.length, guests: await guestsOf(e.id) }); }

  if (!mailReady()) throw new HttpError(503, 'Email is not set up on this server. Send the links another way.');
  limit(`send:${u.id}`, 40);
  const to = people.filter((g) => g.email && g.status === 'waiting'), left = await mailsLeft(u.id);
  if (!to.length) throw new HttpError(400, 'Nobody here has an email address and is still to answer.');
  if (to.length > left) throw new HttpError(400, left ? `You can email ${left} more ${left === 1 ? 'person' : 'people'} today (${PER_DAY} a day). Pick fewer, or share the link yourself.` : `You have reached today's ${PER_DAY} emails. Try again tomorrow, or share the link yourself.`);
  const i = e.info, from = i.hosts || u.name, failed: string[] = [];
  for (const g of to) {
    const again = !!g.sent_at, heading = again ? `Can you make it to ${i.title}?` : `You are invited to ${i.title}`;
    const l = letter({ heading, lines: [`Hello ${g.name},`, again ? `${from} is still hoping to hear from you.` : `${from} would love to see you there.`, whenText(i.start, i.end, i.tz), [i.place, i.address].filter(Boolean).join('\n')], button: { name: again ? 'Answer now' : 'Open your invitation', to: guestLink(site(), e.code, g.token) }, picture: e.picture ? `${site()}/api/files/${e.picture}` : undefined, foot: `Sent by ${u.name} with Invitation Studio. This link is yours alone, so please do not pass it on.` });
    try { await send({ to: g.email, subject: heading, replyTo: u.email, ...l }); await countMail(u.id); await mark(g.id, again); }
    catch (err) { console.error('[mail]', err); failed.push(g.name); }
  }
  if (failed.length === to.length) throw new HttpError(502, 'The mail server refused these emails. Nothing was sent.');
  return ok({ sent: to.length - failed.length, failed, guests: await guestsOf(e.id) });
});
