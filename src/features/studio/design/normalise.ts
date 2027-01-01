import { WITH_VIDEO } from '../scope';
import { CARD_SIZES, VIDEO_SIZE, uid, type El, type Facts, type Lang, type Project, type Scene, type Size, type TextEl } from '../engine/types';
import { background, ornament, scene, shape, text } from './build';
import type { AiDesign, AiElement, AiScene } from './schema';

/**
 * Turns the model's answer into a safe document. The schema guarantees the fields exist; this
 * guarantees they are usable: on the page, readable, and never overlapping.
 */
const num = (n: number, lo: number, hi: number, fallback = lo) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback);
export const hex = (s: string | undefined, fallback: string) => (s && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s) ? s : s && /^#[0-9a-f]{3}$/i.test(s) ? `#${[...s.slice(1)].map((c) => c + c).join('')}` : fallback);

export function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(color.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** Colours a text box may sit on: the topmost solid panel behind its centre, else the page. */
function behind(s: Scene, index: number): string[] {
  const el = s.elements[index], cx = el.x + el.w / 2, cy = el.y + el.h / 2;
  for (let i = index - 1; i >= 0; i--) {
    const e = s.elements[i];
    if (e.hidden || e.opacity < 0.7 || cx < e.x || cx > e.x + e.w || cy < e.y || cy > e.y + e.h) continue;
    if (e.type === 'shape' && e.fill && e.shape !== 'line') return [e.fill];
    if (e.type === 'ornament' && (e.kind === 'arch' || e.kind === 'scallop' || e.kind === 'ticket' || e.kind === 'burst')) return [e.colors[0]];
    // Bands of several colours: no single one to measure against, so the designer's choice stands.
    if (e.type === 'ornament' && (e.kind === 'waves' || e.kind === 'sun' || e.kind === 'mountains')) return [];
  }
  return s.background.kind === 'solid' ? [s.background.colors[0]] : s.background.colors;
}

export function fixContrast(s: Scene, palette: string[]): Scene {
  const elements = s.elements.map((el, i): El => {
    // A giant letter behind the words is decoration: made strong, it would bury them.
    if (el.type !== 'text' || (!el.bind && el.size >= 400)) return el;
    const on = behind(s, i), worst = (c: string) => Math.min(...on.map((o) => contrast(c, o)));
    // Large display type is held to 3:1, small print to 4.5:1 (WCAG AA). A numeral as big as the page reads well before that.
    const need = el.size >= 400 ? 2.4 : el.size >= 60 ? 3 : 4.5;
    if (worst(el.color) >= need) return el;
    const pick = [...palette, '#ffffff', '#1a1a1a'].sort((p, q) => worst(q) - worst(p));
    // Prefer a palette colour that passes over plain black or white.
    return { ...el, color: palette.find((c) => worst(c) >= need) ?? pick[0] };
  });
  return { ...s, elements };
}

/** Where two text boxes overlap, the boundary moves to the middle. Text shrinks to its box, so no words collide. */
export function separateText(s: Scene): Scene {
  const elements = s.elements.map((e) => ({ ...e }));
  const texts = elements.filter((e): e is TextEl => e.type === 'text' && !e.hidden && Math.abs(e.rotation) < 5).sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2));
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j], over = a.y + a.h - b.y;
    if (over <= 0 || a.x + a.w <= b.x || b.x + b.w <= a.x) continue;
    // Meet between the two centres, never past either, so both keep a usable height.
    const mid = Math.min(b.y + b.h - 24, Math.max(a.y + 24, a.y + a.h - over / 2)), bottom = b.y + b.h;
    a.h = Math.max(20, mid - 4 - a.y);
    b.y = mid + 4; b.h = Math.max(20, bottom - b.y);
  }
  return { ...s, elements };
}

