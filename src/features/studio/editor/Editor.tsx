'use client';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Image as ImageIcon, Layers, ListChecks, Music, Play, Plus, Redo2, Send, SlidersHorizontal, Sparkles, Square, Trash2, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { openDesign, pushDesign } from '../../account/sync';
import { getStatus, type Status } from '../design/client';
import { VIDEO_SIZE } from '../engine/types';
import { WITH_VIDEO } from '../scope';
import { AddPanel, AiPanel, BackgroundPanel, DetailsPanel, EditPanel, LayersPanel, MusicPanel } from './Panels';
import { SceneView } from './SceneView';
import { ShareDialog } from './ShareDialog';
import { Stage } from './Stage';
import { addScene, duplicatePicked, moveScene, removePicked, removeScene, saveProject, useStudio, type Tab } from './store';

const TABS: [Tab, string, typeof Plus][] = [['details', 'Details', ListChecks], ['edit', 'Edit', SlidersHorizontal], ['add', 'Add', Plus], ['background', 'Page', ImageIcon], ['layers', 'Layers', Layers], ['music', 'Music', Music], ['ai', 'Ask AI', Sparkles]];

export function Editor({ id }: { id: string }) {
  const { project, mode, tab, playing, past, future, sceneId, open, setTab, setMode, setScene, undo, redo, play } = useStudio();
  const router = useRouter(), change = useStudio((s) => s.change), settle = useStudio((s) => s.settle);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading'), [status, setStatus] = useState<Status>({ design: false, art: false, needsCode: false }), [sharing, setSharing] = useState(false), [saveFailed, setSaveFailed] = useState(false), [kept, setKept] = useState<'device' | 'account'>('device');

  useEffect(() => {
    void getStatus().then(setStatus);
    openDesign(id).then((p) => { if (p) { open(p); setState('ready'); } else setState('missing'); }, () => setState('missing'));
    return () => useStudio.setState({ playing: false });
  }, [id, open]);

  // Save shortly after each change, and straight away when the page is hidden or closed.
  useEffect(() => {
    if (state !== 'ready' || !project) return;
    const save = () => saveProject(project).then(() => setSaveFailed(false), () => setSaveFailed(true));
    const timer = setTimeout(save, 500), hide = () => { if (document.visibilityState === 'hidden') void save(); };
    document.addEventListener('visibilitychange', hide);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', hide); void save(); };
  }, [project, state]);
  // Signed in, the card also goes to the account once the hands are still for a moment.
  useEffect(() => {
    if (state !== 'ready' || !project) return;
    setKept('device');
    const timer = setTimeout(() => void pushDesign(project).then((sent) => { if (sent) setKept('account'); }, () => {}), 2500);
    return () => clearTimeout(timer);
  }, [project, state]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest('dialog')) return;
      const s = useStudio.getState(), mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), step = e.shiftKey ? 20 : 2;
      const nudge = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] }[k];
      if (mod && k === 'z') (e.shiftKey ? s.redo : s.undo)();
      else if (mod && k === 'y') s.redo();
      else if (mod && k === 'd' && s.picked.length) duplicatePicked();
      else if ((k === 'delete' || k === 'backspace') && s.picked.length) removePicked();
      else if (k === 'escape') s.pick([]);
      else if (nudge && s.picked.length) s.changeScene((x) => { for (const el of x.elements) if (s.picked.includes(el.id) && !el.locked) { el.x += nudge[0]; el.y += nudge[1]; } }, 'nudge');
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  if (state !== 'ready' || !project) return <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">{state === 'loading' ? <p>Opening your card...</p> : <><h1 className="text-2xl font-bold">This card is not on this device</h1><p className="max-w-sm text-soft">Cards are kept in the browser they were made in. If you were signed in, look under My invitations.</p><div className="flex gap-2"><Link className="btn-main" href="/my">My invitations</Link><Link className="btn-line" href="/invitations">Browse designs</Link></div></>}</main>;

  const tabs = TABS.filter(([t]) => t !== 'music' || mode === 'video');
  return (
    <main className="flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center gap-1 border-b border-line px-2 py-1.5 md:gap-2 md:px-3">
        <Link href="/my" className="icon-btn" aria-label="Back to my invitations"><ArrowLeft size={20} /></Link>
        <input aria-label="Card name" maxLength={60} value={project.name} onChange={(e) => change((p) => { p.name = e.target.value; }, 'name')} onBlur={settle} className="min-w-0 max-w-56 flex-1 truncate rounded-md px-2 py-1.5 font-display text-base font-semibold hover:bg-table focus:bg-table focus:outline-none" />
        <span className="hidden text-sm text-soft xl:block">{saveFailed ? 'Not saved' : kept === 'account' ? 'Saved to your account' : 'Saved on this device'}</span>
        {WITH_VIDEO && <div className="mx-auto flex rounded-lg bg-table p-1" role="group" aria-label="Card or video">{([['card', 'Card'], ['video', 'Video']] as const).map(([m, n]) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-9 rounded-md px-3 text-[15px] font-semibold md:px-5 ${mode === m ? 'bg-white shadow-sm' : ''}`}>{n}</button>)}</div>}
        <span className="ml-auto" />
        <button className="icon-btn" aria-label="Undo" disabled={!past.length} onClick={undo}><Undo2 size={19} /></button>
        <button className="icon-btn" aria-label="Redo" disabled={!future.length} onClick={redo}><Redo2 size={19} /></button>
        {mode === 'video' ? <button className="btn-main px-3 md:px-4" onClick={() => { play(false); setSharing(true); }}><Send size={17} />Send</button>
          : <button className="btn-main px-4 md:px-5" onClick={() => void saveProject(project).then(() => { void pushDesign(project).catch(() => {}); router.push(`/finish/${project.id}`); }, () => setSaveFailed(true))}>Next<ArrowRight size={17} /></button>}
      </header>
      {saveFailed && <p role="alert" className="bg-rani px-3 py-2 text-center text-[15px] font-medium text-white">Your changes are not being saved: this browser&apos;s storage is full or blocked. Download the card before you leave.</p>}

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <div className="flex h-[42dvh] shrink-0 flex-col border-line max-md:border-t md:h-auto md:w-[392px] md:flex-row md:border-r">
          <nav aria-label="Tools" className="flex shrink-0 overflow-x-auto border-line max-md:border-b md:w-[84px] md:flex-col md:border-r md:py-2">{tabs.map(([t, n, I]) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`flex min-h-13 min-w-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium md:min-h-16 md:flex-none ${tab === t ? 'bg-rani-tint text-rani-deep' : 'text-soft hover:text-ink'}`}><I size={20} />{n}</button>)}</nav>
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto" key={tab}>
            {tab === 'details' && <DetailsPanel />}{tab === 'edit' && <EditPanel />}{tab === 'add' && <AddPanel />}{tab === 'background' && <BackgroundPanel key={mode} status={status} />}{tab === 'layers' && <LayersPanel />}{tab === 'music' && <MusicPanel />}{tab === 'ai' && <AiPanel status={status} />}
          </div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Stage />
          {mode === 'video' && <div className="flex items-center gap-3 border-t border-line px-3 py-2">
            <button className="btn-line size-12 shrink-0 rounded-full p-0" aria-label={playing ? 'Stop' : 'Play from this scene'} onClick={() => play(!playing)}>{playing ? <Square size={18} /> : <Play size={20} />}</button>
            <ol className="flex min-w-0 flex-1 gap-2 overflow-x-auto p-1">{project.video.map((s, i) => <li key={s.id} className="shrink-0"><button aria-label={`Scene ${i + 1}: ${s.name}`} aria-current={s.id === sceneId} onClick={() => setScene(s.id)} className={`flex items-center gap-2 rounded-lg p-1 pr-2.5 text-left ${s.id === sceneId ? 'bg-rani-tint ring-2 ring-rani' : 'hover:bg-table'}`}><SceneView scene={s} size={VIDEO_SIZE} facts={project.facts} width={34} label="" className="rounded" /><span className="hidden sm:block"><span className="block max-w-24 truncate text-sm font-medium">{s.name}</span><span className="block text-xs text-soft">{s.duration} s</span></span></button></li>)}
              <li className="flex shrink-0 items-center"><button className="icon-btn" aria-label="Copy this scene" onClick={addScene}><Plus size={19} /></button></li></ol>
            <div className="hidden shrink-0 sm:flex"><button className="icon-btn" aria-label="Move scene earlier" disabled={project.video[0].id === sceneId} onClick={() => moveScene(sceneId, -1)}><ChevronLeft size={18} /></button><button className="icon-btn" aria-label="Move scene later" disabled={project.video.at(-1)!.id === sceneId} onClick={() => moveScene(sceneId, 1)}><ChevronRight size={18} /></button><button className="icon-btn" aria-label="Delete scene" disabled={project.video.length < 2} onClick={() => removeScene(sceneId)}><Trash2 size={17} /></button></div>
          </div>}
        </div>
      </div>
      {sharing && <ShareDialog onClose={() => setSharing(false)} />}
    </main>
  );
}
