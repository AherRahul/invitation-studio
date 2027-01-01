import { designOf } from '../catalog';
import { missingFacts } from '../studio/design/brief';
import type { FactKey, Project } from '../studio/engine/types';

/** Things people forget before sending: sample words left in place, empty details, an empty photo space. */
export interface Checks { sample: FactKey[]; missing: FactKey[]; photo: boolean }
const PEOPLE: Partial<Record<FactKey, string>> = { names: 'names', hosts: 'hosts', date: 'date', time: 'time', venue: 'place', rsvp: 'RSVP line' };
export const wordFor = (k: FactKey) => PEOPLE[k] ?? k;

export function checkCard(p: Project): Checks {
  const sample = p.from && p.madeBy === 'catalog' ? designOf(p.from)?.facts : undefined;
  const shown = new Set(p.card.elements.flatMap((e) => (e.type === 'text' && !e.hidden && e.bind ? [e.bind] : [])));
  return {
    // Only details about one particular event: a sample greeting may well be what they want to say.
    sample: sample ? (Object.keys(PEOPLE) as FactKey[]).filter((k) => shown.has(k) && sample[k] && p.facts[k].trim() === sample[k].trim()) : [],
    missing: missingFacts({ ...p, video: [] }),
    photo: p.card.elements.some((e) => e.type === 'image' && !e.asset && !e.hidden),
  };
}
export const listed = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
