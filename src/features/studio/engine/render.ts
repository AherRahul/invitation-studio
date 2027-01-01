import { foil, glitter, photoStandIn } from './finish';
import { cssFont } from './fonts';
import { poseAt, rng } from './motion';
import { archPath, clear, drawOrnament, heart, petal, star } from './ornaments';
import { canvasMeasure, layoutText, type TextLayout } from './text';
import type { Background, El, Facts, ImageEl, Scene, Size, TextEl } from './types';

/**
 * The only drawing code in the app. Editor, thumbnails, PNG and MP4 all call drawScene, so what
 * someone edits is exactly what they send.
 */
type Ctx = CanvasRenderingContext2D;
export type Drawable = CanvasImageSource & { width?: number; height?: number };
export interface DrawEnv {
  facts: Facts;
  /** Returns the picture, or the clip's frame at time t, or null while it is still loading. */
  asset: (id: string, t: number) => Drawable | null;
  /** Element being typed into: hidden here because a real text box covers it. */
  skip?: string | null;
  /** true, for the editor: a faint prompt where a detail is still missing. 'photo': only empty photo spaces say so. Never set for what a guest or a printer gets. */
  placeholders?: boolean | 'photo';
}

export const textOf = (el: TextEl, facts: Facts) => (el.bind ? facts[el.bind] : el.text);

// Fitting text costs many measurements and most frames repeat the last one, so results are kept.
const layouts = new Map<string, TextLayout>();
export const clearTextCache = () => layouts.clear();
export function textLayout(ctx: Ctx, el: TextEl, raw: string): TextLayout {
  const key = [raw, el.font, el.size, el.bold, el.italic, el.w, el.h, el.lineHeight, el.letterSpacing, el.uppercase].join('|');
  let hit = layouts.get(key);
  if (!hit) {
    if (layouts.size > 600) layouts.clear();
    layouts.set(key, (hit = layoutText(el, raw, canvasMeasure(ctx))));
  }
  return hit;
}

const sizeOf = (img: Drawable) =>
  img instanceof HTMLVideoElement ? [img.videoWidth, img.videoHeight] : [Number(img.width) || 1, Number(img.height) || 1];

function drawFitted(ctx: Ctx, img: Drawable, w: number, h: number, fit: 'cover' | 'contain', zoom = 1, fx = 0, fy = 0) {
  const [iw, ih] = sizeOf(img);
  if (!iw || !ih) return;
  const k = (fit === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih)) * zoom, x = (w - iw * k) / 2, y = (h - ih * k) / 2;
  // The focus slides only as far as the picture reaches past the frame, so no edge ever shows.
  ctx.drawImage(img, x + Math.min(0, x) * fx, y + Math.min(0, y) * fy, iw * k, ih * k);
}

/** Doorway outline: round on top, square at the foot. */
function domePath(ctx: Ctx, w: number, h: number) { const r = Math.min(w / 2, h); ctx.moveTo(0, h); ctx.lineTo(0, r); ctx.ellipse(w / 2, r, w / 2, r, 0, Math.PI, 0); ctx.lineTo(w, h); ctx.closePath(); }

function drawPattern(ctx: Ctx, bg: Background, { w, h }: Size) {
  if (bg.pattern === 'none' || bg.patternOpacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= bg.patternOpacity;
  ctx.fillStyle = ctx.strokeStyle = bg.patternColor;
  if (bg.pattern === 'dots') {
    for (let y = 0, r = 0; y < h + 36; y += 36, r++) for (let x = r % 2 ? 18 : 0; x < w + 36; x += 36) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
  } else if (bg.pattern === 'buti') {
    for (let y = 40, r = 0; y < h + 90; y += 90, r++) for (let x = r % 2 ? 100 : 40; x < w + 120; x += 120) for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate((i - 2) * 0.55); petal(ctx, 27, 7); ctx.fill(); ctx.restore();
    }
  } else if (bg.pattern === 'jaali') {
    ctx.lineWidth = 2;
    for (let y = 0; y < h + 72; y += 72) for (let x = 0; x < w + 72; x += 72) { ctx.beginPath(); ctx.arc(x, y, 50, 0, Math.PI * 2); ctx.stroke(); }
  } else if (bg.pattern === 'stripes') {
    for (let x = 0; x < w; x += 72) ctx.fillRect(x, 0, 36, h);
  } else if (bg.pattern === 'gingham') {
    // Two see-through bands crossing: where they overlap the colour doubles, as in woven cloth.
    for (let x = 0; x < w; x += 108) ctx.fillRect(x, 0, 54, h);
    for (let y = 0; y < h; y += 108) ctx.fillRect(0, y, w, 54);
  } else if (bg.pattern === 'check') {
    const k = w / 10;
    for (let y = 0; y * k < h; y++) for (let x = y % 2; x < 10; x += 2) ctx.fillRect(x * k, y * k, k, k);
  } else if (bg.pattern === 'rays') {
    const R = Math.hypot(w, h), n = 18;
    for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.42); ctx.arc(w / 2, h * 0.42, R, q, q + Math.PI / n); ctx.closePath(); ctx.fill(); }
  } else {
    const r = rng(99);
    for (let i = 0; i < 5000; i++) ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
  ctx.restore();
}

