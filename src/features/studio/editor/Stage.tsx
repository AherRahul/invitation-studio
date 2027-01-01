'use client';
import { Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cssFont, loadFonts } from '../engine/fonts';
import { clearTextCache, drawScene, drawVideoFrame, sceneAt, textLayout, textOf, videoLength } from '../engine/render';
import { canvasMeasure, naturalHeight } from '../engine/text';
import type { El, ImageEl, TextEl } from '../engine/types';
import { makeSoundtrack } from '../export/music';
import { assetBlob, liveAsset, onAsset, savePicture, setClipsPlaying } from './assets';
import { sceneOf, sizeOf, useStudio } from './store';

type Handle = 'nw' | 'ne' | 'se' | 'sw' | 'n' | 'e' | 's' | 'w' | 'rotate';
const HANDLES: [Handle, number, number][] = [['nw', 0, 0], ['ne', 1, 0], ['se', 1, 1], ['sw', 0, 1], ['n', 0.5, 0], ['e', 1, 0.5], ['s', 0.5, 1], ['w', 0, 0.5]];
const rad = (d: number) => (d * Math.PI) / 180;
const turn = (x: number, y: number, deg: number) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return { x: x * c - y * s, y: x * s + y * c }; };

/** Is the point inside the element's box, allowing for rotation? */
function inside(e: El, px: number, py: number) {
  const p = turn(px - e.x - e.w / 2, py - e.y - e.h / 2, -e.rotation);
  return Math.abs(p.x) <= e.w / 2 && Math.abs(p.y) <= e.h / 2;
}

/** New box after dragging one handle. The opposite side stays exactly where it was, even when rotated. */
export function resized(e: El, handle: Handle, px: number, py: number): Pick<El, 'x' | 'y' | 'w' | 'h'> & { k: number } {
  const [, hx, hy] = HANDLES.find(([h]) => h === handle)!, sx = hx * 2 - 1, sy = hy * 2 - 1;
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  const fixed = turn((-sx * e.w) / 2, (-sy * e.h) / 2, e.rotation), ax = cx + fixed.x, ay = cy + fixed.y;
  const p = turn(px - ax, py - ay, -e.rotation);
  let w = sx ? Math.max(20, p.x * sx) : e.w, h = sy ? Math.max(12, p.y * sy) : e.h, k = 1;
  if (sx && sy) { k = Math.max(0.05, 20 / e.w, 12 / e.h, (w / e.w + h / e.h) / 2); w = e.w * k; h = e.h * k; }
  const mid = turn((sx * w) / 2, (sy * h) / 2, e.rotation);
  return { x: ax + mid.x - w / 2, y: ay + mid.y - h / 2, w, h, k };
}

