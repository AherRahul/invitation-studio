import { create } from 'zustand';
import { createStore, del, entries, get as idbGet, set as idbSet } from 'idb-keyval';
import { resizeScene } from '../design/build';
import { CARD_SIZES, VIDEO_SIZE, cardSize, uid, type CardSize, type El, type FactKey, type Project, type Scene } from '../engine/types';
import { dropAsset, projectScenes, sceneAssets } from './assets';

const db = typeof indexedDB === 'undefined' ? undefined : createStore('invitation-projects', 'projects');
export const saveProject = (p: Project) => idbSet(p.id, p, db);
export const loadProject = (id: string) => idbGet<Project>(id, db);
export const listProjects = async () => (await entries<string, Project>(db)).map(([, p]) => p).sort((a, b) => b.updatedAt - a.updatedAt);
export async function deleteProject(p: Project) {
  await del(p.id, db);
  // Copies share files with the original, so only remove what nobody else uses.
  const used = new Set((await listProjects()).flatMap((o) => [...sceneAssets(projectScenes(o)), o.music.asset]));
  for (const id of [...sceneAssets(projectScenes(p)), p.music.asset]) if (id && !used.has(id)) await dropAsset(id);
}

export type Tab = 'details' | 'add' | 'background' | 'layers' | 'music' | 'ai' | 'edit';

interface Studio {
  project: Project | null;
  mode: 'card' | 'video';
  sceneId: string;
  picked: string[];
  tab: Tab;
  /** Panel to go back to when nothing is selected any more. */
  lastTab: Tab;
  editing: string | null;
  playing: boolean;
  past: Project[];
  future: Project[];
  tag: string | null;

  open: (p: Project) => void;
  /** Makes a change that can be undone. Changes with the same tag in a row count as one step. */
  change: (fn: (p: Project) => void, tag?: string) => void;
  changeScene: (fn: (s: Scene) => void, tag?: string) => void;
  changeEl: (id: string, fn: (e: El) => void, tag?: string) => void;
  /** Ends a run of same-tag changes, e.g. when a drag finishes. */
  settle: () => void;
  undo: () => void;
  redo: () => void;
  pick: (ids: string[]) => void;
  setTab: (t: Tab) => void;
  setMode: (m: 'card' | 'video') => void;
  setScene: (id: string) => void;
  setEditing: (id: string | null) => void;
  play: (on: boolean) => void;
}

export const sceneOf = (s: Pick<Studio, 'project' | 'mode' | 'sceneId'>): Scene | null =>
  !s.project ? null : s.mode === 'card' ? s.project.card : s.project.video.find((v) => v.id === s.sceneId) ?? s.project.video[0];
export const sizeOf = (p: Project, mode: 'card' | 'video') => (mode === 'card' ? cardSize(p) : VIDEO_SIZE);

