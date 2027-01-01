import { rng } from './motion';
import type { Size } from './types';

/** Shiny fills for lettering, and the drawn stand-in for a photo nobody has added yet. */
type Ctx = CanvasRenderingContext2D;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Moves a colour towards white (k > 0) or black (k < 0). */
export const shade = (hex: string, k: number) => `#${channels(hex).map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0')).join('')}`;

/** Folded-metal look: light and dark bands of one colour running across the words. */
export function foil(ctx: Ctx, color: string, w: number, h: number): CanvasGradient {
  const g = ctx.createLinearGradient(0, 0, w, h * 0.7 + w * 0.12);
  const bands: [number, number][] = [[0, -0.18], [0.14, 0.42], [0.28, -0.08], [0.43, -0.3], [0.56, 0.55], [0.68, 0.02], [0.82, -0.24], [0.93, 0.36], [1, -0.1]];
  for (const [at, k] of bands) g.addColorStop(at, shade(color, k));
  return g;
}

const tiles = new Map<string, HTMLCanvasElement>();
/** Speckled fill. The tile is fixed by its colour, so the same card always sparkles the same way. */
export function glitter(ctx: Ctx, color: string): CanvasPattern | string {
  let tile = tiles.get(color);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = tile.height = 240;
    const c = tile.getContext('2d')!, r = rng(77);
    c.fillStyle = shade(color, -0.12); c.fillRect(0, 0, 240, 240);
    for (let i = 0; i < 9000; i++) { c.fillStyle = shade(color, r() * 1.35 - 0.55 > 0.62 ? 0.95 : r() * 1.1 - 0.5); const k = 1 + r() * 2.4; c.fillRect(r() * 240, r() * 240, k, k); }
    if (tiles.size > 30) tiles.clear();
    tiles.set(color, tile);
  }
  return ctx.createPattern(tile, 'repeat') ?? color;
}

/** Quiet hills at dusk. Stands in for a photo so a design never shows an empty hole. */
export function photoStandIn(ctx: Ctx, { w, h }: Size, label: boolean) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f7dcc6'); g.addColorStop(0.55, '#eeb9a2'); g.addColorStop(1, '#c98f8b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff3e2'; ctx.beginPath(); ctx.arc(w * 0.68, h * 0.36, Math.min(w, h) * 0.11, 0, 7); ctx.fill();
  for (const [y, a, k, col] of [[0.62, 0.05, 1.1, '#c08a93'], [0.72, 0.07, 1.7, '#96697f'], [0.84, 0.05, 2.3, '#6d4c68']] as const) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h);
    for (let i = 0; i <= 40; i++) ctx.lineTo((w * i) / 40, h * (y + Math.sin((i / 40) * 6.3 * k + y * 20) * a));
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  }
  if (!label) return;
  const s = Math.min(w, h) * 0.075;
  ctx.font = `700 ${s}px "Poppins", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
  const tw = ctx.measureText('Your photo').width + s * 1.6;
  ctx.fillStyle = '#ffffffe6'; ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, h * 0.24 - s, tw, s * 2, s); ctx.fill();
  ctx.fillStyle = '#4a3350'; ctx.fillText('Your photo', w / 2, h * 0.24 + s * 0.06);
}