export function Stage() {
  const { project, mode, sceneId, picked, playing, editing } = useStudio();
  const scene = sceneOf({ project, mode, sceneId })!, size = sizeOf(project!, mode);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.3), [zoom, setZoom] = useState(1), scale = fit * zoom, [guides, setGuides] = useState<{ x?: number; y?: number }>({});
  const gesture = useRef<{ kind: 'move' | Handle; from: { x: number; y: number }; start: El[]; moved: boolean } | null>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>()), pinch = useRef<{ far: number; zoom: number } | null>(null);
  const lastTap = useRef({ id: '', at: 0 }), pan = useRef<{ x: number; y: number; left: number; top: number } | null>(null), photo = useRef<HTMLInputElement>(null), slot = useRef('');

  useLayoutEffect(() => {
    const measure = () => { const r = wrap.current!.getBoundingClientRect(); setFit(Math.max(0.05, Math.min((r.width - 40) / size.w, (r.height - 56) / size.h))); };
    const ro = new ResizeObserver(measure); ro.observe(wrap.current!); measure();
    return () => ro.disconnect();
  }, [size]);

  // Ctrl and the wheel, or a trackpad pinch. Added by hand because React's own wheel listener cannot stop the page zooming.
  useEffect(() => {
    const el = wrap.current!, wheel = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); setZoom((z) => Math.min(4, Math.max(1, z * Math.exp(-e.deltaY / 300)))); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c || !project) return;
    const k = Math.min(3, scale * Math.min(2, window.devicePixelRatio || 1)), w = Math.round(size.w * k), h = Math.round(size.h * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext('2d')!;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    drawScene(ctx, scene, size, null, { facts: project.facts, asset: liveAsset, skip: editing, placeholders: true });
  }, [project, scene, size, scale, editing]);

  useEffect(() => { if (!playing) draw(); }, [draw, playing]);
  useEffect(() => onAsset(() => { if (!useStudio.getState().playing) draw(); }), [draw]);

  const fonts = scene.elements.flatMap((e) => (e.type === 'text' ? [e.font] : [])).sort().join();
  const drawRef = useRef(draw); drawRef.current = draw;
  // Sizes measured with a stand-in font are wrong, so measure again once the real one is here.
  useEffect(() => { void loadFonts(fonts.split(',').filter(Boolean)).then(() => { clearTextCache(); if (!useStudio.getState().playing) drawRef.current(); }); }, [fonts]);

  // Playback: the clock is the sound when there is any, so picture and music cannot drift apart.
  useEffect(() => {
    if (!playing || !project) return;
    let raf = 0, stopped = false;
    const audio = new AudioContext(), scenes = project.video, total = videoLength(scenes);
    const begin = scenes.slice(0, Math.max(0, scenes.findIndex((s) => s.id === useStudio.getState().sceneId))).reduce((s, x) => s + x.duration, 0);
    void (async () => {
      await loadFonts(scenes.flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' ? [e.font] : []))));
      const sound = await makeSoundtrack(project.music, total, async () => (project.music.asset ? assetBlob(project.music.asset) : undefined)).catch(() => null);
      if (stopped) return;
      const t0 = audio.currentTime, w0 = performance.now();
      if (sound) { const src = audio.createBufferSource(); src.buffer = sound; src.connect(audio.destination); src.start(0, begin); }
      setClipsPlaying(true);
      const tick = () => {
        const ran = audio.state === 'running' && sound ? audio.currentTime - t0 : (performance.now() - w0) / 1000, t = begin + ran;
        if (t >= total) { useStudio.getState().play(false); return; }
        const c = canvas.current!, k = c.width / size.w, ctx = c.getContext('2d')!;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        drawVideoFrame(ctx, scenes, size, t, { facts: project.facts, asset: liveAsset });
        if (bar.current) bar.current.style.transform = `scaleX(${t / total})`;
        const now = scenes[sceneAt(scenes, t).index].id;
        if (useStudio.getState().sceneId !== now) useStudio.setState({ sceneId: now });
        raf = requestAnimationFrame(tick);
      };
      tick();
    })();
    return () => { stopped = true; cancelAnimationFrame(raf); setClipsPlaying(false); void audio.close(); };
  }, [playing, project, size]);

  const toPage = (e: React.PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; };

  const apart = () => { const [a, b] = [...fingers.current.values()]; return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)); };
  /** Seen before anything else: a second finger turns whatever the first one began into a pinch. */
  function touch(e: React.PointerEvent) {
    if (e.pointerType !== 'touch') return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size !== 2) return;
    e.stopPropagation();
    gesture.current = pan.current = null; setGuides({}); useStudio.getState().settle();
    pinch.current = { far: apart(), zoom };
  }
  function lift(e: React.PointerEvent) {
    fingers.current.delete(e.pointerId);
    if (pinch.current) { if (!fingers.current.size) pinch.current = null; return; }
    up();
  }

  function down(e: React.PointerEvent, handle?: Handle) {
    if (playing) { useStudio.getState().play(false); return; }
    if (e.button) return;
    const s = useStudio.getState(), p = toPage(e);
    let ids = s.picked;
    if (!handle) {
      const hit = scene.elements.findLast((x) => !x.hidden && !x.locked && inside(x, p.x, p.y));
      if (!hit) {
        s.pick([]); lastTap.current.id = '';
        // On a zoomed page an empty spot is a handle for moving around.
        if (zoom > 1) { const el = wrap.current!; el.setPointerCapture(e.pointerId); pan.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop }; }
        return;
      }
      const now = Date.now();
      if (hit.type === 'text' && lastTap.current.id === hit.id && now - lastTap.current.at < 400) { s.pick([hit.id]); s.setEditing(hit.id); e.preventDefault(); return; }
      lastTap.current = { id: hit.id, at: now };
      if (e.shiftKey) ids = ids.includes(hit.id) ? ids.filter((i) => i !== hit.id) : [...ids, hit.id];
      else if (!ids.includes(hit.id)) ids = [hit.id];
      s.pick(ids);
    }
    e.stopPropagation();
    wrap.current!.setPointerCapture(e.pointerId);
    s.settle();
    gesture.current = { kind: handle ?? 'move', from: p, start: structuredClone(scene.elements.filter((x) => ids.includes(x.id) && !x.locked)), moved: false };
  }

  function move(e: React.PointerEvent) {
    const g = gesture.current, held = pan.current, two = pinch.current;
    if (fingers.current.has(e.pointerId)) fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (two) { if (fingers.current.size === 2) setZoom(Math.min(4, Math.max(1, (two.zoom * apart()) / two.far))); return; }
    if (held) { wrap.current!.scrollTo(held.left - (e.clientX - held.x), held.top - (e.clientY - held.y)); return; }
    if (!g || !g.start.length) return;
    const p = toPage(e), first = g.start[0], { changeScene } = useStudio.getState();
    let dx = p.x - g.from.x, dy = p.y - g.from.y;
    // A finger always wobbles a little; that is a tap, not a drag.
    if (!g.moved && Math.hypot(dx, dy) * scale < 4) return;
    g.moved = true;
    if (g.kind === 'move') {
      const near = 7 / scale, snap: { x?: number; y?: number } = {};
      if (!e.altKey) {
        const others = scene.elements.filter((o) => !o.hidden && !g.start.some((s) => s.id === o.id) && o.w < size.w * 0.95);
        const lines = (axis: 'x' | 'y') => { const d = axis === 'x' ? 'w' : 'h'; return [size[d] / 2, 0, size[d], ...others.flatMap((o) => [o[axis] + o[d] / 2, o[axis], o[axis] + o[d]])]; };
        const best = (axis: 'x' | 'y', shift: number) => {
          const d = axis === 'x' ? 'w' : 'h'; let gap = near, line: number | undefined;
          for (const l of lines(axis)) for (const k of [0.5, 0, 1]) { const off = l - (first[axis] + shift + first[d] * k); if (Math.abs(off) < Math.abs(gap)) { gap = off; line = l; } }
          return line === undefined ? null : { gap, line };
        };
        const sx = best('x', dx), sy = best('y', dy);
        if (sx) { dx += sx.gap; snap.x = sx.line; }
        if (sy) { dy += sy.gap; snap.y = sy.line; }
      }
      setGuides(snap);
      changeScene((s) => { for (const o of g.start) { const el = s.elements.find((x) => x.id === o.id); if (el) { el.x = o.x + dx; el.y = o.y + dy; } } }, 'drag');
    } else if (g.kind === 'rotate') {
      let deg = (Math.atan2(p.y - first.y - first.h / 2, p.x - first.x - first.w / 2) * 180) / Math.PI + 90;
      deg = ((deg + 540) % 360) - 180;
      const quarter = Math.round(deg / 45) * 45;
      if (Math.abs(deg - quarter) < 4) deg = quarter;
      changeScene((s) => { const el = s.elements.find((x) => x.id === first.id); if (el) el.rotation = Math.round(deg); }, 'rotate');
    } else {
      const { k, ...box } = resized(first, g.kind, p.x, p.y);
      changeScene((s) => { const el = s.elements.find((x) => x.id === first.id); if (!el) return; Object.assign(el, box); if (el.type === 'text' && first.type === 'text') el.size = first.size * k; }, 'resize');
    }
  }
  async function fillSlot(f: File) {
    const id = slot.current, asset = await savePicture(f).catch(() => null);
    if (asset) useStudio.getState().changeEl(id, (x) => { (x as ImageEl).asset = asset; });
  }
  const up = () => {
    const g = gesture.current, one = g?.start.length === 1 ? g.start[0] : null;
    pan.current = null;
    // Tapping an empty photo space goes straight to choosing a photo.
    if (g?.kind === 'move' && !g.moved && one?.type === 'image' && !one.asset) { slot.current = one.id; photo.current?.click(); }
    if (g) { gesture.current = null; setGuides({}); useStudio.getState().settle(); }
  };

  const chosen = scene.elements.filter((e) => picked.includes(e.id)), one = chosen.length === 1 ? chosen[0] : null;
  const r = 6 / scale, line = 1.5 / scale, edit = scene.elements.find((e): e is TextEl => e.id === editing && e.type === 'text');

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
    <div ref={wrap} data-testid="desk" className="relative flex min-h-0 flex-1 touch-none overflow-auto bg-table select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" onPointerDownCapture={touch} onPointerDown={(e) => down(e)} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift}>
      <div className="relative m-auto shrink-0 shadow-[0_6px_30px_rgb(33_19_47/0.22)]" style={{ width: size.w * scale, height: size.h * scale }}>
        <canvas ref={canvas} data-testid="stage" aria-label={`${scene.name}, editing canvas. Use the Layers panel to choose items with the keyboard.`} role="img" className="block size-full" />
        {!playing && <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
          {guides.x !== undefined && <line x1={guides.x} x2={guides.x} y1={0} y2={size.h} stroke="#c9185b" strokeWidth={line} />}
          {guides.y !== undefined && <line y1={guides.y} y2={guides.y} x1={0} x2={size.w} stroke="#c9185b" strokeWidth={line} />}
          {chosen.map((e) => <g key={e.id} transform={`translate(${e.x} ${e.y}) rotate(${e.rotation} ${e.w / 2} ${e.h / 2})`}>
            <rect width={e.w} height={e.h} fill="none" stroke="#fff" strokeWidth={line * 2.4} /><rect width={e.w} height={e.h} fill="none" stroke="#c9185b" strokeWidth={line} />
            {one && !e.locked && !editing && <>
              <line x1={e.w / 2} x2={e.w / 2} y1={0} y2={-30 / scale} stroke="#c9185b" strokeWidth={line} />
              {([...HANDLES.filter(([h, x]) => (h.length === 2 || (x === 0.5 ? e.w : e.h) * scale > 44)), ['rotate', 0.5, 0]] as [Handle, number, number][]).map(([h, x, y]) => {
                const cy = h === 'rotate' ? -30 / scale : y * e.h;
                return <g key={h} data-handle={h} style={{ cursor: h === 'rotate' ? 'grab' : 'nwse-resize' }} onPointerDown={(ev) => down(ev, h)}>
                  {/* Invisible, finger-sized target around the small visible dot. */}
                  <circle cx={x * e.w} cy={cy} r={16 / scale} fill="transparent" /><circle cx={x * e.w} cy={cy} r={r} fill={h === 'rotate' ? '#c9185b' : '#fff'} stroke="#c9185b" strokeWidth={line * 1.3} />
                </g>;
              })}
            </>}
          </g>)}
        </svg>}
        {edit && <TextBox key={edit.id} el={edit} scale={scale} ctx={canvas.current!.getContext('2d')!} />}
        {playing && <div className="absolute inset-x-0 bottom-0 h-1 bg-black/25"><div ref={bar} className="h-full origin-left bg-rani" style={{ transform: 'scaleX(0)' }} /></div>}
      </div>
    </div>
    {/* On a phone a tall card leaves room beside it, a wide one below it. */}
    <div className={`absolute right-1 bottom-1 flex items-center rounded-lg bg-white shadow-md sm:right-3 sm:bottom-3 ${size.h > size.w * 1.1 ? 'max-sm:flex-col-reverse' : ''}`} role="group" aria-label="Zoom">
      <button className="icon-btn" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, z / 1.25))}><Minus size={17} /></button>
      <input type="range" aria-label="Zoom" min={1} max={4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="hidden w-24 accent-rani sm:block" />
      <button className={`min-w-12 text-sm font-medium tabular-nums ${size.h > size.w * 1.1 ? 'max-sm:hidden' : ''}`} aria-label={`Zoom ${Math.round(zoom * 100)}%, tap to fit the page`} onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
      <button className="icon-btn" aria-label="Zoom in" disabled={zoom >= 4} onClick={() => setZoom((z) => Math.min(4, z * 1.25))}><Plus size={17} /></button>
    </div>
    <input ref={photo} type="file" accept="image/*" aria-label="Choose a photo for the empty space" tabIndex={-1} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void fillSlot(f); }} />
    </div>
  );
}