/** Paper and pattern never move, so an animation paints them once and copies them for every other frame. */
let paper: { key: string; canvas: HTMLCanvasElement } | null = null;
function drawBackground(ctx: Ctx, bg: Background, size: Size, t: number | null, env: DrawEnv) {
  if (t === null || bg.asset || bg.pattern === 'none') return paintBackground(ctx, bg, size, t, env);
  const k = ctx.getTransform().a, key = JSON.stringify([bg, size, k]);
  if (paper?.key !== key) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(size.w * k); canvas.height = Math.ceil(size.h * k);
    const c = canvas.getContext('2d')!;
    c.scale(k, k); paintBackground(c, bg, size, t, env);
    paper = { key, canvas };
  }
  ctx.drawImage(paper.canvas, 0, 0, paper.canvas.width / k, paper.canvas.height / k);
}

function paintBackground(ctx: Ctx, bg: Background, size: Size, t: number | null, env: DrawEnv) {
  const { w, h } = size;
  if (bg.kind === 'solid') ctx.fillStyle = bg.colors[0];
  else {
    const q = ((bg.angle - 90) * Math.PI) / 180, r = Math.abs((w / 2) * Math.cos(q)) + Math.abs((h / 2) * Math.sin(q));
    const g = bg.kind === 'radial'
      ? ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.hypot(w, h) * 0.55)
      : ctx.createLinearGradient(w / 2 - Math.cos(q) * r, h / 2 - Math.sin(q) * r, w / 2 + Math.cos(q) * r, h / 2 + Math.sin(q) * r);
    g.addColorStop(0, bg.colors[0]); g.addColorStop(1, bg.colors[1]);
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, w, h);
  const img = bg.asset ? env.asset(bg.asset, t ?? 0) : null;
  if (img) {
    ctx.save();
    // A still picture drifts closer very slowly in a video; a clip already moves.
    const k = t !== null && bg.assetType === 'image' ? 1 + Math.min(t, 20) * 0.008 : 1;
    ctx.translate(w / 2, h / 2); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
    drawFitted(ctx, img, w, h, 'cover');
    ctx.restore();
    if (bg.veil > 0) { ctx.save(); ctx.globalAlpha *= bg.veil; ctx.fillStyle = bg.colors[0]; ctx.fillRect(0, 0, w, h); ctx.restore(); }
  }
  drawPattern(ctx, bg, size);
}

function drawText(ctx: Ctx, el: TextEl, env: DrawEnv) {
  let raw = textOf(el, env.facts);
  if (!raw.trim()) {
    if (env.placeholders !== true) return;
    raw = `+ ${el.bind ?? 'text'}`;
    ctx.globalAlpha *= 0.45;
  }
  const l = textLayout(ctx, el, raw);
  ctx.font = cssFont(el.font, l.size, el.bold, el.italic);
  ctx.letterSpacing = `${l.spacing}px`;
  ctx.fillStyle = el.finish === 'foil' ? foil(ctx, el.color, el.w, el.h) : el.finish === 'glitter' ? glitter(ctx, el.color) : el.color; ctx.textAlign = el.align; ctx.textBaseline = 'alphabetic';
  if (el.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = l.size * 0.18; ctx.shadowOffsetY = l.size * 0.04; }
  const lh = l.size * l.lineHeight, top = (el.h - l.height) / 2;
  // Canvas adds spacing after the last letter too, which would push centred text off centre.
  const x = el.align === 'left' ? 0 : el.align === 'right' ? el.w : el.w / 2 + l.spacing / 2;
  l.lines.forEach((line, i) => ctx.fillText(line, x, top + lh * i + lh / 2 + l.size * 0.32));
}

