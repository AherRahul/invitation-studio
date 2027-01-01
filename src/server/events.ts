import 'server-only';
import type { Card, EventInfo, Guest, HostEvent } from '@/features/events/types';
import { past } from '@/features/events/when';
import { newId, type User } from './accounts';
import { all, one, run, together } from './db';
import { HttpError } from './guard';
import type { Reply } from './rules';

interface Row { id: string; code: string; user_id: string; design_id: string | null; card: string; picture: string | null; info: string; closed: number; created_at: number }
export interface FullEvent extends HostEvent { user_id: string; card: Card }
const read = (r: Row): FullEvent => ({ id: r.id, code: r.code, user_id: r.user_id, design_id: r.design_id, picture: r.picture, closed: !!r.closed, created_at: r.created_at, info: JSON.parse(r.info) as EventInfo, card: JSON.parse(r.card) as Card });
const MAX_GUESTS = 1000;

export const eventByCode = async (code: string) => { const r = await one<Row>('SELECT * FROM events WHERE code = ?', [code]); return r && read(r); };
/** An event only its own host can reach. Anyone else gets the same answer as for one that does not exist. */
export async function hostEvent(user: User, id: string): Promise<FullEvent> {
  const r = await one<Row>('SELECT * FROM events WHERE id = ? AND user_id = ?', [id, user.id]);
  if (!r) throw new HttpError(404, 'This event does not exist any more.');
  return read(r);
}
export const eventsOf = async (user: User) => (await all<Row & { yes: number; waiting: number; heads: number }>(
  `SELECT e.*, SUM(g.status = 'yes') AS yes, SUM(g.status = 'waiting') AS waiting, SUM(CASE WHEN g.status = 'yes' THEN g.adults + g.kids ELSE 0 END) AS heads
   FROM events e LEFT JOIN guests g ON g.event_id = e.id WHERE e.user_id = ? GROUP BY e.id ORDER BY e.created_at DESC`, [user.id]))
  .map((r) => ({ ...read(r), yes: Number(r.yes ?? 0), waiting: Number(r.waiting ?? 0), heads: Number(r.heads ?? 0) }));

export async function createEvent(user: User, design: string | null, card: unknown, picture: string | null, info: EventInfo) {
  const n = await one<{ n: number }>('SELECT COUNT(*) AS n FROM events WHERE user_id = ?', [user.id]);
  if (Number(n?.n) >= 200) throw new HttpError(400, 'You have 200 events. Delete an old one first.');
  const id = newId(), code = newId(12), now = Date.now();
  await run('INSERT INTO events (id, code, user_id, design_id, card, picture, info, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [id, code, user.id, design, JSON.stringify(card), picture, JSON.stringify(info), now, now]);
  return { id, code };
}
export async function deleteEvent(user: User, id: string) {
  await hostEvent(user, id);
  await together([{ sql: 'DELETE FROM guests WHERE event_id = ?', args: [id] }, { sql: 'DELETE FROM events WHERE id = ? AND user_id = ?', args: [id, user.id] }]);
  await tidyFiles(user.id);
}
/** Removes pictures that no card or event uses any more. New ones are left alone: their card may still be on its way. */
export const tidyFiles = (userId: string) => run(`DELETE FROM files WHERE user_id = ?1 AND created_at < ?2
  AND NOT EXISTS (SELECT 1 FROM designs d WHERE d.user_id = ?1 AND instr(d.doc, files.id) > 0)
  AND NOT EXISTS (SELECT 1 FROM events e WHERE e.user_id = ?1 AND (e.picture = files.id OR instr(e.card, files.id) > 0))`, [userId, Date.now() - 36e5]);

export const guestsOf = (eventId: string) => all<Guest>('SELECT id, token, name, email, phone, status, adults, kids, message, source, sent_at, reminded_at, opened_at, replied_at, created_at FROM guests WHERE event_id = ? ORDER BY created_at, rowid', [eventId]);
export const guestByToken = (eventId: string, token: string) => one<Guest>('SELECT * FROM guests WHERE event_id = ? AND token = ?', [eventId, token]);

const room = async (eventId: string, more: number) => {
  const n = await one<{ n: number }>('SELECT COUNT(*) AS n FROM guests WHERE event_id = ?', [eventId]);
  if (Number(n?.n) + more > MAX_GUESTS) throw new HttpError(400, `This guest list is full (${MAX_GUESTS} names).`);
};
const insert = 'INSERT INTO guests (id, event_id, token, name, email, phone, source, status, adults, kids, message, replied_at, opened_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
/** Adds people the host typed or pasted. Someone already on the list (same email, or same name without one) is skipped. */
export async function addGuests(eventId: string, people: { name: string; email: string; phone: string }[]) {
  await room(eventId, people.length);
  const key = (g: { name: string; email: string }) => g.email || `name:${g.name.toLowerCase()}`, known = new Set((await guestsOf(eventId)).map(key)), now = Date.now();
  const fresh = people.filter((p) => { const k = key(p); if (known.has(k)) return false; known.add(k); return true; });
  if (fresh.length) await together(fresh.map((g) => ({ sql: insert, args: [newId(), eventId, newId(20), g.name, g.email, g.phone, 'host', 'waiting', 0, 0, '', null, null, now] })));
  return { added: fresh.length, skipped: people.length - fresh.length };
}

/** Why a reply cannot be taken now, or null when it can. */
export const shut = (e: Pick<HostEvent, 'closed' | 'info'>) =>
  e.closed ? 'The host has closed replies for this event.' : e.info.deadline && past(e.info.deadline, e.info.tz) ? 'The last day for replies has passed. Please contact the host directly.' : null;

export async function saveReply(e: FullEvent, r: Reply): Promise<Guest> {
  const no = shut(e);
  if (no) throw new HttpError(403, no);
  if (r.status === 'maybe' && !e.info.maybe) throw new HttpError(400, 'Please answer yes or no.');
  const kids = r.status === 'no' || !e.info.kids ? 0 : r.kids, adults = r.status === 'no' ? 0 : r.adults;
  if (r.status !== 'no' && adults + kids < 1) throw new HttpError(400, 'Count yourself in: at least one person.');
  if (adults + kids > e.info.party) throw new HttpError(400, e.info.party === 1 ? 'This invitation is for one person.' : `This invitation is for up to ${e.info.party} people.`);
  // Their own link first. Without one, someone the host already listed by that name takes their place on the list.
  const known = r.g ? await guestByToken(e.id, r.g) : await one<Guest>("SELECT * FROM guests WHERE event_id = ? AND source = 'host' AND status = 'waiting' AND opened_at IS NULL AND lower(name) = lower(?)", [e.id, r.name]);
  const now = Date.now();
  if (known) {
    await run('UPDATE guests SET name = ?, email = CASE WHEN ? = \'\' THEN email ELSE ? END, status = ?, adults = ?, kids = ?, message = ?, replied_at = ?, opened_at = COALESCE(opened_at, ?) WHERE id = ?', [r.name, r.email, r.email, r.status, adults, kids, r.message, now, now, known.id]);
    return (await guestByToken(e.id, known.token))!;
  }
  await room(e.id, 1);
  const token = newId(20);
  await run(insert, [newId(), e.id, token, r.name, r.email, '', 'guest', r.status, adults, kids, r.message, now, now, now]);
  return (await guestByToken(e.id, token))!;
}
