import 'server-only';
import { z } from 'zod';
import { isZone, LOCAL } from '@/features/events/when';

/** The shape of everything the browser may send us. Messages are written to be shown to people. */
const line = (max: number, what: string) => z.string(`${what} is missing.`).trim().max(max, `${what} is too long.`);
export const email = line(200, 'The email').toLowerCase().pipe(z.email('That does not look like an email address.'));
const maybeEmail = z.union([z.literal(''), email], 'That does not look like an email address.');
export const phone = line(30, 'The phone number').regex(/^[+\d][\d\s().-]*$|^$/, 'That does not look like a phone number.');
export const fileId = z.string().regex(/^[a-z0-9]{8,64}$/, 'That picture has a wrong name.');
export const docId = z.string().regex(/^[a-z0-9]{6,64}$/, 'That card has a wrong name.');
const password = z.string('Choose a password.').min(8, 'Use at least 8 characters for the password.').max(200, 'That password is too long.');
const token = z.string().max(100);

export const signUp = z.object({ name: line(60, 'Your name').min(1, 'Tell us your name.'), email, password });
export const signInInput = z.object({ email, password: z.string().min(1, 'Type your password.').max(200) });
export const forgotInput = z.object({ email });
export const resetInput = z.object({ token, password });
export const passInput = z.object({ password: z.string().max(200) });
export const savedInput = z.object({ slugs: z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).max(300) });

const num = z.number().min(-20000).max(20000);
/** A scene is only ever painted on a canvas, never turned into HTML, so what matters is that it is sane and not enormous. */
const scene = z.looseObject({
  id: z.string().max(40), background: z.looseObject({ colors: z.array(z.string().max(30)).length(2), asset: fileId.nullable() }),
  elements: z.array(z.looseObject({ id: z.string().max(40), type: z.enum(['text', 'ornament', 'shape', 'image']), x: num, y: num, w: num, h: num, asset: z.union([z.literal(''), fileId]).optional() })).max(300, 'This card has too many pieces.'),
});
const facts = z.record(z.string().max(20), z.string().max(2000));
const size = z.object({ w: z.number().int().min(100).max(8000), h: z.number().int().min(100).max(8000) });
export const card = z.object({ scene, size, facts, tint: z.string().regex(/^#[0-9a-f]{6}$/i) });
export const design = z.looseObject({ version: z.literal(1), id: docId, name: z.string().max(200), facts, card: scene, updatedAt: z.number() });

const local = z.string('Choose the date and time.').regex(LOCAL, 'Choose the date and time.').refine((s) => !Number.isNaN(Date.parse(`${s}:00Z`)) && new Date(`${s}:00Z`).toISOString().startsWith(s), 'That date does not exist.');
const webLink = line(500, 'The link').refine((s) => { try { return new URL(s).protocol === 'https:'; } catch { return false; } }, 'Links must start with https://');
export const info = z.object({
  title: line(100, 'The event name').min(1, 'Give your event a name.'), hosts: line(120, 'The host line'), start: local, end: local.nullable(), tz: z.string().max(60).refine(isZone, 'Choose a time zone.'),
  place: line(120, 'The place'), address: line(240, 'The address'), note: line(1500, 'The note'),
  links: z.array(z.object({ name: line(60, 'The link name').min(1, 'Name each link, for example "Gift list".'), url: webLink })).max(5, 'Five links at most.'),
  maybe: z.boolean(), party: z.number().int().min(1).max(20), kids: z.boolean(), names: z.boolean(), deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose the last day for replies.').nullable(), notify: z.boolean(),
}).refine((i) => !i.end || i.end > i.start, 'The end must be later than the start.').refine((i) => !i.deadline || i.deadline <= i.start.slice(0, 10), 'The last day for replies is after the event.');
export const newEvent = z.object({ design: docId.nullable(), card, picture: fileId.nullable(), info });
export const editEvent = z.object({ card: card.optional(), picture: fileId.nullable().optional(), info: info.optional(), closed: z.boolean().optional() });

const head = z.number().int().min(0).max(20);
const person = { name: line(80, 'The name').min(1, 'Every guest needs a name.'), email: maybeEmail, phone };
export const newGuests = z.object({ guests: z.array(z.object(person)).min(1, 'Add at least one name.').max(300, 'Add up to 300 people at a time.') });
export const editGuest = z.object({ id: z.string().max(40), ...person, status: z.enum(['waiting', 'yes', 'maybe', 'no']), adults: head, kids: head });
export const guestIds = z.object({ ids: z.array(z.string().max(40)).min(1).max(500) });
export const reply = z.object({ g: token.nullable(), name: line(80, 'Your name').min(1, 'Tell the host who you are.'), email: maybeEmail, status: z.enum(['yes', 'maybe', 'no'], 'Choose yes, maybe or no.'), adults: head, kids: head, message: line(600, 'The message') });
export type Reply = z.output<typeof reply>;
