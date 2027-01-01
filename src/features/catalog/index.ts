import { background, scene } from '../studio/design/build';
import { fixContrast } from '../studio/design/normalise';
import { cardSize, uid, type Project, type Scene } from '../studio/engine/types';
import { baby } from './baby';
import { birthday } from './birthday';
import { birthdayScenes } from './birthday-scenes';
import drafted from './drafted.json';
import { holiday } from './holiday';
import { arrive, type Design, type Shape } from './kit';
import { GROUPS } from './occasions';
import { party } from './party';
import { designFrom, type Recipe } from './recipe';
import { wedding } from './wedding';
import { weddingScenes } from './wedding-scenes';

export type { Design, Shape } from './kit';

/** One from each family in turn, so an unfiltered page never opens with fifteen weddings. */
function mixed(lists: Design[][]) {
  const out: Design[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}
/** Designs drafted by AI and kept by a person at the drafts desk, by the group they mainly belong to. */
const made = (drafted as unknown as Recipe[]).map(designFrom), ofGroup = (...ids: string[]) => { const on = GROUPS.filter((g) => ids.includes(g.id)).flatMap((g) => g.items.map((o) => o.id)); return made.filter((d) => on.includes(d.for[0])); };
export const DESIGNS: Design[] = mixed([mixed([wedding, weddingScenes, ofGroup('weddings')]), mixed([birthday, birthdayScenes, ofGroup('birthdays')]), mixed([party, ofGroup('parties', 'work')]), mixed([baby, ofGroup('baby')]), mixed([holiday, ofGroup('holidays')])]);
const bySlug = new Map(DESIGNS.map((d) => [d.slug, d]));
export const designOf = (slug: string) => bySlug.get(slug) ?? null;
export const SHAPES: Record<Shape, string> = { five7: 'Portrait', seven5: 'Landscape', square: 'Square' };

/** Colour families people filter by, with the swatch each one shows. */
export const HUES = {
  white: ['White', '#ffffff'], cream: ['Cream', '#f6ecd6'], gold: ['Gold', '#d3a53f'], yellow: ['Yellow', '#ffd44d'], orange: ['Orange', '#f58a35'], red: ['Red', '#cf3036'], pink: ['Pink', '#f59ab6'], purple: ['Purple', '#8d63c9'],
  blue: ['Blue', '#6fa9e6'], navy: ['Navy', '#1d2b52'], green: ['Green', '#5f9b6d'], black: ['Black', '#17161b'],
} as const;
export type Hue = keyof typeof HUES;

export function hueOf(hex: string): Hue {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, c = hi - lo;
  const h = !c ? 0 : (((hi === r ? (g - b) / c : hi === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60) + 360) % 360, s = c / (1 - Math.abs(2 * l - 1) || 1);
  if (l > 0.985 || (l > 0.95 && s < 0.35)) return 'white';
  if (l < 0.13 && c < 0.12) return 'black';
  if (h >= 24 && h < 75 && l > 0.86) return 'cream';
  if (h >= 205 && h < 262 && l < 0.26) return 'navy';
  if (h < 14 || h >= 345) return l > 0.62 ? 'pink' : 'red';
  if (h < 24) return l > 0.82 ? 'pink' : 'orange';
  if (h < 38) return 'orange';
  if (h < 72) return 'yellow';
  if (h < 175) return 'green';
  if (h < 250) return 'blue';
  if (h < 300) return 'purple';
  return l < 0.3 ? 'purple' : 'pink';
}
/** Families one colourway belongs to: its paper, plus gold when the lettering is gold foil. */
export function huesOf(d: Design, i: number): Hue[] {
  const w = d.ways[i], metal = d.themes.some((t) => t === 'foil' || t === 'glitter' || t === 'gold') && [w.a, w.soft, w.b].some((x) => ['yellow', 'orange', 'cream'].includes(hueOf(x)));
  return [...new Set<Hue>([hueOf(w.page), ...(metal ? (['gold'] as const) : [])])];
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const apart = (p: string, q: string) => { const a = rgb(p), b = rgb(q); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
/** The two colours that tell a design's versions apart best. Paper and accent alone can be equal in all three. */
export function swatchOf(d: Design, i: number): string {
  const keys = (['page', 'b', 'a', 'd', 'soft', 'ink'] as const).map((k, at) => ({ k, at, gap: Math.min(...d.ways.flatMap((w, m) => d.ways.slice(m + 1).map((v) => apart(w[k], v[k])))) }));
  const [first, second] = keys.sort((x, y) => (y.gap > 60 ? 1 : 0) - (x.gap > 60 ? 1 : 0) || (x.gap > 60 ? x.at - y.at : y.gap - x.gap)), w = d.ways[i];
  // Two near-equal halves would read as one flat dot, so the lettering colour steps in.
  const other = apart(w[first.k], w[second.k]) > 40 ? w[second.k] : w.ink;
  return `linear-gradient(135deg, ${w[first.k]} 50%, ${other} 50%)`;
}

export interface Filters { q?: string; hue?: string; shape?: string; photo?: boolean; moving?: boolean; theme?: string; sort?: string }
export interface Hit { design: Design; way: number }

const words = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
const STOP = new Set(['invitation', 'invitations', 'invite', 'invites', 'card', 'cards', 'for', 'a', 'an', 'the', 'and', 'of', 'to', 'with', 'my']);
/** Everyday words that mean one of ours. */
const SAME: Record<string, string> = { xmas: 'christmas', cookout: 'barbecue', bbq: 'barbecue', grill: 'barbecue', christening: 'baptism', dinosaurs: 'dinosaur', dino: 'dinosaur', space: 'space', grad: 'graduation', bday: 'birthday', flowers: 'floral', flower: 'floral', roses: 'floral', nye: 'new', thanksgiving: 'friendsgiving', bridal: 'bridal', marriage: 'wedding', beach: 'beach', princess: 'royal', autumn: 'fall', grey: 'silver',
  football: 'soccer', videogame: 'gaming', game: 'gaming', games: 'gaming', gamer: 'gaming', minecraft: 'gaming', digger: 'construction', excavator: 'construction', sea: 'ocean', seaside: 'coastal', bumblebee: 'bees', honey: 'bees', vinyl: 'music', hero: 'superhero', mountain: 'mountains', icecream: 'sweet', strawberry: 'strawberries', wildflowers: 'wildflower' };
const LABELS = new Map(GROUPS.flatMap((g) => g.items.map((o) => [o.id, `${o.label} ${g.short} ${o.id.replace(/-/g, ' ')}`] as const)));
const haystacks = new Map(DESIGNS.map((d) => [d.slug, new Set(words([d.name, d.about, ...d.themes, ...d.for.map((f) => LABELS.get(f) ?? f), ...d.ways.map((w) => w.name), d.photo ? 'photo picture' : '', d.moving ? 'animated moving gif' : '', SHAPES[d.shape]].join(' ')))]));
const has = (hay: Set<string>, w: string) => { const v = SAME[w] ?? w; return hay.has(v) || (v.length > 2 && [...hay].some((x) => x.startsWith(v) || (v.length > 4 && v.startsWith(x) && x.length > 3))); };

/** Designs matching every filter. A colour filter also picks the colourway that made it match. */
export function find(ids: string[] | null, f: Filters): Hit[] {
  // "Rocket party" is a search for rockets. Alone, "party" does mean parties.
  const said = words(f.q ?? ''), telling = said.filter((w) => w !== 'party'), q = telling.length ? telling : said;
  const hits = DESIGNS.flatMap((design): (Hit & { score: number })[] => {
    if (ids && !design.for.some((o) => ids.includes(o))) return [];
    if ((f.shape && design.shape !== f.shape) || (f.photo && !design.photo) || (f.moving && !design.moving) || (f.theme && !design.themes.includes(f.theme))) return [];
    if (!q.every((w) => has(haystacks.get(design.slug)!, w))) return [];
    const way = f.hue ? design.ways.findIndex((_, i) => (huesOf(design, i) as string[]).includes(f.hue!)) : 0;
    // On an occasion page, designs made mainly for that occasion come first.
    return way < 0 ? [] : [{ design, way, score: ids ? design.for.findIndex((o) => ids.includes(o)) : 0 }];
  });
  if (f.sort === 'name') hits.sort((a, b) => a.design.name.localeCompare(b.design.name));
  else if (ids) hits.sort((a, b) => a.score - b.score);
  return hits.map(({ design, way }) => ({ design, way }));
}
/** Themes worth offering for a set of results, most common first. */
export function themesIn(ids: string[] | null) {
  const n = new Map<string, number>();
  for (const { design } of find(ids, {})) for (const t of design.themes) n.set(t, (n.get(t) ?? 0) + 1);
  return [...n].filter(([, k]) => k > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10).map(([t]) => t);
}

/** Draws a design in one of its colorways. */
export function drawCard(d: Design, way = 0): Scene {
  const w = d.ways[way] ?? d.ways[0], a = d.draw(w);
  // Accent colours that are too faint for their paper give way to a stronger one from the same set.
  return fixContrast(scene('Card', a.bg, arrive(a.els, cardSize({ cardSize: d.shape })), { duration: 6, effect: a.effect ?? 'none', effectColor: a.glow ?? '#ffffff' }), [w.b, w.d, w.ink]);
}
const drawn = new Map<string, Scene>();
/** The finished card for a design and colourway. Kept, because grids ask for the same one often. */
export function cardOf(d: Design, way = 0): Scene {
  const key = `${d.slug}:${way}`;
  let s = drawn.get(key);
  if (!s) drawn.set(key, (s = drawCard(d, way)));
  return s;
}

/** A person's own editable copy of a design. */
export function startProject(d: Design, way = 0): Project {
  const w = d.ways[way] ?? d.ways[0], card = structuredClone(cardOf(d, way)), now = Date.now();
  card.id = uid();
  return {
    version: 1, id: uid() + uid(), name: d.name, brief: '', lang: 'en', madeBy: 'catalog', from: d.slug, palette: [...new Set([w.page, w.ink, w.a, w.b, w.d, w.soft])], artPrompt: `${d.about} ${d.themes.join(', ')}. Colours ${w.page}, ${w.a} and ${w.b}.`,
    facts: { ...d.facts }, cardSize: d.shape, card, video: [scene('Video', background(w.page), [])], music: { track: 'none', asset: null, volume: 0.7 }, createdAt: now, updatedAt: now,
  };
}
