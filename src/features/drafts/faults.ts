import { drawCard, swatchOf } from '../catalog';
import type { Design } from '../catalog/kit';
import { contrast } from '../studio/design/normalise';
import { CARD_SIZES } from '../studio/engine/types';

const hexOk = (c: string) => /^#[0-9a-f]{6}$/i.test(c);

/** The same rules the catalogue's tests hold every design to, told in words Claude and a person can act on. */
export function faultsOf(d: Design): string[] {
  const out: string[] = [], size = CARD_SIZES[d.shape];
  if (d.ways.length !== 3) return ['It needs exactly three colorways.'];
  for (const w of d.ways) if (![w.page, w.ink, w.a, w.b, w.d, w.soft].every(hexOk)) return [`${w.name} has a color that is not #rrggbb.`];
  if (!d.for.length) out.push('It has no occasion.');
  if (new Set(d.ways.map((_, i) => swatchOf(d, i))).size < 3) out.push('Two colorways look the same.');
  if (!/^\w+day, \w+ \d+, \d{4}$/.test(d.facts.date)) out.push('The date is not a real day written as YYYY-MM-DD.');
  d.ways.forEach((w, i) => {
    const card = drawCard(d, i), bound = new Set(card.elements.flatMap((e) => (e.type === 'text' && e.bind ? [e.bind] : [])));
    if (!i) {
      for (const k of ['names', 'date', 'venue'] as const) if (!bound.has(k)) out.push(`The ${k} are not shown on the card.`);
      for (const k of bound) if (!d.facts[k].trim()) out.push(`The sample has no ${k}, but the card shows it.`);
    }
    for (const e of card.elements) {
      if (e.type !== 'text' || e.rotation || e.size >= 400) continue;
      if (!i && e.x + e.w > size.w) out.push(`${e.name} runs off the page.`);
      // Where nothing lies under the words, the paper is what they must stand out from.
      const bare = card.background.kind === 'solid' && !card.elements.some((o) => o.type !== 'text' && !(o.type === 'shape' && !o.fill) && o.x < e.x + e.w && o.x + o.w > e.x && o.y < e.y + e.h && o.y + o.h > e.y);
      if (bare && contrast(e.color, card.background.colors[0]) <= 2.9) out.push(`${e.name} is too faint in ${w.name}.`);
    }
  });
  return [...new Set(out)];
}
