'use client';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { cardOf, designOf, DESIGNS } from '../catalog';
import { GROUPS } from '../catalog/occasions';
import { SceneView } from '../studio/editor/SceneView';
import { CARD_SIZES } from '../studio/engine/types';
import { Grid, Tile } from './Tile';

/** [design, colourway]. Chosen so neighbouring cards differ in colour and mood. */
const WALL: [string, number][][] = [
  [['garden-wreath', 0], ['rocket-day', 1], ['spritz-oclock', 0], ['quiet-deco', 1]],
  [['dino-stomp', 0], ['evening-garden', 0], ['extra-sprinkles', 0], ['lemon-grove', 2]],
  [['sunset-seventies', 1], ['tied-with-a-bow', 0], ['last-countdown', 0], ['bold-blocks', 0]],
];
const FACES: Record<string, [string, number]> = { weddings: ['sunlit-archway', 1], birthdays: ['under-the-big-top', 0], baby: ['little-bear', 1], parties: ['deep-end', 0], holidays: ['pine-and-berry', 1], work: ['bold-blocks', 2] };
const FAQ: [string, string][] = [
  ['Do I need an account?', 'Not to design, download or print. You need one to send a card as a link and collect replies, so that your guest list is still there tomorrow and on your other devices.'],
  ['Can I change everything on a card?', 'Yes. Every word, color, drawing and photo is a separate piece you can move, resize, recolor or delete. Nothing is locked.'],
  ['What will it look like printed?', 'The PDF is drawn at full print sharpness, not enlarged from a screen picture. Choose one card on a page or two side by side with cutting marks, on Letter or A4.'],
  ['How do guests reply?', 'They open your link, tap yes, maybe or no, say how many are coming and can leave a message. They do not need an account, and they can change their answer later.'],
  ['Can I use a card I already have?', 'Yes. Upload a picture of any size, add text if you like, and use the same link, guest list and print pages.'],
];

function Card({ slug, way = 0, className = '' }: { slug: string; way?: number; className?: string }) {
  const d = designOf(slug)!;
  return <SceneView scene={cardOf(d, way)} size={CARD_SIZES[d.shape]} facts={d.facts} label="" className={className} />;
}

