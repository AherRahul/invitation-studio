'use client';
import { Loader2, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { designOf } from '../catalog';
import type { Card, EventInfo } from '../events/types';
import { dayText, timeText } from '../events/when';
import { api, goTo, useSaved, type Me } from '../site/api';
import { Grid, Tile } from '../site/Tile';
import { SceneView } from '../studio/editor/SceneView';
import { cardSize, type Project } from '../studio/engine/types';
import { leave, myDesigns, removeDesign } from './sync';

export type MyTab = 'cards' | 'events' | 'saved' | 'account';
export interface MyEvent { id: string; info: EventInfo; card: Card; closed: boolean; yes: number; waiting: number; heads: number }

export function Mine({ me, events, tab }: { me: Me | null; events: MyEvent[]; tab: MyTab }) {
  const tabs: [MyTab, string][] = [['cards', 'Cards'], ['events', 'Guest lists'], ['saved', 'Saved'], ...(me ? [['account', 'Account'] as [MyTab, string]] : [])];
  return <main className="mx-auto max-w-7xl px-4 pt-10 lg:px-6">
    <h1 className="text-4xl font-bold sm:text-5xl">My invitations</h1>
    {!me && <p className="mt-3 max-w-2xl text-lg">You are not logged in, so your cards are only in this browser. <Link href="/login?new=1&next=/my" className="font-semibold text-rani underline">Create an account</Link> or <Link href="/login?next=/my" className="font-semibold text-rani underline">log in</Link> to keep them safe and collect replies.</p>}
    <nav aria-label="My invitations" className="strip mt-6 flex gap-1 shadow-[inset_0_-1px_var(--color-line)]">{tabs.map(([t, n]) => <Link key={t} href={t === 'cards' ? '/my' : `/my?tab=${t}`} aria-current={tab === t ? 'page' : undefined} className={`flex min-h-12 shrink-0 items-center border-b-3 px-3 font-semibold sm:px-4 ${tab === t ? 'border-rani text-rani' : 'border-transparent hover:border-line'}`}>{n}</Link>)}</nav>
    <div className="pt-8">{tab === 'cards' ? <Cards /> : tab === 'events' ? <Events events={events} me={me} /> : tab === 'saved' ? <Saved /> : me && <Account me={me} />}</div>
  </main>;
}

const Empty = ({ title, text, to, action }: { title: string; text: string; to: string; action: string }) => <div className="rounded-2xl bg-table px-6 py-14 text-center"><h2 className="text-2xl font-bold">{title}</h2><p className="mx-auto mt-2 max-w-md text-soft">{text}</p><Link href={to} className="btn-main mt-5">{action}</Link></div>;

function Cards() {
  const [list, setList] = useState<Project[] | null>(null), [doomed, setDoomed] = useState<Project | null>(null), [error, setError] = useState('');
  useEffect(() => { let on = true; void myDesigns().then((l) => { if (on) setList(l); }); return () => { on = false; }; }, []);
  if (!list) return <p className="flex items-center gap-2 text-soft"><Loader2 size={18} className="animate-spin" />Looking for your cards...</p>;
  if (!list.length) return <Empty title="No cards yet" text="Pick a design and press Customize. It is saved here as you work." to="/invitations" action="Browse designs" />;
  return <>
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
      <Link href="/invitations" className="flex aspect-[5/7] flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-soft/50 font-semibold text-rani hover:border-rani"><Plus size={28} />New card</Link>
      {list.map((p) => <article key={p.id} className="min-w-0">
        <Link href={`/studio/${p.id}`} aria-label={`Edit ${p.name}`} className="flex aspect-[5/7] items-center justify-center bg-table p-3"><SceneView scene={p.card} size={cardSize(p)} facts={p.facts} label="" className="max-h-full rounded-sm shadow" /></Link>
        <h2 className="mt-2 truncate font-sans font-semibold">{p.name}</h2><p className="truncate text-sm text-soft">{p.facts.names || p.facts.title || 'No names yet'}</p>
        <div className="-ml-2 mt-0.5 flex"><Link href={`/studio/${p.id}`} className="icon-btn" aria-label={`Edit ${p.name}`} title="Edit"><Pencil size={17} /></Link><Link href={`/finish/${p.id}`} className="icon-btn" aria-label={`Send or print ${p.name}`} title="Send, print or download"><Send size={17} /></Link><button className="icon-btn" aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setDoomed(p)}><Trash2 size={17} /></button></div>
      </article>)}
    </div>
    {error && <p role="alert" className="mt-4 font-medium text-rani">{error}</p>}
    {doomed && <Ask title={`Delete ${doomed.name}?`} text="The card is removed from this browser and your account. Invitation pages you already sent keep their picture and replies." yes="Delete card" onYes={() => void removeDesign(doomed).then(() => setList(list.filter((x) => x.id !== doomed.id)), (e: Error) => setError(e.message))} onClose={() => setDoomed(null)} />}
  </>;
}

