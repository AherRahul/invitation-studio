import { DESIGNS, startProject, type Design } from '../../catalog';
import type { Facts, Project } from '../engine/types';
import { parseBrief, type Occasion } from './brief';

/**
 * What "describe it" does when no AI is connected: read the sentence, then dress the best-fitting
 * catalogue designs in its details. No invented facts, and it never claims to be AI.
 */
const SHELF: Partial<Record<Occasion, string[]>> = {
  wedding: ['wedding'], engagement: ['engagement'], anniversary: ['anniversary'], housewarming: ['housewarming'], graduation: ['graduation'], business: ['business', 'open-house'],
  birthday: ['kids-birthday', 'adult-birthday'], baby: ['baby-shower'], party: ['party'],
};
/** Finer occasions, spotted by their own words. First match wins. */
const EXACT: [string, RegExp][] = [
  ['save-the-date', /save (?:the|our) date/i], ['bridal-shower', /bridal shower|bachelorette|hen (?:party|do)/i], ['gender-reveal', /gender reveal|boy or girl/i], ['baptism', /baptism|christening|naming (?:day|ceremony)|dedication/i], ['baby-shower', /baby shower|sprinkle for/i],
  ['halloween', /halloween|trick or treat|costume/i], ['christmas', /christmas|xmas|holiday party|winter/i], ['new-year', /new year|nye\b/i], ['friendsgiving', /thanksgiving|friendsgiving|harvest/i],
  ['pool-party', /pool|beach|swim/i], ['bbq', /bbq|barbe[cq]ue|cookout|grill/i], ['tea', /\btea\b/i], ['cocktail', /cocktail|drinks|happy hour/i], ['dinner', /dinner|supper|brunch|lunch/i], ['open-house', /open(?:ing| house)|launch/i],
];
const AGE = /(\d{1,3})(?:st|nd|rd|th)?\s+(?:wedding\s+)?(?:birthday|anniversary)|turn(?:s|ing)\s+(\d{1,3})\b/i;
export const readAge = (s: string) => Number(AGE.exec(s)?.slice(1).find(Boolean) ?? (/\bfirst birthday/i.test(s) ? 1 : 0)) || null;

export function shelvesFor(brief: string, occasion: Occasion, age: number | null): string[] {
  const exact = EXACT.find(([, re]) => re.test(brief))?.[0];
  if (exact && occasion !== 'birthday') return [exact];
  if (occasion !== 'birthday') return SHELF[occasion] ?? ['party'];
  const band = !age ? SHELF.birthday! : age === 1 ? ['first-birthday'] : age < 13 ? ['kids-birthday'] : age < 20 ? ['teen-birthday'] : age % 10 === 0 ? ['milestone-birthday'] : ['adult-birthday'];
  return exact ? [...band, exact] : band;
}

/** Their heading is a number that would be wrong for anyone else. */
const isNumber = (d: Design) => /^\d+( years)?$/.test(d.facts.title);
/** Opening lines written about one particular person, age or event. */
const PERSONAL = new Set(['letterpress-lines', 'daisy-chain', 'up-and-away', 'one-whole-year', 'loud-numbers', 'midnight-confetti', 'years-in-bloom', 'soft-wash', 'eucalyptus-fall', 'olive-branch', 'little-haunts', 'last-countdown', 'raise-a-glass', 'linked-rings', 'lemon-grove', 'doors-open', 'just-because', 'new-keys',
  'painted-tiles', 'chapel-window', 'dried-grasses', 'two-scoops', 'paper-garden', 'whale-of-a-time']);
const WINTER = /winter|snow|december|january|february|christmas|xmas|holiday/i;
/** Designs with words of their own that only suit some invitations. Anyone else would get a card that says the wrong thing. */
const ONLY_IF: Record<string, RegExp> = {
  'act-natural': /surpris|secret|shh/i,
  'winter-vows': WINTER, 'pine-and-berry': WINTER,
  'after-dark': /halloween|spooky|costume|trick|october/i,
  'two-seats-together': /save (?:the|our) date|destination|travel|abroad|flight|fly(?:ing)?\b|passport|plane\b/i,
};
/** A line about a birthday stays on birthday cards. */
const opening = (d: Design, occasion: Occasion) => (d.personal || PERSONAL.has(d.slug) || (occasion !== 'birthday' && /birthday/i.test(d.facts.blessing)) ? 'Please join us' : d.facts.blessing);
const TITLES: Record<string, string> = { 'save-the-date': 'Save the Date', 'bridal-shower': 'Bridal Shower', 'gender-reveal': 'Gender Reveal', baptism: 'Baptism', 'baby-shower': 'Baby Shower', halloween: 'Halloween Party', christmas: 'Christmas Party', 'new-year': 'New Year’s Eve Party', friendsgiving: 'Friendsgiving', 'pool-party': 'Pool Party', bbq: 'Backyard BBQ', tea: 'Tea Party', cocktail: 'Cocktail Hour', dinner: 'Dinner Party', 'open-house': 'Open House' };

const COLOUR = /\b(red|pink|purple|lilac|lavender|blue|navy|green|sage|gold|yellow|orange|black|white|cream|peach|coral|silver)\b/gi;
const word = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);

/** Three designs for a sentence; ask again with the next round for three more. */
export function matchDesigns(brief: string, given: Partial<Facts> = {}, round = 0): Project[] {
  const { occasion, facts } = parseBrief(brief, 'en', given), age = readAge(brief), shelves = shelvesFor(brief, occasion, age), said = word(brief), tints = brief.toLowerCase().match(COLOUR) ?? [];
  const title = given.title?.trim() || (occasion === 'birthday' || occasion === 'anniversary' ? facts.title : TITLES[shelves[0]] ?? (occasion === 'wedding' ? 'Wedding Celebration' : occasion === 'engagement' ? 'Engagement Party' : facts.title));
  const ranked = DESIGNS.filter((d) => !d.photo && (ONLY_IF[d.slug]?.test(brief) ?? true) && (!d.needs?.length || d.needs.some((w) => brief.toLowerCase().includes(w.toLowerCase()))) && (!isNumber(d) || (age !== null && d.slug !== 'last-countdown' && (d.slug !== 'one-whole-year' || age < 10)))).map((d, i) => {
    const place = d.for.findIndex((o) => shelves.includes(o));
    const theme = [...word(`${d.themes.join(' ')} ${d.about} ${d.name}`)].filter((w) => said.has(w) || said.has(`${w}s`) || said.has(w.replace(/s$/, ''))).length;
    const way = tints.length ? d.ways.findIndex((w) => tints.some((t) => w.name.toLowerCase().includes(t))) : -1;
    return { d, way: Math.max(0, way), score: (place < 0 ? -8 : 6 - place) + theme * 5 + (way >= 0 ? 3 : 0) - i * 0.01 };
  }).sort((a, b) => b.score - a.score);
  // Everything that fits is offered before the list starts again.
  const pool = ranked.filter((r) => r.score > -4), from = (round * 3) % Math.max(3, pool.length);
  return [0, 1, 2].map((i) => {
    const { d, way } = pool[(from + i) % pool.length] ?? ranked[i], p = startProject(d, way);
    const number = isNumber(d) && age !== null ? (d.facts.title.includes('years') ? `${age} years` : String(age)) : null;
    p.brief = brief; p.madeBy = 'offline';
    p.facts = { ...facts, title: number ?? title, blessing: given.blessing?.trim() || opening(d, occasion), message: number ? (occasion === 'birthday' ? 'and we are celebrating' : 'years, and counting') : facts.message };
    return p;
  });
}
