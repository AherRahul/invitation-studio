'use client';
import { Loader2, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { openDesign, pushDesign, pushFile } from '../account/sync';
import { makeJpg } from '../finish/files';
import { api, whoAmI } from '../site/api';
import { saveAsset } from '../studio/editor/assets';
import { SceneView } from '../studio/editor/SceneView';
import { cardSize, type Project } from '../studio/engine/types';
import { sameCard, type Card, type EventInfo } from './types';
import { dayText, eventTitle, readCard } from './when';

const cardFrom = (p: Project): Card => ({ scene: p.card, size: { w: cardSize(p).w, h: cardSize(p).h }, facts: p.facts, tint: accentOf([...p.palette, p.card.background.colors[0]]) });
/** The liveliest colour of a design. The envelope and the page around it are tinted with it. */
function accentOf(colors: string[]) {
  const life = (hex: string) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(...c), lo = Math.min(...c); return (hi - lo) * (1 - Math.abs((hi + lo) / 2 - 0.5)); };
  return colors.map((c) => c.slice(0, 7)).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).sort((a, b) => life(b) - life(a))[0] ?? '#c9185b';
}
/** First guess at the form, read off the card. */
function infoFrom(p: Project, me: string): EventInfo {
  const f = p.facts, [place = '', ...rest] = f.venue.split('\n').map((x) => x.trim()).filter(Boolean), flat = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();
  return { title: eventTitle(f.names, f.title) || p.name, hosts: flat(f.hosts) || me, ...readCard(f.date, f.time), tz: '', place, address: rest.join(', '), note: '', links: [], maybe: true, party: 4, kids: true, names: false, deadline: null, notify: true };
}
const zones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch { return []; } };

