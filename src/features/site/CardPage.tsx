'use client';
import { Check, Download, Link2, Printer, Send, UsersRound, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { cardOf, designOf, find, SHAPES, startProject, swatchOf } from '../catalog';
import { occasionLabel, shelfOf } from '../catalog/occasions';
import { SceneView } from '../studio/editor/SceneView';
import { saveProject } from '../studio/editor/store';
import { CARD_SIZES } from '../studio/engine/types';
import { Grid, SaveButton, Tile } from './Tile';

/** An envelope of the same size lying under the card, turned a little so its flap shows. */
function Envelope({ color, wide }: { color: string; wide: boolean }) {
  return <svg viewBox="0 0 700 500" aria-hidden className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-lg ${wide ? 'w-[106%] rotate-[9deg]' : 'w-[134%] -rotate-[14deg]'}`}><rect width="700" height="500" rx="8" fill={color} /><path d="M0 500 L300 235 Q350 195 400 235 L700 500Z" fill="#fff" opacity=".2" /><path d="M0 4 L320 268 Q350 292 380 268 L700 4" fill="#fff" fillOpacity=".12" stroke="#000" strokeOpacity=".16" strokeWidth="3" /></svg>;
}

export function CardPage({ slug, start }: { slug: string; start: number }) {
  const d = designOf(slug)!, router = useRouter(), size = CARD_SIZES[d.shape], shelf = shelfOf(d.for[0])!;
  const [way, setWay] = useState(start), [note, setNote] = useState(''), [busy, setBusy] = useState(false), w = d.ways[way];
  const like = find(d.for, {}).filter((h) => h.design.slug !== slug).slice(0, 8);
  const choose = (i: number) => { setWay(i); history.replaceState(null, '', `/card/${slug}${i ? `?way=${i + 1}` : ''}`); };
  async function customize() {
    setBusy(true);
    try { const p = startProject(d, way); await saveProject(p); router.push(`/studio/${p.id}`); }
    catch { setBusy(false); setNote('This browser is blocking storage, so the card cannot be opened. Leave private browsing and try again.'); }
  }
  async function share() {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: d.name, url }); else { await navigator.clipboard.writeText(url); setNote('Link copied'); } } catch (e) { if ((e as Error).name !== 'AbortError') setNote('Copy the address from the bar at the top of your browser.'); }
  }
  return <main className="mx-auto max-w-7xl px-4 pt-5 lg:px-6">
    <nav aria-label="You are here" className="text-[15px] text-soft"><Link href="/invitations" className="hover:underline">All designs</Link> / <Link href={`/invitations/${shelf.group.id}`} className="hover:underline">{shelf.group.short}</Link> / <Link href={`/invitations/${shelf.id}`} className="hover:underline">{occasionLabel(shelf.id)}</Link></nav>
    <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
      <div className="relative flex items-center justify-center overflow-hidden rounded-3xl px-10 py-12 sm:px-14 sm:py-16" style={{ background: `color-mix(in srgb, ${w.b} 20%, #f1edf5)` }}>
        <div className="relative w-full" style={{ maxWidth: d.shape === 'five7' ? 430 : d.shape === 'square' ? 500 : 600 }}>
          <Envelope color={`color-mix(in srgb, ${w.b} 62%, #ffffff)`} wide={d.shape === 'seven5'} />
          <div className="relative"><SceneView scene={cardOf(d, way)} size={size} facts={d.facts} play={d.moving} label={`${d.name} in ${w.name}`} className="rounded-sm shadow-[0_14px_44px_rgb(33_19_47/0.34)]" /></div>
        </div>
      </div>
      <div className="min-w-0 lg:pt-4">
        <h1 className="text-4xl font-bold sm:text-5xl">{d.name}</h1>
        <p className="mt-3 text-lg">{d.about}</p>
        <p className="mt-2 text-soft">{SHAPES[d.shape]}, {size.inch[0]} x {size.inch[1]} in{d.photo ? '. Holds your own photo' : ''}{d.moving ? '. Moves when sent online' : ''}</p>
        <fieldset className="mt-6"><legend className="font-semibold">Color: <span className="font-normal">{w.name}</span></legend><div className="mt-2.5 flex gap-3">{d.ways.map((x, i) => <button key={x.name} type="button" aria-label={x.name} aria-pressed={i === way} onClick={() => choose(i)} className="size-11 rounded-full border border-black/15 aria-pressed:ring-3 aria-pressed:ring-rani aria-pressed:ring-offset-2" style={{ background: swatchOf(d, i) }} />)}</div></fieldset>
        <button className="btn-main mt-7 min-h-13 w-full text-lg" disabled={busy} onClick={() => void customize()}><Wand2 size={20} />{busy ? 'Opening...' : 'Customize this card'}</button>
        <div className="mt-3 grid grid-cols-2 gap-3"><SaveButton slug={slug} words className="btn-line w-full" /><button className="btn-line" onClick={() => void share()}><Link2 size={18} />Share design</button></div>
        <p role="status" className="mt-2 text-[15px] text-soft empty:hidden">{note}</p>
        <h2 className="mt-8 text-xl font-bold">When it is ready</h2>
        <ul className="mt-3 space-y-3">{([[Send, 'Send it as a link', 'Guests open an envelope and answer yes, no or maybe'], [UsersRound, 'Watch the replies', 'Names, head counts and messages on one page'], [Download, 'Download it', d.moving ? 'A picture, a PDF, a GIF or a short clip' : 'A sharp picture or a print-ready PDF'], [Printer, 'Print at home', 'One card or two to a sheet, with cutting marks']] as const).map(([I, a, b]) => <li key={a} className="flex gap-3"><I size={20} className="mt-0.5 shrink-0 text-rani" /><span><span className="font-semibold">{a}.</span> {b}</span></li>)}</ul>
        <p className="mt-5 flex gap-2 text-[15px] text-soft"><Check size={18} className="shrink-0" />No watermark. You only need an account to collect replies.</p>
        <div className="mt-6 flex flex-wrap gap-2">{[...d.for.map((o) => [`/invitations/${o}`, occasionLabel(o)]), ...d.themes.map((t) => [`/invitations?theme=${encodeURIComponent(t)}`, t])].map(([to, name]) => <Link key={to} href={to} className="rounded-full bg-table px-3.5 py-1.5 text-[15px] first-letter:uppercase hover:bg-line">{name}</Link>)}</div>
      </div>
    </div>
    {like.length > 0 && <section className="pt-16"><h2 className="mb-6 text-3xl font-bold">More for the same occasion</h2><Grid>{like.map((h) => <Tile key={h.design.slug} slug={h.design.slug} />)}</Grid></section>}
  </main>;
}