export const useStudio = create<Studio>()((set, get) => {
  /** After undo or redo, forget selections and scenes that no longer exist. */
  const tidy = (project: Project) => {
    const s = get(), scene = sceneOf({ ...s, project })!;
    return { project, sceneId: project.video.some((v) => v.id === s.sceneId) ? s.sceneId : project.video[0].id, picked: s.picked.filter((id) => scene.elements.some((e) => e.id === id)), editing: null, tag: null };
  };
  return {
    project: null, mode: 'card', sceneId: '', picked: [], tab: 'details', lastTab: 'details', editing: null, playing: false, past: [], future: [], tag: null,

    open: (project) => set({ project, mode: 'card', sceneId: project.video[0].id, picked: [], tab: 'details', lastTab: 'details', editing: null, playing: false, past: [], future: [], tag: null }),
    change: (fn, tag) => {
      const { project, past, tag: last } = get();
      if (!project) return;
      const next = structuredClone(project);
      fn(next); next.updatedAt = Date.now();
      set({ project: next, future: [], tag: tag ?? null, past: tag && tag === last ? past : [...past.slice(-79), project] });
    },
    changeScene: (fn, tag) => { const s = get(); s.change((p) => fn(sceneOf({ ...s, project: p })!), tag); },
    changeEl: (id, fn, tag) => get().changeScene((s) => { const e = s.elements.find((x) => x.id === id); if (e) fn(e); }, tag),
    settle: () => set({ tag: null }),
    undo: () => { const { past, project, future } = get(); const prev = past.at(-1); if (prev && project) set({ ...tidy(prev), past: past.slice(0, -1), future: [project, ...future] }); },
    redo: () => { const { past, project, future } = get(); if (future[0] && project) set({ ...tidy(future[0]), past: [...past, project], future: future.slice(1) }); },
    pick: (picked) => set((s) => ({ picked, editing: null, tag: null, tab: picked.length ? 'edit' : s.tab === 'edit' ? s.lastTab : s.tab })),
    setTab: (tab) => set((s) => ({ tab, lastTab: tab === 'edit' ? s.lastTab : tab })),
    setMode: (mode) => set((s) => ({ mode, picked: [], editing: null, playing: false, tag: null, tab: s.tab === 'edit' || (mode === 'card' && s.tab === 'music') ? 'details' : s.tab })),
    setScene: (sceneId) => set((s) => ({ sceneId, picked: [], editing: null, playing: false, tag: null, tab: s.tab === 'edit' ? s.lastTab : s.tab })),
    setEditing: (editing) => set({ editing }),
    play: (playing) => set((s) => ({ playing, picked: [], editing: null, tab: s.tab === 'edit' ? s.lastTab : s.tab })),
  };
});

const S = () => useStudio.getState();

export const setFact = (key: FactKey, value: string) => S().change((p) => { p.facts[key] = value; }, `fact:${key}`);
export const addElement = (el: El) => { S().changeScene((s) => { s.elements.push(el); }); S().pick([el.id]); };
export const removePicked = () => { const ids = S().picked; if (!ids.length) return; S().changeScene((s) => { s.elements = s.elements.filter((e) => !ids.includes(e.id)); }); S().pick([]); };
export function duplicatePicked() {
  const ids = S().picked, made: string[] = [];
  if (!ids.length) return;
  S().changeScene((s) => { for (const e of s.elements.filter((x) => ids.includes(x.id))) { const c = { ...structuredClone(e), id: uid(), x: e.x + 36, y: e.y + 36 }; made.push(c.id); s.elements.push(c); } });
  S().pick(made);
}
export const reorder = (id: string, by: number) => S().changeScene((s) => {
  const i = s.elements.findIndex((e) => e.id === id), j = Math.min(s.elements.length - 1, Math.max(0, i + by));
  if (i >= 0) s.elements.splice(j, 0, ...s.elements.splice(i, 1));
});
export const setCardSize = (to: Exclude<CardSize, 'custom'>) => S().change((p) => { p.card = resizeScene(p.card, cardSize(p), CARD_SIZES[to]); p.cardSize = to; });
export function addScene() {
  let id = '';
  S().change((p) => {
    const i = Math.max(0, p.video.findIndex((v) => v.id === S().sceneId)), copy = structuredClone(p.video[i]);
    copy.id = id = uid(); copy.name = `Scene ${p.video.length + 1}`; copy.elements.forEach((e) => { e.id = uid(); });
    p.video.splice(i + 1, 0, copy);
  });
  S().setScene(id);
}
export const removeScene = (id: string) => { S().change((p) => { if (p.video.length > 1) p.video = p.video.filter((v) => v.id !== id); }); S().setScene(S().project!.video[0].id); };
export const moveScene = (id: string, by: number) => S().change((p) => { const i = p.video.findIndex((v) => v.id === id), j = i + by; if (j >= 0 && j < p.video.length) p.video.splice(j, 0, ...p.video.splice(i, 1)); });
