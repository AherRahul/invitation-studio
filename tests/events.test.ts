import { describe, expect, it } from 'vitest';
import { googleLink, icsFor } from '@/features/events/calendar';
import { readPeople } from '@/features/events/names';
import { headsText, sameCard, type Card, type EventInfo } from '@/features/events/types';
import { eventTitle, moment, past, readCard, whenText } from '@/features/events/when';
import { cuts, inches, plan } from '@/features/finish/paper';
import { cardOf, DESIGNS } from '@/features/catalog';
import { safeNext } from '@/features/site/next';

const info: EventInfo = { title: 'Ava, Ethan; & friends', hosts: 'Ava', start: '2027-07-10T19:00', end: null, tz: 'America/Los_Angeles', place: 'Rosewood Terrace', address: 'Portland, Oregon', note: 'Bring a sweater.\nParking is behind.', links: [], maybe: true, party: 4, kids: true, names: false, deadline: null, notify: true };

describe('dates of an event', () => {
  it('finds the real moment on both sides of a clock change', () => {
    expect(new Date(moment('2027-07-10T19:00', 'America/Los_Angeles')).toISOString()).toBe('2027-07-11T02:00:00.000Z');
    expect(new Date(moment('2027-01-10T19:00', 'America/Los_Angeles')).toISOString()).toBe('2027-01-11T03:00:00.000Z');
    expect(new Date(moment('2027-03-14T12:00', 'America/New_York')).toISOString()).toBe('2027-03-14T16:00:00.000Z'); // the day clocks go forward
    expect(new Date(moment('2027-05-01T10:00', 'Asia/Kolkata')).toISOString()).toBe('2027-05-01T04:30:00.000Z');
  });
  it('says it the way people do', () => {
    expect(whenText('2027-06-12T16:00', '2027-06-12T21:30', 'America/New_York')).toBe('Saturday, June 12, 2027, 4 PM to 9:30 PM EDT');
    expect(whenText('2027-06-12T16:00', null, 'America/New_York', false)).toBe('Saturday, June 12, 2027, 4 PM');
    expect(whenText('2027-12-31T21:00', '2028-01-01T01:00', 'America/New_York', false)).toBe('Friday, December 31, 2027, 9 PM to Saturday, January 1, 2028, 1 AM');
  });
  it('reads a card, and leaves the form empty when unsure', () => {
    const read = (time: string) => { const r = readCard('Saturday, July 10, 2027', time); return [r.start.slice(5), r.end?.slice(5) ?? null]; };
    expect(readCard('Saturday, July 10, 2027', '7 PM')).toEqual({ start: '2027-07-10T19:00', end: null });
    expect(readCard('Next summer', '7 PM')).toEqual({ start: '', end: null });
    expect(read('12 AM')).toEqual(['07-10T00:00', null]);
    expect(read('2 pm until late')).toEqual(['07-10T14:00', null]);
    // When the party ends is read as well.
    const day = '2027-12-31T', next = '2028-01-01T', range = (time: string) => { const r = readCard('Friday, December 31, 2027', time); return [r.start, r.end]; };
    expect(range('12:30 p.m. to 4 p.m.')).toEqual([day + '12:30', day + '16:00']);
    expect(range('2 to 4 pm')).toEqual([day + '14:00', day + '16:00']);     // the first time borrows the pm
    expect(range('10 to 1 pm')).toEqual([day + '10:00', day + '13:00']);    // but not when that would start after the end
    expect(range('noon - 3:15 pm')).toEqual([day + '12:00', day + '15:15']);
    expect(range('9 pm to 1 am')).toEqual([day + '21:00', next + '01:00']); // after midnight is the next day
    expect(range('8 pm to midnight')).toEqual([day + '20:00', next + '00:00']);
  });
  it('names the page from the card, as a sentence when the words run on', () => {
    expect(eventTitle('Zoe', 'is turning 7')).toBe('Zoe is turning 7');
    expect(eventTitle('Zoe\nMiller', 'Birthday Party')).toBe('Zoe Miller: Birthday Party');
    expect(eventTitle('', 'Summer Cookout')).toBe('Summer Cookout');
    expect(eventTitle('Zoe', '')).toBe('Zoe');
  });
  it('takes replies until the deadline day ends where the event is', () => {
    const last = Date.parse('2027-06-02T06:59:00Z'); // 11:59 PM on June 1 in Los Angeles
    expect(past('2027-06-01', 'America/Los_Angeles', last)).toBe(false);
    expect(past('2027-06-01', 'America/Los_Angeles', last + 60_000)).toBe(true);
  });
});