function element(e: AiElement, size: Size, palette: string[], assets: Set<string>): El | null {
  const isText = e.type === 'text', c = (i: number) => palette[i % palette.length] ?? '#888888';
  let w = num(e.w, 8, size.w * (isText ? 1 : 2.2), 200), h = num(e.h, isText ? 24 : 2, size.h * (isText ? 0.6 : 1.4), 100);
  if (isText) w = Math.min(w, size.w - 96);
  // Words stay inside a safe margin. Art may bleed off the edge but some of it must be visible.
  const x = isText ? num(e.x, 48, size.w - 48 - w) : num(e.x, -w * 0.75, size.w - w * 0.25);
  const y = isText ? num(e.y, 48, size.h - 48 - h) : num(e.y, -h * 0.75, size.h - h * 0.25);
  if (e.type === 'shape' && e.shape === 'line') h = Math.max(h, 8);
  const more = { rotation: num(e.rotation, -180, 180, 0), opacity: num(e.opacity, 0.05, 1, 1), anim: { enter: e.enter, delay: num(e.delay, 0, 4), duration: 0.9, loop: e.loop } };
  if (e.type === 'text') {
    if (e.bind === 'none' && !e.text.trim()) return null;
    return text(e.text, x, y, w, h, { ...more, bind: e.bind === 'none' ? null : e.bind, name: e.bind === 'none' ? e.text.slice(0, 24) : e.bind, font: e.font, size: num(e.size, 20, 320, 48), bold: e.bold, italic: e.italic, color: hex(e.color, '#222222').slice(0, 7), align: e.align, lineHeight: num(e.lineHeight, 0.85, 2, 1.2), letterSpacing: num(e.letterSpacing, -4, 24, 0), uppercase: e.uppercase, finish: e.finish });
  }
  if (e.type === 'ornament') return ornament(e.kind, x, y, w, h, [hex(e.colors[0], c(0)), hex(e.colors[1], c(1)), hex(e.colors[2], c(2))], { ...more, flipX: e.flipX, flipY: e.flipY });
  if (e.type === 'image') return assets.has(e.asset) ? { ...shape('rect', x, y, w, h, more), type: 'image', name: 'photo', asset: e.asset, mask: e.mask, fit: 'cover', flipX: false } as El : null;
  const fill = e.fill === 'none' || !e.fill ? null : hex(e.fill, c(0)), stroke = e.stroke === 'none' || !e.stroke ? null : hex(e.stroke, c(1));
  return fill || stroke ? shape(e.shape, x, y, w, h, { ...more, fill, stroke, strokeWidth: num(e.strokeWidth, 0, 60), radius: num(e.radius, 0, 540) }) : null;
}

export function normaliseScene(s: AiScene, size: Size, palette: string[], assets = new Set<string>()): Scene {
  const a = hex(s.background.colors[0], '#ffffff').slice(0, 7), b = hex(s.background.colors[1], a).slice(0, 7);
  const made = scene(s.name.slice(0, 40) || 'Scene', background(a, b, { kind: s.background.kind, angle: num(s.background.angle, 0, 360, 180), pattern: s.background.pattern, patternColor: hex(s.background.patternColor, '#ffffff'), patternOpacity: num(s.background.patternOpacity, 0, 0.4) }),
    s.elements.slice(0, 40).map((e) => element(e, size, palette, assets)).filter((e): e is El => !!e),
    { duration: num(s.duration, 2, 12, 4.5), transition: s.transition, effect: s.effect, effectColor: hex(s.effectColor, '#ffffff') });
  return fixContrast(separateText(made), palette);
}

const cleanPalette = (p: string[]) => { const ok = p.map((c) => hex(c, '')).filter(Boolean).map((c) => c.slice(0, 7)); return ok.length ? [...new Set(ok)].slice(0, 8) : ['#1a1a1a', '#ffffff']; };

export function normaliseDesign(d: AiDesign, brief: string, lang: Lang, given: Partial<Facts> = {}, video = WITH_VIDEO): Project {
  if (d.scenes.length < (video ? 2 : 1)) throw new Error('The design came back incomplete. Please try again.');
  const shape = video ? 'portrait' : 'five7';
  const palette = cleanPalette(d.palette), now = Date.now(), facts = { ...d.facts };
  // What the person typed in the details form is final; the model does not get to rephrase it.
  for (const [k, v] of Object.entries(given)) if (v?.trim()) facts[k as keyof Facts] = v.trim();
  return {
    version: 1, id: uid(), name: d.name.slice(0, 60), brief, lang, madeBy: 'claude', palette, artPrompt: d.artPrompt.slice(0, 600), facts, cardSize: shape,
    card: normaliseScene(d.scenes[0], CARD_SIZES[shape], palette),
    // The document always has a video page, so switching the video maker back on needs no migration.
    video: video ? d.scenes.slice(1, 7).map((s) => normaliseScene(s, VIDEO_SIZE, palette)) : [scene('Video', background(palette[0]), [])],
    music: { track: d.music as Project['music']['track'], asset: null, volume: 0.7 }, createdAt: now, updatedAt: now,
  };
}

/** Applies an AI edit to chosen scenes, keeping each scene's identity and any picture behind it. */
export function applyRevision(old: Scene[], next: AiScene[], size: Size, palette: string[]): Scene[] {
  if (next.length !== old.length) throw new Error('The change came back incomplete. Nothing was altered.');
  return next.map((s, i) => {
    const assets = new Set(old[i].elements.flatMap((e) => (e.type === 'image' ? [e.asset] : [])));
    const made = normaliseScene(s, size, palette, assets), bg = old[i].background;
    return { ...made, id: old[i].id, background: { ...made.background, asset: bg.asset, assetType: bg.assetType, veil: bg.veil } };
  });
}
