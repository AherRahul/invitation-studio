'use client';
import { Check, Loader2, Pencil, Sparkles, Undo2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { drawCard, swatchOf } from '../catalog';
import { GROUPS, occasionLabel } from '../catalog/occasions';
import { designFrom } from '../catalog/recipe';
import { api } from '../site/api';
import { Grid } from '../site/Tile';
import { SceneView } from '../studio/editor/SceneView';
import { CARD_SIZES } from '../studio/engine/types';
import { pictureOf } from './picture';
import type { Idea } from './schema';
import type { Desk, Draft, DraftStatus } from './types';

/** Where AI drafts new catalogue cards and a person picks the good ones. Runs only on the owner's computer. */
interface Job { key: number; name: string; stage: 'waiting' | 'drawing' | 'checking' | 'failed'; error?: string }
const STAGE = { waiting: 'Waiting', drawing: 'Drawing', checking: 'Looking it over', failed: 'Failed' };
const TABS: [DraftStatus, string, string][] = [
  ['new', 'To review', 'Nothing is waiting for you. Draft some cards above.'], ['kept', 'Kept', 'Cards you keep wait here until you add them to the catalog.'],
  ['dropped', 'Dropped', 'Cards you drop stay here, so you can change your mind.'], ['shelved', 'In the catalog', 'No drafted card is in the catalog yet.'],
];
/** Three at a time: quicker than one by one, and well inside the API's limits. */
const AT_ONCE = 3;
/** The first request stores the shared instructions; ones that start after it has begun answering reuse them for much less. */
const HEAD_START = 7000;
const money = (n: number) => `$${n.toFixed(2)}`;
const say = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');

export function DeskPage() {
  const [desk, setDesk] = useState<Desk | null>(null), [tab, setTab] = useState<DraftStatus>('new'), [jobs, setJobs] = useState<Job[]>([]), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  const [shelf, setShelf] = useState('weddings'), [count, setCount] = useState(6), [wish, setWish] = useState('');
  const stop = useRef(false), load = () => api<Desk>('/api/drafts').then(setDesk, (e) => setNote(say(e)));
  useEffect(() => { void load(); }, []);

  const put = (d: Draft) => setDesk((now) => { const drafts = now?.drafts ?? []; return { spent: now?.spent ?? 0, drafts: drafts.some((x) => x.id === d.id) ? drafts.map((x) => (x.id === d.id ? d : x)) : [d, ...drafts] }; });
  const look = async (d: Draft, change = '') => { const next = await api<Draft>(`/api/drafts/${d.id}`, 'POST', { picture: await pictureOf(designFrom(d.recipe)), note: change }); put(next); return next; };

  async function run() {
    setNote(''); setBusy(true); setTab('new'); setJobs([]); stop.current = false;
    try {
      const { ideas } = await api<{ ideas: Idea[] }>('/api/drafts/ideas', 'POST', { shelf, count, note: wish }), line = ideas.map((idea, key) => ({ idea, key }));
      setJobs(line.map(({ idea, key }) => ({ key, name: idea.name, stage: 'waiting' })));
      const at = (key: number, more: Partial<Job>) => setJobs((all) => all.map((j) => (j.key === key ? { ...j, ...more } : j)));
      await Promise.all(Array.from({ length: AT_ONCE }, async (_, lane) => {
        await new Promise((r) => setTimeout(r, lane * HEAD_START));
        for (let next = line.shift(); next && !stop.current; next = line.shift()) {
          const { idea, key } = next;
          try {
            at(key, { stage: 'drawing' }); const d = await api<Draft>('/api/drafts', 'POST', { idea }); put(d);
            at(key, { stage: 'checking' }); await look(d);
            setJobs((all) => all.filter((j) => j.key !== key));
          } catch (e) { at(key, { stage: 'failed', error: say(e) }); }
        }
      }));
      setJobs((all) => all.filter((j) => j.stage === 'failed'));
    } catch (e) { setNote(say(e)); }
    await load(); setBusy(false);
  }
  const move = async (d: Draft, status: DraftStatus) => { try { put(await api<Draft>(`/api/drafts/${d.id}`, 'PATCH', { status })); setNote(''); } catch (e) { setNote(say(e)); } };
  async function shelve() {
    try {
      const r = await api<{ added: number; left: number; drafts: Draft[] }>('/api/drafts/shelf', 'POST', {});
      setDesk((now) => ({ spent: now?.spent ?? 0, drafts: r.drafts }));
      setNote(`${r.added} ${r.added === 1 ? 'card is' : 'cards are'} now in the catalog.${r.left ? ` ${r.left} stayed behind because of the problems listed on them.` : ''}`);
    } catch (e) { setNote(say(e)); }
  }

  const drafts = desk?.drafts ?? [], n = (s: DraftStatus) => drafts.filter((d) => d.status === s).length, shown = drafts.filter((d) => d.status === tab);
  const each = drafts.length ? (desk!.spent / drafts.length) : 0.2;
  return <main>
    <div className="bg-table"><div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-10">
      <h1 className="text-4xl font-bold sm:text-5xl">Drafts desk</h1>
      <p className="mt-2 max-w-xl text-lg">Claude drafts new cards and looks each one over. You decide which ones join the catalog.</p>
      <form className="mt-6 grid items-end gap-4 sm:grid-cols-[minmax(0,1.2fr)_8rem] lg:grid-cols-[15rem_8rem_minmax(0,1fr)_auto]" onSubmit={(e) => { e.preventDefault(); void run(); }}>
        <label className="font-semibold">Occasion<select className="field mt-1 h-11 font-normal" value={shelf} onChange={(e) => setShelf(e.target.value)}>{GROUPS.map((g) => <optgroup key={g.id} label={g.short}><option value={g.id}>All {g.short.toLowerCase()}</option>{g.items.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</optgroup>)}</select></label>
        <label className="font-semibold">How many<select className="field mt-1 h-11 font-normal" value={count} onChange={(e) => setCount(Number(e.target.value))}>{[1, 3, 6, 9, 12].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="font-semibold sm:col-span-2 lg:col-span-1">Looking for something in particular?<input className="field mt-1 h-11 font-normal" value={wish} maxLength={600} placeholder="Beach weddings, no flowers, bright colors" onChange={(e) => setWish(e.target.value)} /></label>
        {busy ? <button key="stop" type="button" className="btn-line" onClick={() => { stop.current = true; setNote('Finishing the cards already started. No new ones will begin.'); }}>Stop after these</button> : <button key="go" className="btn-main"><Sparkles size={17} />Draft {count} {count === 1 ? 'card' : 'cards'}</button>}
      </form>
      <p className="mt-3 text-[15px] text-soft">About {money(each * count)} on your Claude key for {count}. {desk && `${money(desk.spent)} spent here so far.`}</p>
    </div></div>

    <div className="mx-auto max-w-7xl px-4 pt-6 lg:px-6">
      <div aria-live="polite">
        {note && <p className="mb-5 rounded-lg bg-rani-tint px-4 py-3">{note}</p>}
        {busy && !jobs.length && <p className="mb-5 flex items-center gap-2"><Loader2 size={18} className="animate-spin" />Thinking of {count} different ideas</p>}
        {jobs.length > 0 && <ul className="mb-6 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{jobs.map((j) => <li key={j.key} className="min-w-0 border-t border-line pt-2"><span className="flex items-center justify-between gap-3"><span className="min-w-0 truncate font-semibold">{j.name}</span><span className="flex shrink-0 items-center gap-1.5 text-sm text-soft">{(j.stage === 'drawing' || j.stage === 'checking') && <Loader2 size={14} className="animate-spin" />}{STAGE[j.stage]}</span></span>{j.error && <span className="text-sm text-rani">{j.error}</span>}</li>)}</ul>}
      </div>
      <div className="flex flex-wrap items-center gap-2 pb-6">
        {TABS.map(([id, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`inline-flex min-h-10 items-center rounded-full px-4 text-[15px] font-medium ${tab === id ? 'bg-ink text-white' : 'bg-table hover:bg-line'}`}>{name} {n(id)}</button>)}
        {n('kept') > 0 && <button type="button" className="btn-main sm:ml-auto" disabled={busy} title={busy ? 'Wait until drafting has finished' : undefined} onClick={() => void shelve()}>Add {n('kept')} kept to the catalog</button>}
      </div>
      {desk && !shown.length && <p className="rounded-2xl bg-table px-6 py-12 text-center">{TABS.find(([id]) => id === tab)![2]}</p>}
      <Grid>{shown.map((d) => <DraftTile key={d.id} draft={d} move={(s) => move(d, s)} look={(change) => look(d, change)} waiting={busy && !d.looked} />)}</Grid>
    </div>
  </main>;
}

function DraftTile({ draft: d, move, look, waiting }: { draft: Draft; move: (s: DraftStatus) => Promise<void>; look: (change?: string) => Promise<unknown>; waiting: boolean }) {
  const design = useMemo(() => designFrom(d.recipe), [d.recipe]), cards = useMemo(() => design.ways.map((_, i) => drawCard(design, i)), [design]), size = CARD_SIZES[design.shape];
  const [way, setWay] = useState(0), [asking, setAsking] = useState(false), [change, setChange] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), big = useRef<HTMLDialogElement>(null);
  const work = async (text?: string) => { setBusy(true); setError(''); try { await look(text); setAsking(false); setChange(''); } catch (e) { setError(say(e)); } setBusy(false); };
  const picks = <div className="flex flex-wrap gap-2">
    {d.status !== 'kept' && d.status !== 'shelved' && <button type="button" className="btn-main px-3" disabled={busy} onClick={() => { big.current?.close(); void move('kept'); }}><Check size={16} />Keep</button>}
    {d.status === 'new' && <button type="button" className="btn-line px-3" disabled={busy} onClick={() => { big.current?.close(); void move('dropped'); }}><X size={16} />Drop</button>}
    {(d.status === 'kept' || d.status === 'dropped') && <button type="button" className="btn-line px-3" disabled={busy} onClick={() => { big.current?.close(); void move('new'); }}><Undo2 size={16} />Back to review</button>}
    {d.status === 'shelved' && <button type="button" className="btn-line px-3" onClick={() => { big.current?.close(); void move('kept'); }}><Undo2 size={16} />Take it out</button>}
  </div>;
  return <article className="min-w-0" aria-label={design.name}>
    <button type="button" className="flex aspect-[5/7] w-full items-center justify-center" aria-label={`See ${design.name} large, in all three colors`} onClick={() => big.current?.showModal()}><SceneView scene={cards[way]} size={size} facts={design.facts} label="" className="rounded-sm shadow-[0_2px_10px_rgb(33_19_47/0.18)]" /></button>
    <div className="mt-2.5 flex items-center justify-between gap-2"><h2 className="min-w-0 truncate font-sans text-[15px] font-semibold">{design.name}</h2><span className="flex shrink-0">{design.ways.map((w, i) => <button key={i} type="button" aria-label={w.name} title={w.name} aria-pressed={way === i} onClick={() => setWay(i)} className="p-1"><span className={`block size-5 rounded-full border border-black/15 ${way === i ? 'ring-2 ring-ink ring-offset-1' : ''}`} style={{ background: swatchOf(design, i) }} /></button>)}</span></div>
    <p className="text-sm text-soft">{occasionLabel(design.for[0])}{d.looked ? '' : waiting ? ' - being checked' : ' - not checked yet'}</p>
    {d.faults.map((f) => <p key={f} className="mt-1 text-sm text-rani">{f}</p>)}
    {d.status === 'dropped' && d.notes.length > 0 && <p className="mt-1 text-sm">{d.notes[0]}</p>}
    <div className="mt-2.5">{picks}</div>
    {d.status !== 'shelved' && !waiting && (asking
      ? <form className="mt-2.5" onSubmit={(e) => { e.preventDefault(); void work(change); }}><textarea autoFocus rows={2} maxLength={600} className="field" aria-label="What should change?" placeholder="Make the names bigger" value={change} onChange={(e) => setChange(e.target.value)} /><div className="mt-2 flex gap-2"><button className="btn-main px-3" disabled={busy || change.trim().length < 3}>{busy ? <><Loader2 size={16} className="animate-spin" />Changing</> : 'Change it'}</button><button type="button" className="btn-quiet" disabled={busy} onClick={() => setAsking(false)}>Cancel</button></div></form>
      : <div className="mt-1 -ml-3 flex flex-wrap"><button type="button" className="btn-quiet text-sm" disabled={busy} onClick={() => setAsking(true)}><Pencil size={14} />Ask for a change</button>{!d.looked && <button type="button" className="btn-quiet text-sm" disabled={busy} onClick={() => void work()}>{busy ? 'Checking' : 'Have Claude check it'}</button>}</div>)}
    {error && <p role="alert" className="mt-1 text-sm text-rani">{error}</p>}
    <dialog ref={big} aria-label={design.name} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="m-auto max-h-[94dvh] w-[min(1240px,96vw)] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink backdrop:bg-ink/60 open:flex">
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-3"><div className="min-w-0"><h2 className="text-xl font-bold">{design.name}</h2><p className="text-[15px] text-soft">{design.about}</p></div><button type="button" className="icon-btn" aria-label="Close" onClick={() => big.current?.close()}><X size={20} /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-table p-5"><div className="grid gap-5 sm:grid-cols-3">{cards.map((s, i) => <figure key={i} className="min-w-0"><SceneView scene={s} size={size} facts={design.facts} label={`${design.name} in ${design.ways[i].name}`} className="rounded-sm shadow" /><figcaption className="mt-2 text-center text-sm">{design.ways[i].name}</figcaption></figure>)}</div>{d.notes.length > 0 && <div className="mt-5"><h3 className="font-bold">Claude's notes</h3><ul className="mt-1 list-disc pl-5 text-[15px]">{d.notes.map((t) => <li key={t}>{t}</li>)}</ul></div>}</div>
      <div className="border-t border-line px-5 py-3">{picks}</div>
    </dialog>
  </article>;
}
