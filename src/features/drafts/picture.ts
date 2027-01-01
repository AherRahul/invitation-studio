import { drawCard } from '../catalog';
import type { Design } from '../catalog/kit';
import { loadFonts } from '../studio/engine/fonts';
import { drawScene } from '../studio/engine/render';
import { CARD_SIZES } from '../studio/engine/types';

/** The three colorways side by side as one JPEG, in base64. This is what Claude looks at. */
export async function pictureOf(d: Design): Promise<string> {
  const size = CARD_SIZES[d.shape], w = d.shape === 'seven5' ? 620 : 500, k = w / size.w, gap = 16, cards = d.ways.map((_, i) => drawCard(d, i));
  await loadFonts(cards.flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' ? [e.font] : []))));
  const c = document.createElement('canvas'); c.width = cards.length * (w + gap) + gap; c.height = Math.round(size.h * k) + gap * 2;
  const x = c.getContext('2d')!; x.fillStyle = '#8b8b8b'; x.fillRect(0, 0, c.width, c.height);
  cards.forEach((s, i) => { x.save(); x.translate(gap + i * (w + gap), gap); x.scale(k, k); x.beginPath(); x.rect(0, 0, size.w, size.h); x.clip(); drawScene(x, s, size, null, { facts: d.facts, asset: () => null, placeholders: true }); x.restore(); });
  return c.toDataURL('image/jpeg', 0.9).split(',')[1];
}