/** A question before something that cannot be undone. */
export function Ask({ title, text, yes, onYes, onClose }: { title: string; text: string; yes: string; onYes: () => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { box.current?.showModal(); }, []);
  return <dialog ref={box} onClose={onClose} aria-labelledby="ask-title" className="m-auto w-[min(420px,calc(100vw-24px))] rounded-2xl bg-white p-6 text-ink backdrop:bg-ink/60"><h2 id="ask-title" className="text-2xl font-bold">{title}</h2><p className="mt-2 text-soft">{text}</p><div className="mt-6 flex justify-end gap-2"><button className="btn-line" autoFocus onClick={() => box.current?.close()}>Keep it</button><button className="btn-main" onClick={() => { onYes(); box.current?.close(); }}>{yes}</button></div></dialog>;
}

function Events({ events, me }: { events: MyEvent[]; me: Me | null }) {
  if (!me) return <Empty title="Guest lists need an account" text="So that replies are still here tomorrow, and only you can read them." to="/login?new=1&next=/my?tab=events" action="Create an account" />;
  if (!events.length) return <Empty title="No guest lists yet" text="Finish a card, press Next, then Invite people online." to="/my" action="Go to my cards" />;
  return <ul>{events.map((e) => <li key={e.id} className="border-b border-line first:border-t"><Link href={`/host/${e.id}`} className="flex items-center gap-5 py-4 hover:bg-table sm:px-3">
    <span className="flex h-24 w-20 shrink-0 items-center justify-center"><SceneView scene={e.card.scene} size={e.card.size} facts={e.card.facts} label="" className="max-h-24 rounded-sm shadow" /></span>
    <span className="min-w-0 flex-1"><span className="block truncate font-display text-xl font-bold">{e.info.title}</span><span className="block truncate text-soft">{dayText(e.info.start)}, {timeText(e.info.start)}</span>{e.closed && <span className="text-sm font-semibold text-rani-deep">Replies closed</span>}</span>
    <span className="shrink-0 text-right"><span className="block font-display text-2xl leading-none font-bold">{e.heads}</span><span className="text-sm text-soft">coming</span></span><span className="hidden shrink-0 text-right sm:block"><span className="block font-display text-2xl leading-none font-bold">{e.waiting}</span><span className="text-sm text-soft">waiting</span></span></Link></li>)}</ul>;
}

function Saved() {
  const list = useSaved().filter((s) => designOf(s));
  return list.length ? <Grid>{list.map((s) => <Tile key={s} slug={s} />)}</Grid> : <Empty title="Nothing saved yet" text="Press the heart on any design and it waits for you here." to="/invitations" action="Browse designs" />;
}

function Account({ me }: { me: Me }) {
  const router = useRouter(), [busy, setBusy] = useState(false), [error, setError] = useState(''), [closing, setClosing] = useState(false), [pass, setPass] = useState('');
  return <div className="max-w-lg">
    <p className="font-display text-2xl font-bold">{me.name}</p><p className="text-soft">{me.email}</p>
    <button className="btn-line mt-5" disabled={busy} onClick={() => { setBusy(true); void leave(me).then(() => goTo('/'), (e: Error) => { setError(e.message); setBusy(false); }); }}>Log out</button>
    <p className="mt-2 text-[15px] text-soft">Cards saved to your account are cleared from this browser when you log out.</p>
    <section className="mt-12 border-t border-line pt-6"><h2 className="text-xl font-bold">Delete account</h2><p className="mt-1 text-soft">Removes your cards, invitation pages and every guest list. Links you sent stop working. This cannot be undone.</p>
      {!closing ? <button className="btn-line mt-4" onClick={() => setClosing(true)}>Delete my account</button> :
        <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setBusy(true); setError(''); void api('/api/me', 'DELETE', { password: pass }).then(() => goTo('/'), (x: Error) => { setError(x.message); setBusy(false); router.refresh(); }); }}><label className="min-w-0 flex-1 text-sm font-medium">Type your password to confirm<input type="password" autoComplete="current-password" required value={pass} onChange={(e) => setPass(e.target.value)} className="field mt-1 min-h-11" /></label><button className="btn-main" disabled={busy}>Delete everything</button></form>}
      {error && <p role="alert" className="mt-3 font-medium text-rani">{error}</p>}</section>
  </div>;
}
