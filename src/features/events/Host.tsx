'use client';
import { BellRing, Copy, Download, ExternalLink, Link2, Loader2, Lock, LockOpen, Mail, MessageCircle, MessageSquare, Pencil, QrCode, Search, Trash2, UserPlus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Ask } from '../account/Mine';
import { api } from '../site/api';
import { SceneView } from '../studio/editor/SceneView';
import { readPeople } from './names';
import { counts, guestLink, headsText, type Card, type EventInfo, type Guest, type Status } from './types';
import { farAway, whenText } from './when';

export interface HostProps { id: string; code: string; info: EventInfo; card: Card; closed: boolean; shutReason: string | null; first: Guest[]; mail: { ready: boolean; left: number } }
const SAY: Record<Status, { name: string; color: string }> = { yes: { name: 'Yes', color: '#1d7a4f' }, maybe: { name: 'Maybe', color: '#8a5a00' }, no: { name: 'No', color: '#a30f47' }, waiting: { name: 'No answer', color: '#6a5f78' } };
const short = (n: number) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(n);

export function Host({ id, code, info, card, closed, shutReason, first, mail }: HostProps) {
  const router = useRouter(), [guests, setGuests] = useState(first), [show, setShow] = useState<Status | 'all'>('all'), [q, setQ] = useState(''), [left, setLeft] = useState(mail.left);
  const [open, setOpen] = useState<'add' | 'qr' | 'delete' | Guest | null>(null), [busy, setBusy] = useState(''), [note, setNote] = useState(''), [error, setError] = useState('');
  const [origin, setOrigin] = useState(''), [zone, setZone] = useState(false);
  useEffect(() => { setOrigin(location.origin); setZone(farAway(info.start, info.tz)); }, [info]);
  // Replies arrive while this page is open, so look again whenever it comes back into view.
  useEffect(() => {
    const look = () => { if (document.visibilityState === 'visible') void api<{ guests: Guest[] }>(`/api/events/${id}/guests`).then((r) => setGuests(r.guests), () => {}); };
    const timer = setInterval(look, 30_000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, [id]);

  const n = counts(guests), link = guestLink(origin, code), when = whenText(info.start, info.end, info.tz);
  const words = (url: string, name?: string) => `${name ? `Hi ${name.split(' ')[0]}! ` : ''}You are invited to ${info.title}, ${when}. Open your invitation and reply here: ${url}`;
  const act = async (name: string, job: () => Promise<{ guests?: Guest[] } | void>, done?: string) => {
    setBusy(name); setError(''); setNote('');
    try { const r = await job(); if (r?.guests) setGuests(r.guests); if (done) setNote(done); return true; } catch (e) { setError((e as Error).message); return false; } finally { setBusy(''); }
  };
  const copy = (text: string, done: string) => act('copy', async () => { try { await navigator.clipboard.writeText(text); } catch { throw new Error(`Copying is blocked here. The link is ${text}`); } }, done);
  const email = (list: Guest[]) => act('mail', async () => { const r = await api<{ sent: number; failed: string[]; guests: Guest[] }>(`/api/events/${id}/send`, 'POST', { ids: list.map((g) => g.id), by: 'email' }); setLeft((x) => x - r.sent); setNote(`Sent to ${r.sent} ${r.sent === 1 ? 'person' : 'people'}.${r.failed.length ? ` Could not reach ${r.failed.join(', ')}.` : ''}`); return r; });
  const byHand = (g: Guest) => { void act('hand', () => api<{ guests: Guest[] }>(`/api/events/${id}/send`, 'POST', { ids: [g.id], by: 'hand' })); };

  const reach = guests.filter((g) => g.status === 'waiting' && g.email), fresh = reach.filter((g) => !g.sent_at), again = reach.filter((g) => g.sent_at);
  const rows = guests.filter((g) => (show === 'all' || g.status === show) && (!q.trim() || `${g.name} ${g.email} ${g.message}`.toLowerCase().includes(q.trim().toLowerCase())));

  return <main className="mx-auto max-w-6xl px-4 pt-8 lg:px-6">
    <Link href="/my?tab=events" className="text-[15px] text-soft hover:underline">All guest lists</Link>
    <header className="mt-3 flex items-start gap-5 sm:gap-8"><div className="w-24 shrink-0 sm:w-36"><SceneView finished scene={card.scene} size={card.size} facts={card.facts} label="Your card" className="rounded-sm shadow-[0_6px_22px_rgb(33_19_47/0.25)]" /></div>
      <div className="min-w-0 flex-1"><h1 className="text-3xl font-bold break-words sm:text-5xl">{info.title}</h1><p className="mt-2 text-lg">{whenText(info.start, info.end, info.tz, zone)}</p>{(info.place || info.address) && <p className="text-soft">{[info.place, info.address].filter(Boolean).join(', ')}</p>}
        <div className="mt-4 flex flex-wrap gap-2 max-sm:hidden">{actions()}</div></div></header>
    <div className="mt-4 flex flex-wrap gap-2 sm:hidden">{actions()}</div>
    {shutReason && <p className="mt-5 rounded-xl bg-haldi/25 px-4 py-3">{closed ? 'You have closed replies. Guests can still see the page but cannot answer.' : 'The last day for replies has passed, so guests can no longer answer. Change the date under Edit details to let them.'}</p>}

    <section aria-label="Totals" className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
      {([['yes', n.adults + n.kids, 'coming', info.kids && n.kids ? headsText(n.adults, n.kids) : `${n.yes} ${n.yes === 1 ? 'reply' : 'replies'}`], ['maybe', n.maybe, 'maybe', ''], ['no', n.no, 'not coming', ''], ['waiting', n.waiting, 'no answer yet', '']] as const).map(([s, v, l, more]) => <div key={s} className="bg-white p-4 sm:p-5"><p className="font-display text-4xl leading-none font-bold sm:text-5xl" style={{ color: s === 'waiting' ? undefined : SAY[s].color }} data-testid={`count-${s}`}>{v}</p><p className="mt-1.5 font-medium">{l}</p>{more && <p className="text-sm text-soft">{more}</p>}</div>)}
    </section>

    <section className="mt-10 rounded-2xl bg-table p-5 sm:p-6"><h2 className="text-2xl font-bold">One link for everyone</h2><p className="mt-1 text-soft">Post it in a group chat. Anyone who opens it can answer, and lands on your list.</p>
      <div className="mt-4 flex flex-wrap gap-2"><input readOnly aria-label="Invitation link" value={link} onFocus={(e) => e.target.select()} className="field min-h-11 min-w-0 flex-1 basis-64" /><button className="btn-main" onClick={() => void copy(link, 'Link copied')}><Link2 size={17} />Copy link</button></div>
      <div className="mt-3 flex flex-wrap gap-2"><a className="btn-line" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(words(link))}`}><MessageCircle size={17} />WhatsApp</a><a className="btn-line" href={`sms:?&body=${encodeURIComponent(words(link))}`}><MessageSquare size={17} />Text</a><a className="btn-line" href={`mailto:?subject=${encodeURIComponent(`You are invited to ${info.title}`)}&body=${encodeURIComponent(words(link))}`}><Mail size={17} />Email app</a><button className="btn-line" onClick={() => setOpen('qr')}><QrCode size={17} />QR code</button></div></section>

    <section className="mt-12"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-3xl font-bold">Guest list</h2><div className="flex flex-wrap gap-2"><button className="btn-main" onClick={() => setOpen('add')}><UserPlus size={17} />Add guests</button>{guests.length > 0 && <a className="btn-line" href={`/api/events/${id}/guests.csv`} download><Download size={17} />Spreadsheet</a>}</div></div>
      {guests.length > 0 && <>
        {reach.length > 0 && (mail.ready ? <div className="mt-4 flex flex-wrap items-center gap-2">{fresh.length > 0 && <button className="btn-line" disabled={!!busy || left < 1} onClick={() => void email(fresh.slice(0, left))}><Mail size={17} />Email {Math.min(fresh.length, Math.max(left, 1))} {fresh.length === 1 ? 'invitation' : 'invitations'}</button>}{again.length > 0 && <button className="btn-line" disabled={!!busy || left < 1} onClick={() => void email(again.slice(0, left))}><BellRing size={17} />Remind {Math.min(again.length, Math.max(left, 1))} who {again.length === 1 ? 'has' : 'have'} not answered</button>}<span className="text-[15px] text-soft">{left} of today&apos;s emails left. Replies go to your address.</span></div>
          : <p className="mt-3 text-[15px] text-soft">This site cannot send email by itself yet, so use the buttons beside each name. They open your own apps with a personal link filled in.</p>)}
        <div className="mt-5 flex flex-wrap items-center gap-3"><div className="flex flex-wrap gap-1.5" role="group" aria-label="Show">{(['all', 'yes', 'maybe', 'no', 'waiting'] as const).map((s) => <button key={s} aria-pressed={show === s} onClick={() => setShow(s)} className={`min-h-10 rounded-full px-4 text-[15px] font-medium ${show === s ? 'bg-ink text-white' : 'bg-table hover:bg-line'}`}>{s === 'all' ? `All ${guests.length}` : `${SAY[s].name} ${n[s]}`}</button>)}</div>
          {guests.length > 8 && <label className="relative ml-auto w-full sm:w-60"><span className="sr-only">Find a guest</span><Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a guest" className="field min-h-10 pl-9" /></label>}</div></>}
      <p role="status" className="mt-3 min-h-6 text-[15px]">{busy === 'mail' ? 'Sending...' : note}</p>{error && <p role="alert" className="font-medium text-rani">{error}</p>}

      {guests.length === 0 ? <div className="rounded-2xl border-2 border-dashed border-line px-6 py-12 text-center"><h3 className="text-xl font-bold">Nobody here yet</h3><p className="mx-auto mt-1.5 max-w-md text-soft">Share the link above, or add names to give each person their own link and see who has not answered.</p></div>
        : rows.length === 0 ? <p className="py-8 text-soft">Nobody matches that.</p>
          : <ul data-testid="guests">{rows.map((g) => { const url = guestLink(origin, code, g.token), tel = g.phone.replace(/[^\d+]/g, ''), state = g.replied_at ? `Answered ${short(g.replied_at)}` : g.opened_at ? `Opened ${short(g.opened_at)}` : g.reminded_at ? `Reminded ${short(g.reminded_at)}` : g.sent_at ? `Invited ${short(g.sent_at)}` : 'Not invited yet';
            return <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-line py-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_184px]">
              <div className="min-w-0"><p className="truncate font-semibold">{g.name}</p><p className="truncate text-sm text-soft">{[g.email, g.phone].filter(Boolean).join(', ') || (g.source === 'guest' ? 'Came through your link' : 'No contact details')}</p></div>
              <div className="min-w-0 max-md:col-span-2 max-md:row-start-2"><p className="truncate"><span className="font-semibold" style={{ color: SAY[g.status].color }}>{SAY[g.status].name}</span>{g.adults + g.kids > 0 && <span>, {headsText(g.adults, g.kids)}</span>}<span className="text-sm text-soft"> - {state}</span></p>{g.message && <p className="text-[15px] break-words text-soft">&ldquo;{g.message}&rdquo;</p>}</div>
              <div className="flex justify-end max-md:col-start-2 max-md:row-start-1">
                {g.status === 'waiting' && <><a className="icon-btn" title="WhatsApp" aria-label={`WhatsApp ${g.name}`} target="_blank" rel="noreferrer" href={`https://wa.me/${tel.replace(/\D/g, '')}?text=${encodeURIComponent(words(url, g.name))}`} onClick={() => byHand(g)}><MessageCircle size={18} /></a>
                  {g.phone && <a className="icon-btn max-sm:hidden" title="Text" aria-label={`Text ${g.name}`} href={`sms:${tel}?&body=${encodeURIComponent(words(url, g.name))}`} onClick={() => byHand(g)}><MessageSquare size={18} /></a>}
                  {g.email && <a className="icon-btn max-sm:hidden" title="Your email app" aria-label={`Write to ${g.name}`} href={`mailto:${encodeURIComponent(g.email)}?subject=${encodeURIComponent(`You are invited to ${info.title}`)}&body=${encodeURIComponent(words(url, g.name))}`} onClick={() => byHand(g)}><Mail size={18} /></a>}</>}
                <button className="icon-btn" title="Copy their link" aria-label={`Copy the link for ${g.name}`} onClick={() => { void copy(url, `Link for ${g.name} copied`); }}><Copy size={17} /></button>
                <button className="icon-btn" title="Edit" aria-label={`Edit ${g.name}`} onClick={() => setOpen(g)}><Pencil size={17} /></button></div></li>; })}</ul>}
    </section>

    {open === 'add' && <Add onClose={() => setOpen(null)} onAdd={(people) => act('add', async () => { const r = await api<{ added: number; skipped: number; guests: Guest[] }>(`/api/events/${id}/guests`, 'POST', { guests: people }); setNote(`${r.added} added.${r.skipped ? ` ${r.skipped} already on the list.` : ''}`); return r; })} error={error} />}
    {open === 'qr' && <Qr link={link} title={info.title} onClose={() => setOpen(null)} />}
    {open && typeof open === 'object' && <Edit g={open} info={info} error={error} onClose={() => setOpen(null)} onSave={(g) => act('edit', () => api<{ guests: Guest[] }>(`/api/events/${id}/guests`, 'PATCH', g), 'Saved')} onRemove={() => act('remove', () => api<{ guests: Guest[] }>(`/api/events/${id}/guests`, 'DELETE', { ids: [open.id] }), `${open.name} removed`)} />}
    {open === 'delete' && <Ask title="Delete this event?" text="The invitation page stops working and the guest list is gone for good. Your card stays." yes="Delete event" onYes={() => void act('delete', async () => { await api(`/api/events/${id}`, 'DELETE'); router.push('/my?tab=events'); router.refresh(); })} onClose={() => setOpen(null)} />}
  </main>;

  function actions() {
    return <><a className="btn-line" href={`/i/${code}`} target="_blank" rel="noreferrer"><ExternalLink size={17} />See guest page</a><Link className="btn-line" href={`/host/${id}/edit`}><Pencil size={16} />Edit details</Link>
      <button className="btn-line" disabled={!!busy} onClick={() => void act('close', async () => { await api(`/api/events/${id}`, 'PATCH', { closed: !closed }); router.refresh(); })}>{closed ? <LockOpen size={16} /> : <Lock size={16} />}{closed ? 'Open replies' : 'Close replies'}</button><button className="btn-line" aria-label="Delete event" onClick={() => setOpen('delete')}><Trash2 size={16} /></button></>;
  }
}