describe('calendars', () => {
  it('writes a file calendars accept', () => {
    const ics = icsFor('abc', info, 0), rows = ics.split('\r\n');
    expect(rows).toEqual(expect.arrayContaining(['DTSTART:20270711T020000Z', 'DTEND:20270711T050000Z', 'SUMMARY:Ava\\, Ethan\\; & friends', 'DESCRIPTION:Bring a sweater.\\nParking is behind.']));
    const long = icsFor('abc', { ...info, note: 'é'.repeat(200) }, 0).split('\r\n');
    for (const r of long) expect(Buffer.byteLength(r)).toBeLessThanOrEqual(75);
    expect(long.join('').replace(/ (?=é)/g, '')).toContain('é'.repeat(200));
  });
  it('opens Google Calendar with the same moment', () => { expect(new URL(googleLink(info)).searchParams.get('dates')).toBe('20270711T020000Z/20270711T050000Z'); });
});

describe('pasted guest lists', () => {
  it('finds names, emails and phones however they are laid out', () => {
    expect(readPeople('Maria Lopez, Maria@Example.com\n  \nDev Shah\t+1 (555) 013-4455\n- Grandpa Joe\nInes <ines.m@example.com>\nsam.lee@example.com')).toEqual([
      { name: 'Maria Lopez', email: 'maria@example.com', phone: '' }, { name: 'Dev Shah', email: '', phone: '+1 (555) 013-4455' }, { name: 'Grandpa Joe', email: '', phone: '' }, { name: 'Ines', email: 'ines.m@example.com', phone: '' }, { name: 'sam lee', email: 'sam.lee@example.com', phone: '' },
    ]);
  });
  it('splits a line copied from an email', () => {
    expect(readPeople('Maria Lopez <maria@example.com>, "Shah, Dev" <dev@example.com>; joe@example.com').map((p) => p.email)).toEqual(['maria@example.com', 'dev@example.com', 'joe@example.com']);
  });
  it('counts in words', () => { expect([headsText(1, 1), headsText(2, 0), headsText(0, 3)]).toEqual(['1 adult and 1 child', '2 adults', '3 children']); });
});

describe('paper', () => {
  const five7 = inches({ cardSize: 'five7' });
  it('fits one or two 5 x 7 cards on letter and A4, never off the sheet', () => {
    for (const paper of ['letter', 'a4'] as const) for (const two of [false, true]) {
      const p = plan(five7, paper, two)!;
      expect(p.at).toHaveLength(two ? 2 : 1);
      for (const a of p.at) { expect(Math.min(a.x, a.y)).toBeGreaterThan(0.15); expect(a.x + 5).toBeLessThan(p.page.w - 0.15); expect(a.y + 7).toBeLessThan(p.page.h - 0.15); }
      // Cutting lines stay on the sheet and off the cards.
      for (const [x1, y1, x2, y2] of cuts(p)) for (const [x, y] of [[x1, y1], [x2, y2]]) {
        expect(x > 0 && y > 0 && x < p.page.w && y < p.page.h).toBe(true);
        expect(p.at.some((a) => x > a.x && x < a.x + 5 && y > a.y && y < a.y + 7)).toBe(false);
      }
    }
  });
  it('prints an uploaded card as large as a 5 x 7 allows', () => { expect(inches({ cardSize: 'custom', customSize: { w: 2160, h: 1080 } })).toEqual({ w: 7, h: 3.5 }); });
});

describe('small safeguards', () => {
  it('only follows addresses on this site after signing in', () => {
    expect(['/host/new?card=a', '//evil.example', '/\\evil.example', 'https://evil.example', null].map((x) => safeNext(x))).toEqual(['/host/new?card=a', '/my', '/my', '/my', '/my']);
  });
  it('does not call a card edited just because its fields moved', () => {
    const d = DESIGNS[0], a: Card = { scene: cardOf(d), size: { w: 1080, h: 1512 }, facts: d.facts, tint: '#c9185b' };
    const turned = (v: unknown): unknown => (Array.isArray(v) ? v.map(turned) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, turned(x)])) : v);
    expect(sameCard(a, turned(a) as Card)).toBe(true);
    expect(sameCard(a, { ...a, facts: { ...a.facts, names: 'Someone else' } })).toBe(false);
  });
});
