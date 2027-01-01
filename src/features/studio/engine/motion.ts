import type { Anim } from './types';

/** How an element is changed at a moment in time, on top of its resting place. */
export interface Pose { alpha: number; dx: number; dy: number; scale: number; rot: number; reveal: number }
export const REST: Pose = { alpha: 1, dx: 0, dy: 0, scale: 1, rot: 0, reveal: 1 };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (p: number) => 1 - (1 - p) ** 3;

/**
 * Pure function of time, so scrubbing, preview and export always agree.
 * t = null means "the finished still": everything arrived, nothing moving.
 */
export function poseAt(anim: Anim, t: number | null): Pose {
  if (t === null) return REST;
  const p = anim.enter === 'none' ? 1 : easeOut(clamp01((t - anim.delay) / Math.max(0.05, anim.duration)));
  const pose: Pose = { ...REST };
  if (anim.enter !== 'none' && anim.enter !== 'reveal') pose.alpha = clamp01(p * 1.4);
  const left = 1 - p;
  if (anim.enter === 'rise') pose.dy = 70 * left;
  if (anim.enter === 'drop') pose.dy = -110 * left;
  if (anim.enter === 'slide-left') pose.dx = 160 * left;
  if (anim.enter === 'slide-right') pose.dx = -160 * left;
  if (anim.enter === 'zoom') pose.scale = 0.7 + 0.3 * p;
  if (anim.enter === 'reveal') pose.reveal = p;

  // Loops ease in with the entrance so an element never jumps when its loop begins.
  if (anim.loop === 'float') pose.dy += Math.sin(t * 1.5) * 12 * p;
  if (anim.loop === 'sway') pose.rot = Math.sin(t * 1.3) * 2.5 * p;
  if (anim.loop === 'pulse') pose.scale *= 1 + Math.sin(t * 2.4) * 0.025 * p;
  if (anim.loop === 'spin') pose.rot = t * 6;
  return pose;
}

/** Small seeded generator (mulberry32): the same seed always draws the same petals. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
