import { createStore, del, get, set } from 'idb-keyval';
import type { Project, Scene } from '../engine/types';
import type { Drawable } from '../engine/render';

/** Pictures, clips and music live in the browser's own database; the document only holds their ids. */
const db = typeof indexedDB === 'undefined' ? undefined : createStore('invitation-assets', 'files');
const live = new Map<string, ImageBitmap | HTMLVideoElement>();
const listeners = new Set<() => void>();
/** Runs when a picture finishes loading, so open canvases can redraw. */
export const onAsset = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export const assetBlob = (id: string) => get<Blob>(id, db);
export const dropAsset = (id: string) => del(id, db);

/** Long and properly random: once a card is sent, knowing this name is what lets a guest load the picture. */
const newName = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
export async function saveAsset(blob: Blob): Promise<string> {
  const id = newName();
  await set(id, blob, db);
  return id;
}

/** Phone photos are far larger than any export needs; shrinking them keeps the editor quick. */
export async function savePicture(blob: Blob, max = 2160): Promise<string> {
  const img = await createImageBitmap(blob).catch(() => { throw new Error('This picture could not be opened. Use a JPG, PNG or WebP file.'); });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  if (k === 1) return saveAsset(blob);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  // WebP keeps transparency, which JPEG would turn black.
  return saveAsset(await new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('This picture could not be saved.'))), 'image/webp', 0.9)));
}

/** From this browser if it is here, otherwise from the server: a guest's phone, or the owner's other computer. */
async function find(id: string): Promise<Blob | undefined> {
  const here = await assetBlob(id).catch(() => undefined);
  if (here) return here;
  const res = await fetch(`/api/files/${id}`).catch(() => null);
  return res?.ok ? res.blob() : undefined;
}
// Every redraw asks for pictures that are not here yet; one search each is enough.
const searching = new Map<string, Promise<void>>();
export function loadAsset(id: string): Promise<void> {
  let job = live.has(id) ? Promise.resolve() : searching.get(id);
  if (!job) searching.set(id, (job = open(id)));
  return job;
}
async function open(id: string): Promise<void> {
  const blob = await find(id);
  if (!blob) return;
  if (blob.type.startsWith('video/')) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(blob);
    await new Promise<void>((done) => { v.onloadeddata = () => done(); v.onerror = () => done(); });
    v.onseeked = () => listeners.forEach((f) => f());
    live.set(id, v);
  } else if (blob.type.startsWith('image/')) live.set(id, await createImageBitmap(blob));
  listeners.forEach((f) => f());
}

export const sceneAssets = (scenes: Scene[]) => [...new Set(scenes.flatMap((s) => [s.background.asset, ...s.elements.map((e) => (e.type === 'image' ? e.asset : null))]).filter((x): x is string => !!x))];
export const projectScenes = (p: Project) => [p.card, ...p.video];

let playing = false;
export function setClipsPlaying(on: boolean) {
  playing = on;
  for (const v of live.values()) if (v instanceof HTMLVideoElement) { if (on) void v.play().catch(() => {}); else v.pause(); }
}

/** Picture lookup for on-screen drawing. Export uses exact decoded frames instead (see export/video.ts). */
export function liveAsset(id: string, t: number): Drawable | null {
  const a = live.get(id);
  if (!a) { void loadAsset(id); return null; }
  if (a instanceof HTMLVideoElement) {
    if (a.readyState < 2) return null;
    const want = a.duration ? t % a.duration : 0;
    if (Math.abs(a.currentTime - want) > (playing ? 0.4 : 0.05) && !a.seeking) a.currentTime = want;
  }
  return a;
}
