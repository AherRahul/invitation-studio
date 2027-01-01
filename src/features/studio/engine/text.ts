import { cssFont } from './fonts';
import type { TextEl } from './types';

const DEVANAGARI = /[\u0900-\u097F]/;
export const hasDevanagari = (s: string) => DEVANAGARI.test(s);

/** The one thing layout needs from a canvas. Kept narrow so tests can supply a fake. */
export type Measure = (text: string, font: string, spacing: number) => number;

export interface TextLayout { lines: string[]; size: number; lineHeight: number; spacing: number; height: number }

export function wrapLines(text: string, maxW: number, width: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    // Break on spaces only: splitting inside a Devanagari cluster would change the letters.
    for (const word of para.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && width(next) > maxW) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}

export const shownText = (el: TextEl, raw: string) => (el.uppercase ? raw.toUpperCase() : raw);

function layoutAt(el: TextEl, text: string, size: number, measure: Measure): TextLayout & { widest: number } {
  const deva = hasDevanagari(text);
  // Letter spacing pulls Devanagari conjuncts and the top line apart, so it is never applied there.
  const spacing = deva ? 0 : el.letterSpacing * (size / el.size);
  const lineHeight = Math.max(el.lineHeight, deva ? 1.35 : 0.9);
  const font = cssFont(el.font, size, el.bold, el.italic);
  const width = (s: string) => measure(s, font, spacing);
  const lines = wrapLines(text, el.w, width);
  return { lines, size, lineHeight, spacing, height: lines.length * size * lineHeight, widest: Math.max(...lines.map(width)) };
}

/** Largest size up to el.size at which every line fits the box. Text can therefore never overflow. */
export function layoutText(el: TextEl, raw: string, measure: Measure): TextLayout {
  const text = shownText(el, raw);
  const fits = (l: ReturnType<typeof layoutAt>) => l.height <= el.h + 1 && l.widest <= el.w + 1;
  let best = layoutAt(el, text, el.size, measure);
  if (fits(best)) return best;
  let lo = 8, hi = el.size;
  best = layoutAt(el, text, lo, measure);
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    const trial = layoutAt(el, text, mid, measure);
    if (fits(trial)) { best = trial; lo = mid; } else hi = mid;
  }
  return best;
}

/** Height the text would need at its full wanted size. Used to grow a box while someone types. */
export const naturalHeight = (el: TextEl, raw: string, measure: Measure) =>
  layoutAt(el, shownText(el, raw), el.size, measure).height;

export function canvasMeasure(ctx: CanvasRenderingContext2D): Measure {
  return (text, font, spacing) => {
    ctx.font = font;
    ctx.letterSpacing = `${spacing}px`;
    return ctx.measureText(text).width;
  };
}
