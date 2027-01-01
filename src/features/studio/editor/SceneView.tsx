'use client';
import { useEffect, useRef } from 'react';
import { drawScene, drawVideoFrame, videoLength } from '../engine/render';
import { loadFonts } from '../engine/fonts';
import type { Facts, Scene, Size } from '../engine/types';
import { liveAsset, onAsset } from './assets';

interface Props {
  scene: Scene; size: Size; facts: Facts; label: string; className?: string;
  /** Leave out to fill the space available. */
  width?: number;
  /** The whole video, playing on a loop. */
  loop?: Scene[];
  /** Moves the card itself: its art arrives, then it keeps drifting. */
  play?: boolean;
  /** The card as someone receives it: an empty photo space no longer says "Your photo". */
  finished?: boolean;
}

/**
 * A shelf can hold forty cards. Drawing them all in one go would freeze the page while someone is
 * already trying to click, so first drawings wait in line and the page gets a turn every few milliseconds.
 */
const line = new Set<() => void>();
let running = false;
function queue(job: () => void) {
  line.add(job);
  if (running) return;
  running = true;
  const go = () => {
    const end = performance.now() + 8;
    for (const next of line) { line.delete(next); next(); if (performance.now() > end) break; }
    if (line.size) setTimeout(go); else running = false;
  };
  setTimeout(go);
}

/** A small live picture of a card. Nothing is drawn until it is close to the screen, so long pages stay light. */
export function SceneView({ scene, loop, play = false, finished = false, size, facts, width, label, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!, env = { facts, asset: liveAsset, placeholders: finished ? false : 'photo' as const };
    const moving = (loop || play) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, alive = true, visible = false, ready = false, k = 0, t0 = 0;
    const fit = () => {
      const next = ((width ?? c.clientWidth) * Math.min(2, window.devicePixelRatio || 1)) / size.w;
      if (!next || Math.abs(next - k) * size.w < 1) return;
      k = next; c.width = Math.round(size.w * k); c.height = Math.round(size.h * k);
    };
    const still = () => { if (!ready || !visible || !k) return; ctx.setTransform(k, 0, 0, k, 0, 0); drawScene(ctx, scene, size, null, env); };
    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      raf = requestAnimationFrame(tick);
      t0 ||= now;
      const t = (now - t0) / 1000;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      if (loop) drawVideoFrame(ctx, loop, size, t % videoLength(loop), env); else drawScene(ctx, scene, size, t, env);
    };
    const show = () => {
      fit();
      if (!ready) {
        ready = true;
        void loadFonts((loop ?? [scene]).flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' ? [e.font] : [])))).then(() => { if (alive) { if (moving) { if (!raf) raf = requestAnimationFrame(tick); } else queue(still); } });
      } else if (moving && !raf) raf = requestAnimationFrame(tick); else if (!moving) still();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) show(); }, { rootMargin: moving ? '0px' : '400px' });
    const ro = new ResizeObserver(() => { if (visible) { fit(); if (!moving) still(); } });
    io.observe(c); if (width === undefined) ro.observe(c);
    const off = onAsset(() => { if (!moving) still(); });
    return () => { alive = false; line.delete(still); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); off(); };
  }, [scene, loop, play, size, facts, width]);
  return <canvas ref={ref} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} className={`block ${className}`} style={{ width: width ?? '100%', aspectRatio: `${size.w} / ${size.h}`, height: width ? (width * size.h) / size.w : 'auto' }} />;
}