/** The details behind the invitation page. Used for a new event and for changing one. */
export function Setup({ card, event, hostName }: { card: string | null; event?: { id: string; design: string | null; info: EventInfo; card: Card }; hostName: string }) {
  const router = useRouter(), [p, setP] = useState<Project | null | undefined>(undefined), [i, setI] = useState<EventInfo | null>(event?.info ?? null), [fresh, setFresh] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => {
    const id = card ?? event?.design;
    if (!id) { setP(null); return; }
    void openDesign(id).then((x) => { setP(x); if (x && !event) setI({ ...infoFrom(x, hostName), tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York' }); });
  }, [card, event, hostName]);
  if (p === undefined) return <main className="mx-auto max-w-xl px-5 py-24 text-center">Opening your card...</main>;
  if (!i) return <main className="mx-auto max-w-xl px-5 py-20 text-center"><h1 className="text-4xl font-bold">Pick a card first</h1><p className="mt-3 text-soft">Every invitation page starts with a card. Choose one of yours, or start a new one.</p><div className="mt-6 flex justify-center gap-3"><Link href="/my" className="btn-main">My cards</Link><Link href="/invitations" className="btn-line">Browse designs</Link></div></main>;

  const set = (next: Partial<EventInfo>) => setI((x) => ({ ...x!, ...next })), shown = event && !(p && fresh) ? event.card : cardFrom(p!), changed = !!event && !!p && !sameCard(cardFrom(p), event.card);
  const useNew = !!p && (!event || (changed && fresh));
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!i) return;
    setBusy(true); setError('');
    try {
      const info = { ...i, links: i.links.filter((l) => l.name.trim() || l.url.trim()).map((l) => ({ name: l.name.trim(), url: /^[a-z]+:\/\//i.test(l.url.trim()) ? l.url.trim() : `https://${l.url.trim()}` })) };
      let look: { card: Card; picture: string } | object = {};
      if (useNew && p) {
        await pushDesign(p);
        // A flat picture as well: chat previews and emails cannot draw the real card.
        const picture = await saveAsset(await makeJpg(p, 1000)), me = await whoAmI();
        if (me) await pushFile(picture, me);
        look = { card: cardFrom(p), picture };
      }
      const id = event ? (await api(`/api/events/${event.id}`, 'PATCH', { info, ...look }), event.id) : (await api<{ id: string }>('/api/events', 'POST', { design: p!.id, info, ...look })).id;
      router.push(`/host/${id}`); router.refresh();
    } catch (x) { setError((x as Error).message); setBusy(false); }
  }
  const box = (on: boolean, change: (on: boolean) => void, name: string, about: string) => <label className="flex cursor-pointer gap-3 py-2"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-rani" checked={on} onChange={(e) => change(e.target.checked)} /><span><span className="block font-medium">{name}</span><span className="block text-[15px] text-soft">{about}</span></span></label>;
  const label = 'block text-[15px] font-medium';
  return <main className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 lg:grid-cols-[minmax(0,1fr)_340px]">
    <form className="min-w-0" onSubmit={(e) => void save(e)}>
      <h1 className="text-4xl font-bold sm:text-5xl">{event ? 'Change the details' : 'Set up your invitation page'}</h1>
      <p className="mt-2 text-lg text-soft">{event ? 'Guests see the new details the next time they open their link.' : 'Read from your card. Check it, add what is missing, and your link is ready.'}</p>
      <section className="mt-8 space-y-4">
        <label className={label}>Event name<input required maxLength={100} className="field mt-1 min-h-11" value={i.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className={label}>Hosted by<input maxLength={120} className="field mt-1 min-h-11" value={i.hosts} onChange={(e) => set({ hosts: e.target.value })} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Starts<input required type="datetime-local" className="field mt-1 min-h-11" value={i.start} onChange={(e) => set({ start: e.target.value })} /></label>
          <label className={label}>Ends <span className="font-normal text-soft">(optional)</span><input type="datetime-local" min={i.start} className="field mt-1 min-h-11" value={i.end ?? ''} onChange={(e) => set({ end: e.target.value || null })} /></label></div>
        <label className={label}>Time zone<select required className="field mt-1 min-h-11" value={i.tz} onChange={(e) => set({ tz: e.target.value })}>{[...new Set([i.tz, ...zones()])].filter(Boolean).map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}</select></label>
        <label className={label}>Place<input maxLength={120} className="field mt-1 min-h-11" value={i.place} onChange={(e) => set({ place: e.target.value })} /></label>
        <label className={label}>Address <span className="font-normal text-soft">(for the map button)</span><input maxLength={240} autoComplete="street-address" className="field mt-1 min-h-11" value={i.address} onChange={(e) => set({ address: e.target.value })} /></label>
        <label className={label}>Note to guests <span className="font-normal text-soft">(optional)</span><textarea rows={3} maxLength={1500} className="field mt-1" placeholder="Parking is behind the barn. Bring a sweater." value={i.note} onChange={(e) => set({ note: e.target.value })} /></label>
      </section>
      <section className="mt-10"><h2 className="text-2xl font-bold">Gift list and links</h2>
        <div className="mt-3 space-y-3">{i.links.map((l, n) => <div key={n} className="flex items-end gap-2"><label className={`${label} w-36 shrink-0`}>Name<input maxLength={60} className="field mt-1 min-h-11" placeholder="Gift list" value={l.name} onChange={(e) => set({ links: i.links.map((x, m) => (m === n ? { ...x, name: e.target.value } : x)) })} /></label><label className={`${label} min-w-0 flex-1`}>Address<input maxLength={500} inputMode="url" className="field mt-1 min-h-11" placeholder="https://" value={l.url} onChange={(e) => set({ links: i.links.map((x, m) => (m === n ? { ...x, url: e.target.value } : x)) })} /></label><button type="button" className="icon-btn md:size-11" aria-label={`Remove link ${n + 1}`} onClick={() => set({ links: i.links.filter((_, m) => m !== n) })}><X size={19} /></button></div>)}
          {i.links.length < 5 && <button type="button" className="btn-line" onClick={() => set({ links: [...i.links, { name: '', url: '' }] })}><Plus size={17} />Add a link</button>}</div></section>
      <section className="mt-10"><h2 className="text-2xl font-bold">Replies</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className={label}>Most people per reply<select className="field mt-1 min-h-11" value={i.party} onChange={(e) => set({ party: Number(e.target.value) })}>{Array.from({ length: 20 }, (_, n) => <option key={n} value={n + 1}>{n === 0 ? 'Just the guest' : `${n + 1} people`}</option>)}</select></label>
          <label className={label}>Last day to reply <span className="font-normal text-soft">(optional)</span><input type="date" max={i.start.slice(0, 10)} className="field mt-1 min-h-11" value={i.deadline ?? ''} onChange={(e) => set({ deadline: e.target.value || null })} /></label></div>
        <div className="mt-3">{box(i.maybe, (maybe) => set({ maybe }), 'Allow maybe', 'Turn this off if you need a firm yes or no.')}{box(i.kids, (kids) => set({ kids }), 'Count children separately', 'Helps with chairs, cake and party bags.')}{box(i.names, (names) => set({ names }), 'Show guests who else is coming', 'First names only. Contact details and messages stay with you.')}{box(i.notify, (notify) => set({ notify }), 'Email me about each reply', 'Works once email is set up on this site.')}</div></section>
      {error && <p role="alert" className="mt-5 font-medium text-rani">{error}</p>}
      <div className="mt-8 flex flex-wrap gap-3"><button className="btn-main min-h-12 px-7 text-base" disabled={busy}>{busy && <Loader2 size={18} className="animate-spin" />}{event ? 'Save changes' : 'Create my page'}</button>{event && <Link href={`/host/${event.id}`} className="btn-line min-h-12">Cancel</Link>}</div>
    </form>
    <aside className="max-lg:row-start-1 lg:sticky lg:top-32 lg:self-start"><SceneView finished scene={shown.scene} size={shown.size} facts={shown.facts} label="The card guests will open" className="mx-auto max-w-[180px] rounded-sm shadow-[0_8px_30px_rgb(33_19_47/0.22)] lg:max-w-none" />
      {i.start && <p className="mt-4 text-center text-[15px] text-soft">{dayText(i.start)}</p>}
      {changed && <label className="mt-4 flex gap-3 rounded-xl bg-haldi/25 p-3 text-[15px]"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-rani" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />You have edited this card since. Show guests the new version.</label>}
      {event?.design && p && <Link href={`/studio/${p.id}`} className="btn-line mt-4 w-full">Edit the card</Link>}
      {!event && p && <Link href={`/studio/${p.id}`} className="btn-line mt-4 w-full max-lg:hidden">Edit the card</Link>}</aside>
  </main>;
}