export function HomePage() {
  const router = useRouter(), [brief, setBrief] = useState('');
  return <main>
    <section className="overflow-hidden bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:px-6">
        <div className="self-center pt-14 lg:py-14">
          <h1 className="text-5xl leading-[1.02] font-bold sm:text-6xl xl:text-7xl">Good party. Better invitation.</h1>
          <p className="mt-5 max-w-lg text-xl text-white/80">Pick a card, make it yours, then print it or send a link that keeps count of who is coming.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/invitations" className="btn-main min-h-13 px-6 text-lg">Browse all designs</Link><Link href="/magic" className="inline-flex min-h-13 items-center gap-2 rounded-lg border border-white/40 px-5 text-lg font-semibold hover:border-white"><Sparkles size={19} className="text-haldi" />Describe it instead</Link></div>
        </div>
        <div className="-mx-5 grid h-[340px] grid-cols-3 gap-3 overflow-hidden px-3 sm:gap-5 lg:mx-0 lg:h-full lg:px-0" aria-hidden>
          {WALL.map((col, i) => <div key={i} className={`wall flex flex-col gap-3 sm:gap-5 ${i === 1 ? 'wall-down' : ''}`}>{[...col, ...col].map(([slug, way], j) => <Card key={j} slug={slug} way={way} className="shrink-0 rounded-md" />)}</div>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6"><h2 className="text-3xl font-bold sm:text-4xl">What is the occasion?</h2>
      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-5">{GROUPS.map((g) => <li key={g.id}><Link href={`/invitations/${g.id}`} style={{ background: g.tint, color: g.ink }} className="group relative block h-44 overflow-hidden rounded-2xl p-4 sm:h-56 sm:p-6">
        <span className="font-display text-xl font-bold sm:text-3xl">{g.short}</span><span className="mt-1 hidden max-w-[52%] text-[15px] sm:block">{g.intro}</span>
        <span className="absolute -right-2 -bottom-16 block w-28 rotate-6 transition-transform duration-300 group-hover:-translate-y-4 sm:right-5 sm:w-40"><Card slug={FACES[g.id][0]} way={FACES[g.id][1]} className="rounded-sm shadow-xl" /></span></Link></li>)}</ul>
    </section>

    <section className="mx-auto max-w-7xl px-4 pt-16 lg:px-6"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><h2 className="text-3xl font-bold sm:text-4xl">A few to start with</h2><Link href="/invitations" className="flex min-h-11 items-center gap-1.5 font-semibold text-rani hover:underline">All {DESIGNS.length} designs<ArrowRight size={17} /></Link></div>
      <Grid>{['mirrorball', 'eucalyptus-fall', 'up-and-away', 'smoke-and-gingham', 'over-the-moon', 'checker-club', 'long-table', 'crown-party'].map((s) => <Tile key={s} slug={s} />)}</Grid></section>

    <section className="mt-20 bg-haldi"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 lg:grid-cols-2 lg:px-6">
      <div><h2 className="text-4xl leading-tight font-bold sm:text-5xl">Say it in a sentence. Get three cards back.</h2><p className="mt-4 max-w-md text-lg">Tell us who, what, when and where. The details land in the right places and you change whatever you like.</p></div>
      <form className="rounded-2xl bg-white p-4 sm:p-5" onSubmit={(e) => { e.preventDefault(); router.push(`/magic?brief=${encodeURIComponent(brief.trim())}`); }}>
        <label htmlFor="home-brief" className="font-semibold">What are you planning?</label>
        <textarea id="home-brief" rows={3} maxLength={1000} className="field mt-2" value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="Zoe turns 7 on May 9, 2027 at 2 pm at Elm Park Pavilion. She loves dinosaurs." />
        <button className="btn-main mt-3 w-full"><Sparkles size={17} />Show me three cards</button></form>
    </div></section>

    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-20 lg:grid-cols-2 lg:px-6">
      <Replies />
      <div><h2 className="text-4xl leading-tight font-bold sm:text-5xl">Stop chasing replies.</h2><p className="mt-4 max-w-lg text-lg text-soft">Your card gets its own page. Guests open the envelope, answer in two taps and add the day to their calendar. You see one list instead of forty chats.</p>
        <ul className="mt-6 space-y-2.5 text-lg">{['Yes, no or maybe, with adults and kids counted', 'A personal link for each guest, or one link for the group chat', 'Reminders only for people who have not answered', 'Map, gift list and a note, if you want them'].map((x) => <li key={x} className="flex gap-3"><span aria-hidden className="mt-2.5 size-2.5 shrink-0 rotate-45 bg-rani" />{x}</li>)}</ul></div>
    </section>

    <section className="mx-auto max-w-3xl px-5 pt-20"><h2 className="text-3xl font-bold sm:text-4xl">Before you ask</h2><div className="mt-5">{FAQ.map(([q, a]) => <details key={q} className="group border-b border-line"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">{q}<span aria-hidden className="text-2xl font-normal text-rani transition-transform group-open:rotate-45">+</span></summary><p className="pb-5 text-lg text-soft">{a}</p></details>)}</div></section>
  </main>;
}

/** A drawn example of the host page. The names are made up and labelled as an example. */
function Replies() {
  const rows: [string, string, string, string][] = [['Maria Lopez', 'Yes', '2 adults, 1 child', '#1d7a4f'], ['Dev Shah', 'Yes', '1 adult', '#1d7a4f'], ['Grandpa Joe', 'Maybe', 'Checking the trains', '#8a5a00'], ['The Kims', 'No', 'Away that weekend', '#a30f47'], ['Ines Moreau', 'Not yet', 'Opened on Tuesday', '#6a5f78']];
  return <figure className="min-w-0"><div className="relative rounded-2xl border border-line bg-white p-5 shadow-[0_18px_60px_rgb(33_19_47/0.14)] sm:p-7" aria-hidden>
    <div className="flex items-start justify-between gap-4"><div><p className="font-display text-2xl font-bold">Supper Outside</p><p className="text-soft">Saturday, August 28</p></div><div className="-mt-12 w-20 rotate-6"><Card slug="long-table" className="rounded-sm shadow-lg" /></div></div>
    <div className="mt-5 flex gap-7 font-display">{[['23', 'coming'], ['4', 'maybe'], ['3', 'no'], ['9', 'waiting']].map(([n, l]) => <p key={l}><span className="block text-3xl leading-none font-bold">{n}</span><span className="text-[15px] text-soft">{l}</span></p>)}</div>
    <ul className="mt-5">{rows.map(([n, s, m, c]) => <li key={n} className="flex items-center justify-between gap-3 border-t border-line py-2.5"><span className="min-w-0"><span className="block truncate font-medium">{n}</span><span className="block truncate text-sm text-soft">{m}</span></span><span className="shrink-0 font-semibold" style={{ color: c }}>{s}</span></li>)}</ul>
  </div><figcaption className="mt-3 text-center text-sm text-soft">An example guest list</figcaption></figure>;
}
