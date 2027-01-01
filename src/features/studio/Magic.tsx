'use client';
import { ChevronDown, Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { findLang } from './design/brief';
import { askDesign, getCode, getStatus, setCode, type Status } from './design/client';
import { matchDesigns } from './design/match';
import { offlineDesigns } from './design/offline';
import { SceneView } from './editor/SceneView';
import { saveProject } from './editor/store';
import { WITH_INDIC, WITH_VIDEO } from './scope';
import { cardSize, VIDEO_SIZE, type Facts, type Lang, type Project } from './engine/types';

const LANGS: [Lang, string][] = [['en', 'English'], ['hi', 'हिंदी'], ['mr', 'मराठी']];
const FIELDS: [keyof Facts, string, string][] = [['names', 'Names', 'Emma & Noah'], ['title', 'Heading', '7th Birthday Party'], ['date', 'Date', 'Saturday, June 12, 2027'], ['time', 'Time', '4 PM'], ['venue', 'Place', 'Willow Creek Gardens, Napa'], ['hosts', 'Hosts', 'The Lopez family'], ['rsvp', 'RSVP', 'RSVP by May 1, 555 0142']];
const IDEAS = ['Zoe turns 7 on May 9, 2027 at 2 pm at Elm Park Pavilion. She loves dinosaurs.', 'Wedding of Emma and Noah on June 12, 2027 at 4 pm at Willow Creek Gardens, Napa. Roses, pink.', 'Cookout on July 4, 2027 at 5 pm at Rivera House, Austin', 'Baby shower for Hannah on March 20, 2027 at 2 pm. Something with a rainbow.'];
/** Indic and video sets come from the first designer; English cards come from the catalogue. */
const builtIn = (brief: string, lang: Lang, given: Partial<Facts>, round: number) => (WITH_VIDEO || lang !== 'en' ? offlineDesigns(brief, lang, given, round) : matchDesigns(brief, given, round));

export function Magic({ first }: { first: string }) {
  const router = useRouter(), abort = useRef<AbortController | null>(null), results = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [brief, setBrief] = useState(first), [lang, setLang] = useState<Lang>('en'), [given, setGiven] = useState<Partial<Facts>>({});
  const [made, setMade] = useState<(Project | string | null)[]>([]), [round, setRound] = useState(0), [busy, setBusy] = useState(false), [note, setNote] = useState(''), [code, setCodeText] = useState('');
  const begun = useRef(false);

  useEffect(() => { void getStatus().then(setStatus); setCodeText(getCode()); return () => abort.current?.abort(); }, []);

  // Arriving with a sentence from the home page counts as pressing the button.
  useEffect(() => { if (status && first.trim().length > 2 && !begun.current) { begun.current = true; void generate(0); } });

  async function generate(next: number) {
    if (brief.trim().length < 3) { setNote('Write a sentence about the occasion first.'); return; }
    abort.current?.abort();
    const ctl = (abort.current = new AbortController());
    setNote(''); setRound(next); setBusy(true); setCode(code);
    setTimeout(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    if (!status?.design) { setMade(builtIn(brief, lang, given, next)); setBusy(false); return; }
    setMade([null, null, null]);
    // Three separate requests, so each design appears as soon as it is ready and one failure costs one slot.
    await Promise.all([0, 1, 2].map(async (i) => {
      const r = await askDesign(brief, lang, given, i, next, ctl.signal).catch((e: Error) => e.message);
      if (!ctl.signal.aborted) setMade((m) => m.map((x, j) => (j === i ? r : x)));
    }));
    if (!ctl.signal.aborted) setBusy(false);
  }
  /** One slot failed: our closest design takes that place, and the cards that did arrive stay. */
  function fill(slot: number) {
    const ours = builtIn(brief, lang, given, round);
    setMade((m) => { const shown = m.map((x) => (x && typeof x === 'object' ? x.name : '')); return m.map((x, j) => (j === slot ? ours.find((d) => !shown.includes(d.name)) ?? ours[0] : x)); });
  }
  async function open(p: Project) {
    try { await saveProject(p); router.push(`/studio/${p.id}`); }
    catch { setNote('This browser is blocking storage, so the design cannot be opened. Leave private browsing and try again.'); }
  }

  return (
    <main>
      <section className="bg-haldi">
        <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
          <h1 className="text-4xl leading-[1.05] font-bold sm:text-6xl">Describe it. Get three cards.</h1>
          <p className="mt-3 text-lg">Who is it for, what is it, when and where? Add a color or a favorite thing if you like.</p>
          <form className="mt-6 rounded-2xl bg-white p-4 sm:p-5" onSubmit={(e) => { e.preventDefault(); void generate(0); }}>
            <label htmlFor="brief" className="font-semibold">What are you planning?</label>
            <textarea id="brief" value={brief} maxLength={2000} rows={3} className="field mt-2 resize-y" placeholder={IDEAS[0]}
              onChange={(e) => { setBrief(e.target.value); const l = WITH_INDIC && findLang(e.target.value); if (l) setLang(l); }} />
            <details className="group mt-2">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-[15px] font-semibold text-rani">Fill in exact details <ChevronDown size={17} className="transition-transform group-open:rotate-180" /></summary>
              <div className="grid gap-3 pb-2 sm:grid-cols-2">{FIELDS.map(([k, label, eg]) => <label key={k} className="text-sm font-medium">{label}<input className="field mt-1" maxLength={300} placeholder={eg} value={given[k] ?? ''} onChange={(e) => setGiven({ ...given, [k]: e.target.value })} /></label>)}</div>
            </details>
            {status?.needsCode && <label className="mt-1 block text-sm font-medium">Access code<input className="field mt-1" value={code} onChange={(e) => setCodeText(e.target.value)} /></label>}
            <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
              {WITH_INDIC && <fieldset className="mr-auto flex rounded-lg bg-table p-1"><legend className="sr-only">Invitation language</legend>
                {LANGS.map(([l, name]) => <label key={l} className="cursor-pointer"><input type="radio" name="lang" className="peer sr-only" checked={lang === l} onChange={() => setLang(l)} /><span className="flex min-h-9 items-center rounded-md px-3 text-[15px] font-medium peer-checked:bg-white peer-checked:shadow-sm peer-focus-visible:outline-3 peer-focus-visible:outline-rani">{name}</span></label>)}
              </fieldset>}
              <button className="btn-main w-full sm:w-auto" disabled={!status}>{busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}{busy ? 'Start again' : 'Show me three cards'}</button>
            </div>
            <p role="alert" className="mt-2 text-sm font-medium text-rani empty:hidden">{note}</p>
          </form>
          {status && !status.design && <p className="mt-3 text-[15px]">AI is not connected on this server yet, so we will match your sentence with designs from our own catalog.</p>}
          {made.length === 0 && <div className="mt-6"><p className="font-semibold">Or try one of these</p><ul className="mt-2 flex flex-col items-start gap-2">{IDEAS.map((x) => <li key={x}><button type="button" className="rounded-xl bg-white/60 px-3.5 py-2 text-left hover:bg-white" onClick={() => { setBrief(x); document.getElementById('brief')?.focus(); }}>{x}</button></li>)}</ul></div>}
        </div>
      </section>

      <section ref={results} className="mx-auto max-w-6xl scroll-mt-20 px-5" aria-live="polite">
        {made.length > 0 && <div className="pt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-3xl font-bold">Pick one to make it yours</h2><p className="mt-1 text-soft">Everything on it can still be changed.</p></div>
            <button className="btn-line" disabled={busy} onClick={() => void generate(round + 1)}>Show three more</button>
          </div>
          <div className="mt-7 grid gap-9 sm:grid-cols-3">
            {made.map((p, i) => (
              <div key={i} className="min-w-0">
                {p === null && <div className="flex aspect-[5/7] flex-col items-center justify-center gap-3 rounded-xl bg-table px-6 text-center text-soft"><Loader2 className="animate-spin" /><p>Claude is drawing this one. It can take a minute or two.</p></div>}
                {typeof p === 'string' && <div className="flex aspect-[5/7] flex-col items-center justify-center gap-4 rounded-xl bg-rani-tint px-6 text-center"><p className="font-medium">{p}</p><button className="btn-line" onClick={() => fill(i)}>Match with our designs</button></div>}
                {p && typeof p === 'object' && <button data-testid="design" className="group block w-full text-left" onClick={() => void open(p)}>
                  <span className="flex items-end gap-3">
                    <span className="min-w-0 flex-1"><SceneView scene={p.card} size={cardSize(p)} facts={p.facts} label={`${p.name} card`} className="rounded-md shadow-md transition-shadow group-hover:shadow-xl" /></span>
                    {WITH_VIDEO && <SceneView scene={p.video[0]} loop={p.video} size={VIDEO_SIZE} facts={p.facts} width={112} label={`${p.name} video`} className="rounded-lg shadow-md transition-shadow group-hover:shadow-xl" />}
                  </span>
                  <span className="mt-4 block font-display text-lg font-semibold">{p.name}</span>
                  <span className="mt-0.5 block font-semibold text-rani group-hover:underline">Open and edit</span>
                </button>}
              </div>
            ))}
          </div>
        </div>}
      </section>
    </main>
  );
}
