import { stillAnim, uid, type Anim, type Background, type El, type FactKey, type OrnamentEl, type OrnamentKind, type Scene, type ShapeEl, type Size, type TextEl } from '../engine/types';

/** Short constructors shared by the offline designer, the AI normaliser and the editor's "add" buttons. */
const base = (name: string, x: number, y: number, w: number, h: number) =>
  ({ id: uid(), name, x, y, w, h, rotation: 0, opacity: 1, locked: false, hidden: false, anim: stillAnim() });

export const text = (value: string, x: number, y: number, w: number, h: number, more: Partial<TextEl> = {}): TextEl => ({
  ...base(more.bind ?? 'text', x, y, w, h), type: 'text', text: value, bind: null, font: 'poppins', size: 60, bold: false, italic: false,
  color: '#222222', align: 'center', lineHeight: 1.2, letterSpacing: 0, uppercase: false, shadow: false, ...more,
});
export const ornament = (kind: OrnamentKind, x: number, y: number, w: number, h: number, colors: [string, string, string], more: Partial<OrnamentEl> = {}): OrnamentEl =>
  ({ ...base(kind.replace('-', ' '), x, y, w, h), type: 'ornament', kind, colors, flipX: false, flipY: false, ...more });
export const shape = (kind: ShapeEl['shape'], x: number, y: number, w: number, h: number, more: Partial<ShapeEl> = {}): ShapeEl =>
  ({ ...base(kind, x, y, w, h), type: 'shape', shape: kind, fill: '#cccccc', stroke: null, strokeWidth: 0, radius: 0, ...more });
export const anim = (enter: Anim['enter'], delay = 0, loop: Anim['loop'] = 'none', duration = 0.9): Anim => ({ enter, delay, duration, loop });
export const background = (a: string, b = a, more: Partial<Background> = {}): Background =>
  ({ kind: a === b ? 'solid' : 'linear', colors: [a, b], angle: 180, pattern: 'none', patternColor: '#ffffff', patternOpacity: 0.1, asset: null, assetType: 'image', veil: 0, ...more });
export const scene = (name: string, bg: Background, elements: El[], more: Partial<Scene> = {}): Scene =>
  ({ id: uid(), name, duration: 4.5, transition: 'fade', background: bg, effect: 'none', effectColor: '#ffffff', elements, ...more });

export interface Block { bind?: FactKey; text?: string; h: number; more: Partial<TextEl>; gap?: number; inset?: number; divider?: [string, string, string] }

/** Stacks blocks down a region, sharing out the height so any mix of lines fills it evenly. */
export function stack(region: { x: number; y: number; w: number; h: number }, blocks: Block[], delay = 0.4): El[] {
  const need = blocks.reduce((s, b, i) => s + b.h + (i ? b.gap ?? 18 : 0), 0);
  const k = Math.min(1, region.h / need), air = Math.min(blocks.length > 1 ? (region.h - need * k) / (blocks.length + 1) : 0, 46);
  let y = region.y + (region.h - need * k - air * (blocks.length - 1)) / 2;
  return blocks.map((b, i) => {
    if (i) y += (b.gap ?? 18) * k + air;
    const h = b.h * k, inset = b.inset ?? 0, x = region.x + inset, w = region.w - inset * 2, a = anim('rise', delay + i * 0.35);
    const el = b.divider ? ornament('divider', x, y, w, h, b.divider, { anim: anim('fade', delay + i * 0.35) }) : text(b.text ?? '', x, y, w, h, { bind: b.bind ?? null, anim: a, ...b.more, ...(b.more.size ? { size: b.more.size } : {}) });
    y += h;
    return el;
  });
}

/** Moves a card design to another shape: positions follow the page, art keeps its proportions. */
export function resizeScene(s: Scene, from: Size, to: Size): Scene {
  const rx = to.w / from.w, ry = to.h / from.h, k = Math.min(1, rx, ry);
  return {
    ...s,
    elements: s.elements.map((el) => {
      // Page-sized panels and all text boxes stretch with the page; other art scales evenly.
      const tall = el.type === 'text' || el.h > from.h * 0.6, wide = tall || el.w > from.w * 0.9;
      const h = tall ? el.h * ry : el.h * k, w = wide ? el.w * rx : el.w * k;
      // Art resting on an edge of the page stays on that edge.
      const along = (at: number, was: number, now: number, page: number, next: number, stretched: boolean) =>
        !stretched && at <= 4 ? at * k : !stretched && at + was >= page - 4 ? next - now + (at + was - page) * k : ((at + was / 2) * next) / page - now / 2;
      return { ...el, x: along(el.x, el.w, w, from.w, to.w, wide), y: along(el.y, el.h, h, from.h, to.h, tall), w, h };
    }),
  };
}