function Sheet({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: (close: () => void) => ReactNode }) {
  const box = useRef<HTMLDialogElement>(null), close = () => box.current?.close();
  useEffect(() => { box.current?.showModal(); }, []);
  return <dialog ref={box} onClose={onClose} aria-label={title} className="m-auto max-h-[92dvh] w-[min(520px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink backdrop:bg-ink/60 open:flex">
    <header className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5"><h2 className="text-xl font-bold">{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X size={20} /></button></header>
    <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>{foot && <footer className="flex flex-wrap gap-2 border-t border-line p-4">{foot(close)}</footer>}</dialog>;
}

function Add({ onAdd, onClose, error }: { onAdd: (p: { name: string; email: string; phone: string }[]) => Promise<boolean>; onClose: () => void; error: string }) {
  const [text, setText] = useState(''), [busy, setBusy] = useState(false), people = readPeople(text);
  return <Sheet title="Add guests" onClose={onClose} foot={(close) => <button className="btn-main flex-1" disabled={!people.length || busy} onClick={() => { setBusy(true); void onAdd(people).then((ok) => { setBusy(false); if (ok) close(); }); }}>{busy && <Loader2 size={17} className="animate-spin" />}{people.length ? `Add ${people.length} ${people.length === 1 ? 'guest' : 'guests'}` : 'Add guests'}</button>}>
    <label className="block font-medium">One person per line<textarea autoFocus rows={7} className="field mt-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={'Maria Lopez, maria@example.com\nDev Shah, 555 0134\nGrandpa Joe'} /></label>
    <p className="mt-2 text-[15px] text-soft">A name is enough. Add an email or phone number if you want to send them their own link. You can paste a column from a spreadsheet.</p>
    {people.some((p) => p.email || p.phone) && <ul className="mt-3 text-[15px]">{people.slice(0, 5).map((p, i) => <li key={i} className="truncate border-t border-line py-1.5"><span className="font-medium">{p.name}</span> <span className="text-soft">{[p.email, p.phone].filter(Boolean).join(', ')}</span></li>)}{people.length > 5 && <li className="border-t border-line py-1.5 text-soft">and {people.length - 5} more</li>}</ul>}
    {error && <p role="alert" className="mt-3 font-medium text-rani">{error}</p>}</Sheet>;
}

