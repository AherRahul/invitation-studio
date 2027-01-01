import { CARD_SIZES, cardSize, type Project, type Size } from '../studio/engine/types';

/** Where cards sit on a sheet of paper. Shared by the PDF and the print button, in inches. */
export type Paper = 'letter' | 'a4' | 'card';
export const PAPERS: Record<Exclude<Paper, 'card'>, { w: number; h: number; name: string }> = { letter: { w: 8.5, h: 11, name: 'US Letter' }, a4: { w: 8.27, h: 11.69, name: 'A4' } };
export interface Plan { page: Size; card: Size; at: { x: number; y: number }[] }

/** The finished size of a card. An uploaded one is printed as large as a 5 x 7 allows. */
export function inches(p: Pick<Project, 'cardSize' | 'customSize'>): Size {
  if (p.cardSize !== 'custom') { const [w, h] = CARD_SIZES[p.cardSize].inch; return { w, h }; }
  const s = cardSize(p), k = Math.min(7 / Math.max(s.w, s.h), 5 / Math.min(s.w, s.h));
  return { w: s.w * k, h: s.h * k };
}

/** Null when that many cards do not fit at full size with a quarter inch to spare for the printer's margin. */
export function plan(card: Size, paper: Paper, two: boolean): Plan | null {
  if (paper === 'card') return two ? null : { page: card, card, at: [{ x: 0, y: 0 }] };
  const { w, h } = PAPERS[paper], n = two ? 2 : 1, tries: Plan[] = [];
  for (const page of [{ w, h }, { w: h, h: w }]) for (const across of two ? [true, false] : [true]) {
    const cols = across ? n : 1, rows = across ? 1 : n, W = card.w * cols, H = card.h * rows;
    if (W > page.w - 0.4 || H > page.h - 0.4) continue;
    // The two touch, so one cut separates them.
    const x0 = (page.w - W) / 2, y0 = (page.h - H) / 2;
    tries.push({ page, card, at: Array.from({ length: n }, (_, i) => ({ x: x0 + (across ? i * card.w : 0), y: y0 + (across ? 0 : i * card.h) })) });
  }
  // The turn of the paper that leaves the most even border.
  return tries.sort((a, b) => edge(b) - edge(a))[0] ?? null;
}
const edge = (p: Plan) => Math.min(...p.at.flatMap((a) => [a.x, a.y]));

/** Short lines just outside each corner that show where to cut. They never touch the card. */
export function cuts({ page, card, at }: Plan): [number, number, number, number][] {
  const xs = [...new Set(at.flatMap((a) => [a.x, a.x + card.w]))], ys = [...new Set(at.flatMap((a) => [a.y, a.y + card.h]))];
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), gap = 0.06, len = (space: number) => Math.min(0.3, space - gap - 0.05);
  const v = len(Math.min(y0, page.h - y1)), h = len(Math.min(x0, page.w - x1)), out: [number, number, number, number][] = [];
  if (v > 0.03) for (const x of xs) out.push([x, y0 - gap - v, x, y0 - gap], [x, y1 + gap, x, y1 + gap + v]);
  if (h > 0.03) for (const y of ys) out.push([x0 - gap - h, y, x0 - gap, y], [x1 + gap, y, x1 + gap + h, y]);
  return out;
}
