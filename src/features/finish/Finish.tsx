'use client';
import { ArrowLeft, Clapperboard, Copy, Download, FileText, Image as ImageIcon, Images, Loader2, Printer, Send, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SceneView } from '../studio/editor/SceneView';
import { openDesign } from '../account/sync';
import { cardSize, type Project } from '../studio/engine/types';
import { caption, download } from '../studio/export/video';
import { checkCard, listed, wordFor } from './check';
import { makeClip, makeGif, makeJpg, makePdf, makePng, moves, printCard } from './files';
import { inches, PAPERS, plan, type Paper } from './paper';

const inch = (n: number) => String(Math.round(n * 100) / 100);

/** The last step: send it, download it or print it. */
export function Finish({ id }: { id: string }) {
  const [p, setP] = useState<Project | null | undefined>(undefined), [job, setJob] = useState<{ name: string; done: number | null } | null>(null), [error, setError] = useState(''), [note, setNote] = useState('');
  const [paper, setPaper] = useState<Paper>('letter'), [two, setTwo] = useState(false), ctl = useRef<AbortController | null>(null), picture = useRef<File | null>(null);
  useEffect(() => { openDesign(id).then((x) => setP(x ?? null), () => setP(null)); return () => ctl.current?.abort(); }, [id]);
  // Made ahead of time: phones only open the share sheet straight after a tap.
  useEffect(() => { if (p) void makeJpg(p, 1500).then((f) => { picture.current = f; }, () => {}); }, [p]);
  const size = useMemo(() => (p ? inches(p) : null), [p]);

  if (!p || !size) return <main className="mx-auto max-w-xl px-5 py-24 text-center">{p === undefined ? <p>Opening your card...</p> : <><h1 className="text-3xl font-bold">This card is not on this device</h1><p className="mt-3 text-soft">Cards are kept in the browser they were made in. If you were signed in, look under My invitations.</p><Link href="/my" className="btn-main mt-6">My invitations</Link></>}</main>;

  const look = checkCard(p), fits2 = paper !== 'card' && !!plan(size, paper, true), pair = two && fits2, moving = moves(p);
  async function run(name: string, make: (progress: (n: number) => void, signal: AbortSignal) => Promise<File | void>) {
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    setError(''); setNote(''); setJob({ name, done: null });
    try { const f = await make((done) => setJob({ name, done }), c.signal); if (f && !c.signal.aborted) { download(f); setNote(`${f.name} is in your downloads (${(f.size / 1e6).toFixed(1)} MB).`); } }
    catch (e) { if (!c.signal.aborted) setError((e as Error).message || 'That file could not be made. Please try again.'); }
    finally { if (ctl.current === c) setJob(null); }
  }
  async function share() {
    const file = picture.current, text = caption(p!);
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text });
      else { await navigator.clipboard.writeText(text); setNote('Your message is copied. Download the picture and send both together.'); }
    } catch (e) { if ((e as Error).name !== 'AbortError') setError('Sharing did not work here. Download the picture and attach it instead.'); }
  }
  const row = (I: typeof Send, name: string, about: ReactNode, action: string, go: () => void) => <li className="flex items-center gap-4 border-t border-line py-4 first:border-0">
    <I size={24} className="shrink-0 text-rani" /><span className="min-w-0 flex-1"><span className="block font-semibold">{name}</span><span className="block text-[15px] text-soft">{about}</span>
      {job?.name === name && job.done !== null && <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-table" role="progressbar" aria-label={name} aria-valuenow={Math.round(job.done * 100)}><span className="block h-full bg-rani" style={{ width: `${job.done * 100}%` }} /></span>}</span>
    <button className="btn-line shrink-0" disabled={!!job} aria-label={`${action} ${name}`} onClick={go}>{job?.name === name ? <Loader2 size={17} className="animate-spin" /> : action === 'Download' && <Download size={17} />}{job?.name === name ? 'Making it' : action}</button></li>;

  return <main className="min-h-dvh">
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-white px-3 py-2"><Link href={`/studio/${id}`} className="btn-quiet"><ArrowLeft size={18} />Back to editing</Link><p className="min-w-0 flex-1 truncate text-center font-display font-semibold">{p.name}</p><Link href="/my" className="btn-quiet max-sm:hidden">My invitations</Link></header>
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-16 lg:py-12">
      <div className="lg:sticky lg:top-20 lg:self-start"><SceneView finished scene={p.card} size={cardSize(p)} facts={p.facts} play={moving} label="Your finished card" className="mx-auto max-h-[74dvh] max-w-md rounded-sm object-contain shadow-[0_10px_40px_rgb(33_19_47/0.25)]" /></div>
      <div className="min-w-0">
        <h1 className="text-4xl font-bold sm:text-5xl">Ready to go</h1>
        {(look.sample.length > 0 || look.missing.length > 0 || look.photo) && <div role="status" className="mt-5 rounded-xl bg-haldi/25 px-4 py-3">
          {look.sample.length > 0 && <p>Our sample text is still there for the {listed(look.sample.map(wordFor))}.</p>}
          {look.missing.length > 0 && <p>The {listed(look.missing.map(wordFor))} {look.missing.length > 1 ? 'are' : 'is'} empty and will be left out.</p>}
          {look.photo && <p>The photo space still shows our drawing. Add your own photo.</p>}
          <Link href={`/studio/${id}`} className="font-semibold text-rani-deep underline">Fix this first</Link></div>}

        <section className="mt-6 rounded-2xl bg-ink p-6 text-white"><h2 className="text-2xl font-bold">Send it and count the replies</h2><p className="mt-1.5 text-white/80">Your card gets its own page. Guests answer yes, no or maybe, and you see one list.</p>
          <Link href={`/host/new?card=${id}`} className="btn-main mt-4 min-h-12 px-6"><Send size={18} />Invite people online</Link></section>

        <section className="mt-9"><h2 className="text-2xl font-bold">Print at home</h2>
          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <label className="text-sm font-medium">Paper<select className="field mt-1 min-w-44" value={paper} onChange={(e) => setPaper(e.target.value as Paper)}>{(Object.keys(PAPERS) as (keyof typeof PAPERS)[]).map((k) => <option key={k} value={k}>{PAPERS[k].name}</option>)}<option value="card">Just the card, {inch(size.w)} x {inch(size.h)} in</option></select></label>
            <fieldset disabled={!fits2} className="disabled:opacity-45"><legend className="text-sm font-medium">On each page</legend><div className="mt-1 flex rounded-lg bg-table p-1">{([[false, 'One'], [true, 'Two']] as const).map(([v, n]) => <button key={n} type="button" aria-pressed={pair === v} onClick={() => setTwo(v)} className={`min-h-9 rounded-md px-5 font-semibold ${pair === v ? 'bg-white shadow-sm' : ''}`}>{n}</button>)}</div></fieldset>
            <Sheet p={p} paper={paper} two={pair} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3"><button className="btn-main" disabled={!!job || paper === 'card'} onClick={() => void run('Print', async () => { await printCard(p, paper as 'letter', pair); })}><Printer size={18} />Print now</button><button className="btn-line" disabled={!!job} onClick={() => void run('PDF', () => makePdf(p, paper, pair))}>{job?.name === 'PDF' ? <Loader2 size={17} className="animate-spin" /> : <FileText size={17} />}Download PDF</button></div>
          <p className="mt-3 text-[15px] text-soft">{paper === 'card' ? 'The size most print shops ask for.' : 'Set the scale to 100% and margins to none. The small lines show where to cut.'}</p></section>

        <section className="mt-9"><h2 className="text-2xl font-bold">Download</h2><ul className="mt-2">
          {row(ImageIcon, 'Sharp picture', 'PNG, large enough to print', 'Download', () => void run('Sharp picture', () => makePng(p)))}
          {row(ImageIcon, 'Small picture', 'JPG, quick to send in a chat', 'Download', () => void run('Small picture', () => makeJpg(p)))}
          {moving && row(Images, 'Moving picture', 'GIF, plays by itself in email and chats', 'Download', () => void run('Moving picture', (a, b) => makeGif(p, a, b)))}
          {moving && row(Clapperboard, 'Short clip', `MP4, ${Math.round(p.card.duration)} seconds, sharper than a GIF`, 'Download', () => void run('Short clip', (a, b) => makeClip(p, a, b)))}
          {row(Share2, 'Share the picture', 'Opens WhatsApp, Messages and your other apps', 'Share', () => void share())}
          {row(Copy, 'Words to go with it', 'The details as plain text for your message', 'Copy', () => void navigator.clipboard.writeText(caption(p)).then(() => setNote('Copied'), () => setError('Copying is blocked in this browser.')))}
        </ul></section>
        <p role="status" className="mt-3 min-h-6 text-[15px]">{note}</p>{error && <p role="alert" className="font-medium text-rani">{error}</p>}
      </div>
    </div>
  </main>;
}

/** A small drawing of the sheet, so nobody wastes paper finding out. */
function Sheet({ p, paper, two }: { p: Project; paper: Paper; two: boolean }) {
  const at = plan(inches(p), paper, two);
  if (!at || paper === 'card') return null;
  const k = 7;
  return <span aria-hidden className="relative block border border-soft/60 bg-white" style={{ width: at.page.w * k, height: at.page.h * k }}>{at.at.map((a, i) => <span key={i} className="absolute" style={{ left: a.x * k, top: a.y * k }}><SceneView finished scene={p.card} size={cardSize(p)} facts={p.facts} label="" width={at.card.w * k} /></span>)}</span>;
}
