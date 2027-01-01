import { describe, expect, it } from 'vitest';
import { cardOf, DESIGNS, find, startProject, swatchOf } from '@/features/catalog';
import { GROUPS } from '@/features/catalog/occasions';
import { checkCard } from '@/features/finish/check';
import { missingFacts } from '@/features/studio/design/brief';
import { matchDesigns } from '@/features/studio/design/match';
import { contrast } from '@/features/studio/design/normalise';
import { FONTS } from '@/features/studio/engine/fonts';
import { cardSize, type TextEl } from '@/features/studio/engine/types';

const all = DESIGNS.flatMap((d) => d.ways.map((w, i) => ({ d, w, i, card: cardOf(d, i), name: `${d.slug}/${w.name}` })));
const texts = (els: { type: string }[]) => els.filter((e): e is TextEl => e.type === 'text');

describe('the catalogue', () => {
  it('has at least three designs on every shelf, and only shelves that exist', () => {
    const ids = GROUPS.flatMap((g) => g.items.map((o) => o.id));
    for (const id of ids) expect(find([id], {}).length, id).toBeGreaterThanOrEqual(3);
    for (const d of DESIGNS) for (const f of d.for) expect(ids, d.slug).toContain(f);
  });
  it('gives every design its own address and three versions that look different', () => {
    expect(new Set(DESIGNS.map((d) => d.slug)).size).toBe(DESIGNS.length);
    for (const d of DESIGNS) expect(new Set(d.ways.map((_, i) => swatchOf(d, i))).size, d.slug).toBe(3);
  });
  it('never shows a sample date with the wrong weekday', () => {
    for (const d of DESIGNS) {
      const m = /^(\w+day), (\w+ \d+, \d{4})$/.exec(d.facts.date);
      if (m) expect(new Date(`${m[2]} UTC`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }), d.slug).toBe(m[1]);
    }
  });
  it('uses fonts we ship, keeps upright words on the page and readable on plain paper', () => {
    const known = new Set(FONTS.map((f) => f.id));
    for (const { d, card, name } of all) {
      const size = cardSize({ cardSize: d.shape });
      for (const t of texts(card.elements)) {
        expect(known.has(t.font), `${name} ${t.font}`).toBe(true);
        if (t.rotation || t.size >= 400) continue;
        expect(t.x, `${name} ${t.name}`).toBeGreaterThanOrEqual(0); expect(t.x + t.w, `${name} ${t.name}`).toBeLessThanOrEqual(size.w);
        // Where nothing lies under the words, the paper is what they must stand out from.
        const bare = !card.background.asset && !card.elements.some((e) => e.type !== 'text' && !(e.type === 'shape' && !e.fill) && e.x < t.x + t.w && e.x + e.w > t.x && e.y < t.y + t.h && e.y + e.h > t.y);
        if (bare) expect(contrast(t.color, card.background.colors[0]), `${name} ${t.name} ${t.color}`).toBeGreaterThan(2.9);
      }
    }
  });
  it('shows every sample detail it asks a person to fill in', () => {
    for (const d of DESIGNS) expect(missingFacts(startProject(d)), d.slug).toEqual([]);
  });
});

describe('finding a design', () => {
  it('understands everyday words', () => {
    for (const [q, slug] of [['dinosaurs', 'dino-stomp'], ['invitation for a rocket party', 'rocket-day']]) expect(find(null, { q }).map((h) => h.design.slug), q).toContain(slug);
    expect(find(null, { q: 'xmas' }).length).toBeGreaterThan(2);
    expect(find(null, { q: 'party' }).length).toBeGreaterThan(5);
    expect(find(null, { q: 'zzzz' })).toEqual([]);
  });
  it('opens on the version whose colour was asked for', () => {
    const hits = find(null, { hue: 'navy' });
    expect(hits.length).toBeGreaterThan(2);
    expect(hits.some((h) => h.way > 0)).toBe(true);
  });
  it('picks three different cards for a sentence and writes the details on them', () => {
    const three = matchDesigns('Zoe turns 7 on May 9, 2027 at 2 pm at Elm Park Pavilion. She loves dinosaurs.');
    expect(three).toHaveLength(3); expect(new Set(three.map((p) => p.from)).size).toBe(3);
    expect(three[0].from).toBe('dino-stomp');
    for (const p of three) expect(p.facts).toMatchObject({ names: expect.stringContaining('Zoe'), date: 'Sunday, May 9, 2027' });
  });
});

describe('describing an event', () => {
  const offered = (brief: string) => new Set(Array.from({ length: 30 }, (_, round) => matchDesigns(brief, {}, round)).flat().map((p) => p.from));
  it('keeps designs whose own words would be wrong for the event out of the results', () => {
    const july = offered('Anna and Tom get married on July 10, 2027 at Rosewood Barn'), dad = offered('My dad turns 50 on May 8, 2027 at our house');
    expect(july.size).toBeGreaterThan(9); expect(dad.size).toBeGreaterThan(9);
    for (const slug of ['winter-vows', 'two-seats-together', 'after-dark', 'pine-and-berry']) expect(july, slug).not.toContain(slug);
    expect(dad).not.toContain('act-natural');
    expect(offered('A surprise party for my dad, he turns 50 on May 8, 2027')).toContain('act-natural');
    expect(offered('A snowy winter wedding for Anna and Tom on January 9, 2027')).toContain('winter-vows');
  });
  it('knows a wedding when nobody says the word', () => {
    for (const brief of ['Anna and Tom are getting married on July 10, 2027', 'Priya and Sam tie the knot on May 8, 2027']) for (const p of matchDesigns(brief)) { expect(p.facts.title, brief).toMatch(/wedding/i); expect(DESIGNS.find((d) => d.slug === p.from)!.for, brief).toContain('wedding'); }
  });
  it('never leaves a line about a birthday on another kind of card', () => {
    for (let r = 0; r < 12; r++) for (const p of matchDesigns('Baby shower for Lena on May 8, 2027 at 2 pm', {}, r)) expect(p.facts.blessing, p.from).not.toMatch(/birthday/i);
  });
  it('finds the new art by the words people use for it', () => {
    for (const [q, slug] of [['football birthday', 'kick-off'], ['strawberry', 'berry-sweet'], ['excavator', 'dig-this'], ['mountain wedding', 'above-the-treeline'], ['game birthday', 'level-up'], ['wildflowers', 'wildflower-meadow'], ['bees', 'happy-bee-day'], ['surprise', 'act-natural'], ['travel', 'two-seats-together'], ['moon', 'written-in-the-stars']]) expect(find(null, { q }).map((h) => h.design.slug), q).toContain(slug);
  });
});

describe('before sending', () => {
  it('points out sample details that were left in place, and only those', () => {
    const p = startProject(DESIGNS.find((d) => d.slug === 'under-the-arch')!);
    expect(checkCard(p)).toMatchObject({ sample: ['names', 'date', 'venue'], missing: [], photo: true });
    p.facts.names = 'Priya & Sam'; p.facts.venue = '';
    expect(checkCard(p)).toMatchObject({ sample: ['date'], missing: expect.arrayContaining(['venue']) });
  });
  it('gives each person a copy: changing one leaves the shop window alone', () => {
    const d = DESIGNS[0], p = startProject(d);
    p.card.elements[0].x = 999; p.facts.names = 'X';
    expect(cardOf(d).elements[0].x).not.toBe(999); expect(d.facts.names).not.toBe('X');
  });
});
