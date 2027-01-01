import type { EventInfo } from './types';
import { moment } from './when';

const stamp = (at: number) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, '');
/** Without an end time calendars still want one; three hours is a party. */
const ends = (i: EventInfo) => (i.end ? moment(i.end, i.tz) : moment(i.start, i.tz) + 3 * 36e5);
const where = (i: EventInfo) => [i.place, i.address].filter(Boolean).join(', ');

/** A calendar file that Apple, Google and Outlook all read. Long lines are folded at 75 bytes, as the format demands. */
export function icsFor(code: string, i: EventInfo, now = Date.now()): string {
  const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const fold = (s: string) => { const out: string[] = []; let line = '', size = 0; for (const ch of s) { const n = new TextEncoder().encode(ch).length; if (size + n > 74) { out.push(line); line = ' '; size = 1; } line += ch; size += n; } return [...out, line].join('\r\n'); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitation Studio//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${code}@invitation-studio`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(moment(i.start, i.tz))}`, `DTEND:${stamp(ends(i))}`,
    `SUMMARY:${esc(i.title)}`, ...(where(i) ? [`LOCATION:${esc(where(i))}`] : []), ...(i.note ? [`DESCRIPTION:${esc(i.note)}`] : []), 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
export const googleLink = (i: EventInfo) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: i.title, dates: `${stamp(moment(i.start, i.tz))}/${stamp(ends(i))}`, location: where(i), details: i.note })}`;
export const mapLink = (i: EventInfo) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where(i))}`;