function drawImageEl(ctx: Ctx, el: ImageEl, t: number | null, env: DrawEnv) {
  const { w, h } = el;
  ctx.beginPath();
  if (el.mask === 'circle') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (el.mask === 'arch') archPath(ctx, 0, 0, w, h, 9);
  else if (el.mask === 'dome') domePath(ctx, w, h);
  else ctx.roundRect(0, 0, w, h, el.mask === 'rounded' ? Math.min(w, h) * 0.08 : 0);
  ctx.clip();
  if (!el.asset) return photoStandIn(ctx, el, !!env.placeholders);
  const img = env.asset(el.asset, t ?? 0);
  if (!img) { ctx.fillStyle = 'rgba(128,128,128,0.3)'; ctx.fillRect(0, 0, w, h); return; }
  if (el.flipX) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  drawFitted(ctx, img, w, h, el.fit, el.zoom, el.focusX, el.focusY);
}

export function drawElement(ctx: Ctx, el: El, t: number | null, env: DrawEnv) {
  if (el.hidden || env.skip === el.id) return;
  const p = poseAt(el.anim, t);
  if (p.alpha <= 0.002 || p.reveal <= 0) return;
  ctx.save();
  ctx.globalAlpha *= el.opacity * p.alpha;
  ctx.translate(el.x + el.w / 2 + p.dx, el.y + el.h / 2 + p.dy);
  ctx.rotate(((el.rotation + p.rot) * Math.PI) / 180);
  ctx.scale(p.scale, p.scale);
  ctx.translate(-el.w / 2, -el.h / 2);
  if (p.reveal < 1) {
    // Uncovers whole letters from the left, so joined scripts are never split. The margin keeps swashes.
    const m = el.h * 0.5;
    ctx.beginPath(); ctx.rect(-m, -m, (el.w + m * 2) * p.reveal, el.h + m * 2); ctx.clip();
  }
  if (el.type === 'text') drawText(ctx, el, env);
  else if (el.type === 'image') drawImageEl(ctx, el, t, env);
  else if (el.type === 'ornament') {
    ctx.translate(el.flipX ? el.w : 0, el.flipY ? el.h : 0);
    ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
    drawOrnament(ctx, el.kind, el.w, el.h, el.colors, t ?? 0);
  } else {
    ctx.beginPath();
    if (el.shape === 'ellipse') ctx.ellipse(el.w / 2, el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2);
    else if (el.shape === 'dome') domePath(ctx, el.w, el.h);
    else if (el.shape === 'line') { ctx.moveTo(0, el.h / 2); ctx.lineTo(el.w, el.h / 2); }
    else ctx.roundRect(0, 0, el.w, el.h, Math.min(el.radius, el.w / 2, el.h / 2));
    if (el.fill && el.shape !== 'line') { ctx.fillStyle = el.fill; ctx.fill(); }
    if (el.stroke && el.strokeWidth > 0) { ctx.strokeStyle = el.stroke; ctx.lineWidth = el.strokeWidth; ctx.stroke(); }
  }
  ctx.restore();
}

