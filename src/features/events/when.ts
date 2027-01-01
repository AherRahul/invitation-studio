/** Dates of an event. Times are kept as the host typed them ("2027-06-12T16:00") plus a time zone, and only turned into a moment when a calendar needs one. */
export const LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const parts = (at: number, tz: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(at).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
};
/** The moment a wall clock in that zone shows this time. Asked twice, because the first guess may fall across a clock change. */
export function moment(local: string, tz: string): number {
  const want = Date.parse(`${local}:00Z`);
  let at = want;
  for (let i = 0; i < 2; i++) at -= parts(at, tz) - want;
  return at;
}
export const isZone = (tz: string) => { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; } };

const show = (local: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }).format(Date.parse(`${local}:00Z`));
export const dayText = (local: string) => show(local, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const timeText = (local: string) => show(local, { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
export const zoneText = (local: string, tz: string) => new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' }).formatToParts(moment(local, tz)).find((p) => p.type === 'timeZoneName')?.value ?? tz;
/** "Saturday, June 12, 2027, 4 PM to 9 PM EDT" */
export function whenText(start: string, end: string | null, tz: string, withZone = true) {
  const zone = withZone ? ` ${zoneText(start, tz)}` : '';
  if (!end) return `${dayText(start)}, ${timeText(start)}${zone}`;
  return end.slice(0, 10) === start.slice(0, 10) ? `${dayText(start)}, ${timeText(start)} to ${timeText(end)}${zone}` : `${dayText(start)}, ${timeText(start)} to ${dayText(end)}, ${timeText(end)}${zone}`;
}
/** The zone is only worth naming to someone whose own clock shows a different time. */
export const farAway = (local: string, tz: string) => { const at = moment(local, tz); return parts(at, tz) !== parts(at, Intl.DateTimeFormat().resolvedOptions().timeZone); };
/** Replies are welcome until the end of the deadline day, wherever the event is. */
export const past = (day: string, tz: string, now = Date.now()) => now >= moment(`${day}T23:59`, tz) + 60_000;

const CLOCK = String.raw`(\d{1,2})(?::(\d{2}))?\s*(?:([ap])\.?\s?m\b\.?)?`, RANGE = new RegExp(String.raw`${CLOCK}\s*(?:to|until|till|-|\u2013|\u2014)\s*${CLOCK}`, 'i'), ONE = /(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m/i;
/**
 * "Saturday, June 12, 2027" and "4 to 9 pm" from a card, ready for the event form. Empty when it cannot be sure of the day.
 * In "4 to 9 pm" the first time borrows the pm, unless that would put it after the end ("10 to 1 pm" starts in the morning).
 */
export function readCard(date: string, time: string): { start: string; end: string | null } {
  const d = /([A-Z][a-z]+) (\d{1,2}),? (\d{4})/.exec(date), month = d ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(d[1].slice(0, 3).toLowerCase()) / 3 : -1;
  if (!d || month < 0 || month % 1) return { start: '', end: null };
  const minutes = (h: string, m: string | undefined, half: string) => ((Number(h) % 12) + (half.toLowerCase() === 'p' ? 12 : 0)) * 60 + Number(m ?? 0);
  // Counting in UTC lets a party that ends after midnight roll into the next day by itself.
  const at = (min: number) => new Date(Date.UTC(Number(d[3]), month, Number(d[2]), 0, min)).toISOString().slice(0, 16);
  const said = time.replace(/\bnoon\b/gi, '12 pm').replace(/\bmidnight\b/gi, '12 am'), r = RANGE.exec(said);
  if (r?.[6]) {
    const to = minutes(r[4], r[5], r[6]); let from = minutes(r[1], r[2], r[3] ?? r[6]);
    if (!r[3] && from >= to) from = minutes(r[1], r[2], r[6].toLowerCase() === 'p' ? 'a' : 'p');
    return { start: at(from), end: at(to > from ? to : to + 1440) };
  }
  const t = ONE.exec(said);
  return { start: at(t ? minutes(t[1], t[2], t[3]) : 720), end: null };
}

/** The page title, from the two lines on the card. "Zoe" and "is turning 7" read on as one sentence; "Zoe" and "Birthday Party" need a colon. */
export function eventTitle(names: string, title: string) {
  const [a, b] = [names, title].map((s) => s.replace(/\s*\n\s*/g, ' ').trim());
  return (a && b ? `${a}${/^[a-z]/.test(b) ? ' ' : ': '}${b}` : a || b).slice(0, 100);
}