/** A real text field laid exactly over the drawn text, so phones, IMEs and Devanagari keyboards all work. */
function TextBox({ el, scale, ctx }: { el: TextEl; scale: number; ctx: CanvasRenderingContext2D }) {
  const facts = useStudio((s) => s.project!.facts), ref = useRef<HTMLTextAreaElement>(null), raw = textOf(el, facts);
  const l = textLayout(ctx, el, raw || ' ');
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  const type = (v: string) => useStudio.getState().change((p) => {
    const e = sceneOf({ ...useStudio.getState(), project: p })!.elements.find((x) => x.id === el.id) as TextEl;
    if (e.bind) p.facts[e.bind] = v; else e.text = v;
    // Grow the box downwards while typing instead of quietly shrinking the letters.
    e.h = Math.max(e.h, naturalHeight(e, v, canvasMeasure(ctx)));
  }, `type:${el.id}`);
  return <textarea ref={ref} aria-label="Edit text" value={raw} onPointerDown={(e) => e.stopPropagation()} onChange={(e) => type(e.target.value)} onBlur={() => { const s = useStudio.getState(); s.setEditing(null); s.settle(); }}
    onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.currentTarget.blur(); } e.stopPropagation(); }}
    className="absolute resize-none overflow-hidden border-0 bg-transparent p-0 outline-none select-text"
    style={{ left: el.x * scale, top: el.y * scale, width: el.w * scale, height: el.h * scale, paddingTop: Math.max(0, ((el.h - l.height) / 2) * scale), transform: `rotate(${el.rotation}deg)`, font: cssFont(el.font, l.size * scale, el.bold, el.italic), lineHeight: l.lineHeight, letterSpacing: l.spacing * scale, textTransform: el.uppercase ? 'uppercase' : 'none', textAlign: el.align, color: el.color, caretColor: '#c9185b' }} />;
}