function Edit({ g, info, error, onSave, onRemove, onClose }: { g: Guest; info: EventInfo; error: string; onSave: (g: object) => Promise<boolean>; onRemove: () => Promise<boolean>; onClose: () => void }) {
  const [x, setX] = useState({ id: g.id, name: g.name, email: g.email, phone: g.phone, status: g.status, adults: g.adults || 1, kids: g.kids }), set = (n: Partial<typeof x>) => setX({ ...x, ...n }), coming = x.status === 'yes' || x.status === 'maybe';
  return <Sheet title="Edit guest" onClose={onClose} foot={(close) => <><button className="btn-line" onClick={() => void onRemove().then((ok) => { if (ok) close(); })}><Trash2 size={16} />Remove</button><button className="btn-main flex-1" onClick={() => void onSave({ ...x, adults: coming ? x.adults : 0, kids: coming ? x.kids : 0 }).then((ok) => { if (ok) close(); })}>Save</button></>}>
    <div className="space-y-4"><label className="block text-[15px] font-medium">Name<input maxLength={80} className="field mt-1 min-h-11" value={x.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-[15px] font-medium">Email<input type="email" className="field mt-1 min-h-11" value={x.email} onChange={(e) => set({ email: e.target.value })} /></label><label className="block text-[15px] font-medium">Phone, with country code<input type="tel" className="field mt-1 min-h-11" value={x.phone} onChange={(e) => set({ phone: e.target.value })} /></label></div>
      <label className="block text-[15px] font-medium">Answer<select className="field mt-1 min-h-11" value={x.status} onChange={(e) => set({ status: e.target.value as Status })}>{(['waiting', 'yes', 'maybe', 'no'] as const).map((s) => <option key={s} value={s}>{SAY[s].name}</option>)}</select></label>
      {coming && <div className="grid grid-cols-2 gap-4"><label className="block text-[15px] font-medium">Adults<input type="number" min={0} max={20} className="field mt-1 min-h-11" value={x.adults} onChange={(e) => set({ adults: Math.min(20, Math.max(0, Number(e.target.value))) })} /></label>{info.kids && <label className="block text-[15px] font-medium">Children<input type="number" min={0} max={20} className="field mt-1 min-h-11" value={x.kids} onChange={(e) => set({ kids: Math.min(20, Math.max(0, Number(e.target.value))) })} /></label>}</div>}
      {error && <p role="alert" className="font-medium text-rani">{error}</p>}</div></Sheet>;
}

function Qr({ link, title, onClose }: { link: string; title: string; onClose: () => void }) {
  const [src, setSrc] = useState('');
  useEffect(() => { void import('qrcode').then((m) => m.toDataURL(link, { width: 900, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#21132f', light: '#ffffff' } })).then(setSrc); }, [link]);
  return <Sheet title="QR code" onClose={onClose}><p className="text-soft">Print it on the back of a paper card. Pointing a phone camera at it opens your invitation page.</p>{src && <><img src={src} alt={`QR code for ${title}`} className="mx-auto mt-3 w-64" /><a href={src} download="invitation-qr.png" className="btn-main mt-3 w-full"><Download size={17} />Download</a></>}</Sheet>;
}
