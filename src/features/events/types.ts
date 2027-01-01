import type { Facts, Scene, Size } from '../studio/engine/types';

/** What a host sets up, and what a guest answers. Used by both the pages and the server. */
export interface EventInfo {
  title: string;
  hosts: string;
  /** "2027-06-12T16:00" as shown on a clock at the place. */
  start: string;
  end: string | null;
  tz: string;
  place: string;
  address: string;
  note: string;
  links: { name: string; url: string }[];
  /** Guests may answer "maybe". */
  maybe: boolean;
  /** Most people one reply may bring, themselves included. */
  party: number;
  /** Ask for children separately. */
  kids: boolean;
  /** Guests can see who else is coming: names only, never contact details. */
  names: boolean;
  /** Last day for replies, "2027-05-20". */
  deadline: string | null;
  /** Email the host about each reply. */
  notify: boolean;
}
/** The card as it was when the invitation was made or last refreshed. */
export interface Card { scene: Scene; size: Size; facts: Facts; tint: string }
/** Compares by content: a card that has been to the server and back has its fields in another order. */
export function sameCard(a: Card, b: Card) {
  const flat = (c: Card) => JSON.stringify(c, (_, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v));
  return flat(a) === flat(b);
}

export type Status = 'waiting' | 'yes' | 'maybe' | 'no';
export interface Guest {
  id: string; token: string; name: string; email: string; phone: string; status: Status; adults: number; kids: number; message: string; source: 'host' | 'guest';
  sent_at: number | null; reminded_at: number | null; opened_at: number | null; replied_at: number | null; created_at: number;
}
export interface HostEvent { id: string; code: string; design_id: string | null; picture: string | null; info: EventInfo; closed: boolean; created_at: number }

export function counts(guests: Pick<Guest, 'status' | 'adults' | 'kids'>[]) {
  const c = { yes: 0, maybe: 0, no: 0, waiting: 0, adults: 0, kids: 0 };
  for (const g of guests) { c[g.status]++; if (g.status === 'yes') { c.adults += g.adults; c.kids += g.kids; } }
  return c;
}
/** "2 adults and 1 child" */
export const headsText = (adults: number, kids: number) => [adults && `${adults} ${adults === 1 ? 'adult' : 'adults'}`, kids && `${kids} ${kids === 1 ? 'child' : 'children'}`].filter(Boolean).join(' and ');

/** What a guest may see about their own reply. */
export interface Mine { g: string; name: string; status: Status; adults: number; kids: number; message: string }

/** Tells a guest which address is theirs alone. */
export const guestLink = (origin: string, code: string, token?: string) => `${origin}/i/${code}${token ? `?g=${token}` : ''}`;
