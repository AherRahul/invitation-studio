import { anim, background, ornament, shape, text } from '../studio/design/build';
import { FACT_KEYS, uid, type Background, type El, type FactKey, type Facts, type ImageEl, type Scene, type Size, type TextEl } from '../studio/engine/types';

/** What a catalogue design is made of, and the short words its layouts are written in. */
export type Shape = 'five7' | 'seven5' | 'square';

/** One colourway. `page` and `ink` are the paper and the lettering; a, b and d colour the art; `soft` is for panels. */
export interface Way { name: string; page: string; ink: string; a: string; b: string; d: string; soft: string }
export const way = (name: string, page: string, ink: string, a: string, b: string, d: string, soft = page): Way => ({ name, page, ink, a, b, d, soft });

export interface Drawn { bg: Background; els: El[]; effect?: Scene['effect']; glow?: string }
export interface Design {
  slug: string;
  name: string;
  about: string;
  /** Occasion ids from occasions.ts, most fitting first. */
  for: string[];
  themes: string[];
  shape: Shape;
  /** Has a space for the person's own photo. */
  photo?: boolean;
  /** Keeps moving, so it can also be saved as a GIF or a clip. */
  moving?: boolean;
  /** Set on designs written as data: see Recipe. */
  personal?: boolean;
  needs?: string[];
  ways: Way[];
  facts: Facts;
  draw: (k: Way) => Drawn;
}

export const facts = (f: Partial<Facts>): Facts => ({ ...(Object.fromEntries(FACT_KEYS.map((k) => [k, ''])) as Facts), ...f });
/** Written out from a real calendar date, so a sample never shows the wrong weekday. */
export const day = (y: number, m: number, d: number) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));

type Box = [x: number, y: number, w: number, h: number];
type More = Partial<TextEl>;
/** A line that follows one of the event details. */
export const fact = (bind: FactKey, b: Box, font: string, size: number, color: string, more: More = {}) => text('', ...b, { bind, font, size, color, ...more });
/** Fixed words that belong to the design. */
export const say = (words: string, b: Box, font: string, size: number, color: string, more: More = {}) => text(words, ...b, { font, size, color, name: words.slice(0, 24), ...more });
export const caps = (letterSpacing = 6): More => ({ uppercase: true, letterSpacing });
export const photo = (b: Box, mask: ImageEl['mask'] = 'none', rotation = 0): ImageEl => ({
  id: uid(), name: 'photo', x: b[0], y: b[1], w: b[2], h: b[3], rotation, opacity: 1, locked: false, hidden: false, anim: anim('fade'), type: 'image', asset: '', fit: 'cover', mask, flipX: false,
});
export const page = (k: Way, more: Partial<Background> = {}) => background(k.page, k.page, more);
export { background, ornament, shape };
export const panel = (b: Box, fill: string, radius = 0, more: { stroke?: string; strokeWidth?: number; opacity?: number } = {}) => shape('rect', ...b, { fill, radius, ...more });
export const rule = (b: Box, color: string, strokeWidth = 3) => shape('line', ...b, { fill: null, stroke: color, strokeWidth });
export const outline = (b: Box, color: string, strokeWidth = 3, radius = 0) => shape('rect', ...b, { fill: null, stroke: color, strokeWidth, radius });
/** A doorway: round on top, square at the foot. */
export const dome = (b: Box, fill: string | null, stroke: string | null = null, strokeWidth = 0) => shape('dome', ...b, { fill, stroke, strokeWidth });
/** Same decoration in several corners: 'tl', 'tr', 'bl', 'br'. */
export const corners = (kind: Parameters<typeof ornament>[0], where: string[], w: number, h: number, size: Size, c: [string, string, string], out = 24) =>
  where.map((q) => ornament(kind, q[1] === 'l' ? -out : size.w - w + out, q[0] === 't' ? -out : size.h - h + out, w, h, c, { flipX: q[1] === 'r', flipY: q[0] === 'b' }));

/** Turns a small group as one piece, like a photo and the card it is stuck on. */
export function tilt(els: El[], degrees: number): El[] {
  const x0 = Math.min(...els.map((e) => e.x)), y0 = Math.min(...els.map((e) => e.y)), cx = (x0 + Math.max(...els.map((e) => e.x + e.w))) / 2, cy = (y0 + Math.max(...els.map((e) => e.y + e.h))) / 2, q = (degrees * Math.PI) / 180;
  return els.map((e) => { const dx = e.x + e.w / 2 - cx, dy = e.y + e.h / 2 - cy; return { ...e, x: cx + dx * Math.cos(q) - dy * Math.sin(q) - e.w / 2, y: cy + dx * Math.sin(q) + dy * Math.cos(q) - e.h / 2, rotation: e.rotation + degrees }; });
}

export const P57: Size = { w: 1080, h: 1512 };
export const L75: Size = { w: 1512, h: 1080 };
export const SQ: Size = { w: 1080, h: 1080 };

/** Entrances for animated downloads: art settles first, then the words arrive in reading order. */
export function arrive(els: El[], size: Size): El[] {
  let i = 0;
  return els.map((e) => {
    if (e.type === 'text') return { ...e, anim: anim('rise', Math.min(2.6, 0.5 + i++ * 0.22)) };
    if (e.w * e.h > size.w * size.h * 0.5) return e;
    return { ...e, anim: anim(e.type === 'ornament' ? 'zoom' : 'fade', 0.1, 'none', 0.8) };
  });
}
