import { api, whoAmI, type Me } from '../site/api';
import { assetBlob, sceneAssets } from '../studio/editor/assets';
import { deleteProject, listProjects, loadProject, saveProject } from '../studio/editor/store';
import type { Project } from '../studio/engine/types';

/**
 * Cards live in the browser first, so designing needs no account and no connection. Signed in, each
 * one is also copied to the account. The newer copy always wins.
 */
interface Marks { cards: Record<string, { user: string; at: number }>; files: Record<string, string> }
const KEY = 'account-copies';
const marks = (): Marks => { try { return { cards: {}, files: {}, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Marks>) }; } catch { return { cards: {}, files: {} }; } };
const mark = (fn: (m: Marks) => void) => { const m = marks(); fn(m); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* only costs an extra upload later */ } };

export async function pushFile(id: string, me: Me) {
  if (marks().files[id] === me.id) return;
  const blob = await assetBlob(id);
  if (!blob?.type.startsWith('image/')) return;
  await api(`/api/files/${id}`, 'PUT', blob);
  mark((m) => { m.files[id] = me.id; });
}
/** False when nobody is signed in. */
export async function pushDesign(p: Project): Promise<boolean> {
  const me = await whoAmI();
  if (!me) return false;
  for (const id of sceneAssets([p.card])) await pushFile(id, me);
  await api(`/api/designs/${p.id}`, 'PUT', p);
  mark((m) => { m.cards[p.id] = { user: me.id, at: p.updatedAt }; });
  return true;
}

export async function openDesign(id: string): Promise<Project | null> {
  const [here, me] = await Promise.all([loadProject(id).catch(() => undefined), whoAmI()]);
  if (!me) return here ?? null;
  const there = await api<{ design: Project | null }>(`/api/designs/${id}`).then((r) => r.design, () => null);
  if (!there || (here && here.updatedAt >= there.updatedAt)) return here ?? null;
  await saveProject(there);
  mark((m) => { m.cards[id] = { user: me.id, at: there.updatedAt }; });
  return there;
}

/** Everything this person can open here: this browser's cards joined with the account's. */
export async function myDesigns(): Promise<Project[]> {
  const [here, me] = await Promise.all([listProjects().catch(() => []), whoAmI()]);
  if (!me) return here;
  // Without an answer nothing can be compared, and "not in the account" must never be guessed.
  const there = await api<{ designs: Project[] }>('/api/designs').then((r) => r.designs, () => null);
  if (!there) return here;
  const known = marks().cards, by = new Map(there.map((p) => [p.id, p]));
  for (const p of here) {
    const copy = known[p.id], theirs = by.get(p.id);
    if (copy && copy.user !== me.id) continue; // made by someone else who uses this browser
    // It was in the account and is not any more: deleted on another device.
    if (copy && !theirs && copy.at === p.updatedAt) { await deleteProject(p).catch(() => {}); continue; }
    if (!theirs || p.updatedAt > theirs.updatedAt) { by.set(p.id, p); void pushDesign(p).catch(() => {}); }
  }
  return [...by.values()].sort((a, b) => b.updatedAt - a.updatedAt);
}
export async function removeDesign(p: Project) {
  if (await whoAmI()) await api(`/api/designs/${p.id}`, 'DELETE');
  await deleteProject(p);
  mark((m) => { delete m.cards[p.id]; });
}

/** Signs out. Cards that are safely in the account leave this browser, in case it is shared. */
export async function leave(me: Me) {
  const known = marks().cards;
  for (const p of await listProjects().catch(() => [])) if (known[p.id]?.user === me.id && known[p.id].at === p.updatedAt) await deleteProject(p).catch(() => {});
  await api('/api/auth/out', 'POST', {});
  mark((m) => { m.cards = Object.fromEntries(Object.entries(m.cards).filter(([, c]) => c.user !== me.id)); });
}
