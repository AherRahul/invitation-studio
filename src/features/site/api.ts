'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';

/** Browser side of our own server: one way to call it, who is signed in, and saved designs. */
export async function api<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const raw = body instanceof Blob;
  const res = await fetch(path, { method, headers: body === undefined ? undefined : { 'Content-Type': raw ? body.type : 'application/json' }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) })
    .catch(() => { throw new Error('No connection. Check your internet and try again.'); });
  const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new Error(json?.error ?? 'Something went wrong. Please try again.');
  return json as T;
}

export interface Me { id: string; name: string; email: string }
let asked: Promise<Me | null> | null = null;
export const whoAmI = () => (asked ??= api<{ me: Me | null }>('/api/me').then((r) => r.me, () => null));
/** undefined while we are still finding out. */
export function useMe() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  useEffect(() => { let on = true; void whoAmI().then((m) => { if (on) setMe(m); }); return () => { on = false; }; }, []);
  return me;
}
/** After signing in or out every page must ask again, so this is a full page load on purpose. */
export const goTo = (path: string) => { asked = null; location.assign(path); };
export { safeNext } from './next';

const KEY = 'saved-designs', none: string[] = [], hear = new Set<() => void>();
let list: string[] | null = null;
function read() {
  if (list) return list;
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); list = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { list = []; }
  return list;
}
function write(next: string[]) { list = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: kept until the page closes */ } hear.forEach((f) => f()); }
export const useSaved = () => useSyncExternalStore((f) => { hear.add(f); return () => { hear.delete(f); }; }, read, () => none);
export async function toggleSaved(slug: string) {
  write(read().includes(slug) ? read().filter((s) => s !== slug) : [slug, ...read()]);
  if (await whoAmI()) void api('/api/saved', 'PUT', { slugs: read() }).catch(() => {});
}
/** Joins what this browser saved with what the account has, so signing in never loses a favourite. */
export async function syncSaved() {
  const { slugs } = await api<{ slugs: string[] }>('/api/saved'), all = [...new Set([...read(), ...slugs])];
  if (all.length !== read().length) write(all);
  if (all.length !== slugs.length) await api('/api/saved', 'PUT', { slugs: all });
}