/** Falling petals and the like. Each particle's place is worked out from t alone. */
function drawEffect(ctx: Ctx, scene: Scene, { w, h }: Size, t: number | null) {
  if (scene.effect === 'none') return;
  const r = rng(42), time = (t ?? 0) + 4, fx = scene.effect, col = scene.effectColor;
  const n = fx === 'glow' ? 14 : fx === 'confetti' ? 46 : fx === 'snow' ? 60 : 26;
  // Anything standing still on top of a word would look like a printing fault, so it is left out.
  const onWords = (x: number, y: number) => scene.elements.some((e) => e.type === 'text' && x > e.x - 14 && x < e.x + e.w + 14 && y > e.y - 14 && y < e.y + e.h + 14);
  for (let i = 0; i < n; i++) {
    const x0 = r() * w, y0 = r(), speed = 0.05 + r() * 0.07, k = 8 + r() * 14, phase = r() * 7;
    ctx.save();
    if (fx === 'sparkles') {
      if (onWords(x0, y0 * h)) { ctx.restore(); continue; }
      ctx.globalAlpha *= Math.max(0, Math.sin(time * 1.8 + phase)) * 0.9;
      ctx.translate(x0, y0 * h); star(ctx, k, 4, 0.18, col);
    } else if (fx === 'glow') {
      const R = 40 + k * 7, x = x0 + Math.sin(time * 0.3 + phase) * 50, y = (((y0 - time * speed * 0.25) % 1) + 1) % 1 * h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, col); g.addColorStop(1, clear(col));
      ctx.globalAlpha *= 0.22; ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    } else {
      const rising = fx === 'hearts', u = (y0 + time * speed) % 1.1;
      const x = x0 + Math.sin(time + phase) * 40, y = (rising ? 1.05 - u : u - 0.05) * h;
      if (t === null && onWords(x, y)) { ctx.restore(); continue; }
      ctx.translate(x, y);
      ctx.rotate(rising ? Math.sin(time + phase) * 0.3 : time * (0.5 + r()) + phase);
      ctx.globalAlpha *= 0.75;
      if (rising) heart(ctx, k * 1.5, col);
      else if (fx === 'petals') { ctx.scale(1, 0.65 + Math.sin(time * 2 + phase) * 0.35); petal(ctx, k * 1.7, k * 0.75); ctx.fillStyle = col; ctx.fill(); }
      else if (fx === 'snow') { ctx.beginPath(); ctx.arc(0, 0, k * 0.36, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      else { ctx.fillStyle = i % 3 ? col : '#ffffff'; ctx.fillRect(-k * 0.5, -k * 0.25, k, k * 0.5); }
    }
    ctx.restore();
  }
}

/** Draws at 1 unit = 1 pixel; scale the context first for other sizes. t = null gives the still. */
export function drawScene(ctx: Ctx, scene: Scene, size: Size, t: number | null, env: DrawEnv) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, size.w, size.h); ctx.clip();
  drawBackground(ctx, scene.background, size, t, env);
  // Petals fall behind the closing run of text, never across words someone is trying to read.
  const words = scene.elements.findLastIndex((e) => e.type !== 'text' && !(e.type === 'ornament' && e.kind === 'divider')) + 1;
  scene.elements.slice(0, words).forEach((el) => drawElement(ctx, el, t, env));
  drawEffect(ctx, scene, size, t);
  scene.elements.slice(words).forEach((el) => drawElement(ctx, el, t, env));
  ctx.restore();
}

export const TRANSITION = 0.6;
export const videoLength = (scenes: Scene[]) => scenes.reduce((s, x) => s + x.duration, 0);

/** Which scene is on screen at time t, and how far into it we are. */
export function sceneAt(scenes: Scene[], t: number) {
  let start = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (t < start + scenes[i].duration || i === scenes.length - 1) return { index: i, start, local: Math.min(t - start, scenes[i].duration) };
    start += scenes[i].duration;
  }
  return { index: 0, start: 0, local: 0 };
}

let layer: HTMLCanvasElement | null = null;

/** One frame of the whole video, transitions included. */
export function drawVideoFrame(ctx: Ctx, scenes: Scene[], size: Size, t: number, env: DrawEnv) {
  const { index, local } = sceneAt(scenes, t), scene = scenes[index];
  const p = Math.min(1, local / TRANSITION);
  if (index === 0 || p >= 1 || scene.transition === 'none') return drawScene(ctx, scene, size, local, env);
  const before = scenes[index - 1], ease = 1 - (1 - p) ** 3;
  // The old scene keeps moving underneath instead of freezing on its last frame.
  drawScene(ctx, before, size, before.duration + local, env);
  if (scene.transition === 'slide') {
    ctx.save(); ctx.translate(0, size.h * (1 - ease)); drawScene(ctx, scene, size, local, env); ctx.restore();
    return;
  }
  // Fading layer by layer would show the scene's own layers through each other, so fade a finished picture.
  layer ??= document.createElement('canvas');
  const m = ctx.getTransform(), lw = Math.round(size.w * m.a), lh = Math.round(size.h * m.d);
  if (layer.width !== lw || layer.height !== lh) { layer.width = lw; layer.height = lh; }
  const lctx = layer.getContext('2d')!;
  lctx.setTransform(m.a, 0, 0, m.d, 0, 0);
  drawScene(lctx, scene, size, local, env);
  ctx.save(); ctx.globalAlpha = p; ctx.drawImage(layer, 0, 0, size.w, size.h); ctx.restore();
}
