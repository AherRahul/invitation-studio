'use client';
import { CalendarPlus, ExternalLink, Loader2, MapPin, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { api } from '../site/api';
import { SITE } from '../site/site';
import { SceneView } from '../studio/editor/SceneView';
import { googleLink, mapLink } from './calendar';
import { headsText, type Card, type EventInfo, type Mine } from './types';
import { dayText, farAway, timeText, whenText, zoneText } from './when';

export interface InviteProps { code: string; info: EventInfo; card: Card; mine: Mine | null; shut: string | null; others: { name: string; maybe: boolean }[]; host: string | null }
const SAID = { yes: 'You are coming', maybe: 'You might come', no: 'You cannot make it', waiting: '' };

/** What a guest sees: an envelope to open, then the card, the details and the reply form. */
export function Invite({ code, info, card, mine: first, shut, others, host }: InviteProps) {
  const router = useRouter(), [stage, setStage] = useState<'sealed' | 'opening' | 'open'>(first && first.status !== 'waiting' ? 'open' : 'sealed'), [mine, setMine] = useState(first), top = useRef<HTMLDivElement>(null), [zone, setZone] = useState(false);
  const wash = `color-mix(in srgb, ${card.tint} 17%, #f7f4f9)`, paper = `color-mix(in srgb, ${card.tint} 58%, #ffffff)`, portrait = card.size.h >= card.size.w;

  useEffect(() => setZone(farAway(info.start, info.tz)), [info]);
  useEffect(() => {
    if (host) return;
    if (first) { if (first.status === 'waiting') void api(`/api/i/${code}/open?g=${first.g}`, 'POST').catch(() => {}); return; }
    // Someone who came through the shared link and answered before on this device.
    let token: string | null = null;
    try { token = localStorage.getItem(`rsvp:${code}`); } catch { /* private mode */ }
    if (token) void api<{ mine: Mine | null }>(`/api/i/${code}?g=${encodeURIComponent(token)}`).then((r) => { if (r.mine) { setMine(r.mine); setStage('open'); } }, () => {});
  }, [code, first, host]);

  function open() {
    if (stage !== 'sealed') return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStage(calm ? 'open' : 'opening');
    if (!calm) setTimeout(() => setStage('open'), 1650);
  }
  useEffect(() => { if (stage === 'open') { scrollTo(0, 0); top.current?.focus({ preventScroll: true }); } }, [stage]);

  if (stage !== 'open') return <main className="flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-10 text-center" style={{ background: wash }}>
    <h1 className={`max-w-xl text-3xl font-bold transition-opacity duration-300 sm:text-4xl ${stage === 'opening' ? 'opacity-0' : ''}`}>{info.hosts ? `${info.hosts} sent you an invitation` : 'You have an invitation'}</h1>
    <div className={`envelope relative mt-10 transition-transform duration-1000 ${stage === 'opening' ? 'translate-y-[22%]' : ''}`} data-open={stage === 'opening'} style={{ width: portrait ? 'min(300px, 72vw)' : 'min(440px, 84vw)', aspectRatio: `${card.size.w * 1.05} / ${card.size.h * 1.05}`, '--env': paper } as CSSProperties}>
      <div className="absolute inset-0 rounded-md shadow-[0_18px_50px_rgb(33_19_47/0.28)]" style={{ background: `color-mix(in srgb, ${paper} 84%, #000)` }} />
      <div className="inside absolute inset-[2.4%] z-2"><SceneView finished scene={card.scene} size={card.size} facts={card.facts} label="" className="rounded-sm" /></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 z-3 size-full overflow-hidden rounded-md"><path d="M0 0 L50 52 L100 0 V100 H0Z" fill={paper} /><path d="M0 100 L46 52 Q50 48 54 52 L100 100Z" fill="#fff" opacity=".22" /><path d="M0 100 L46 52 Q50 48 54 52 L100 100" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth=".5" /></svg>
      <div className="flap absolute inset-x-0 top-0 h-[58%]" aria-hidden><span style={{ background: `color-mix(in srgb, ${paper} 93%, #000)` }} /><span className="lining" style={{ background: `color-mix(in srgb, ${card.tint} 78%, #fff)` }} /></div>
      {mine && <p className={`absolute inset-x-6 bottom-[13%] z-4 truncate text-3xl transition-opacity ${stage === 'opening' ? 'opacity-0' : ''}`} style={{ fontFamily: '"Dancing Script"' }}>{mine.name}</p>}
    </div>
    <button className={`btn-main mt-10 min-h-13 px-10 text-lg transition-opacity ${stage === 'opening' ? 'opacity-0' : ''}`} onClick={open}>Open it</button>
  </main>;

  const place = [info.place, info.address].filter(Boolean);
  return <div className="min-h-dvh" style={{ background: wash }}>
    {host && <p className="bg-ink px-4 py-2.5 text-center text-[15px] text-white">This is what your guests see. <Link href={host} className="font-semibold underline">Back to your guest list</Link></p>}
    <main ref={top} tabIndex={-1} className="mx-auto grid max-w-6xl gap-10 px-5 py-8 outline-none lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:py-14">
      <div className="settle lg:sticky lg:top-10 lg:self-start"><SceneView finished scene={card.scene} size={card.size} facts={card.facts} play label={`Invitation card: ${info.title}`} className={`mx-auto rounded-sm shadow-[0_16px_50px_rgb(33_19_47/0.28)] ${portrait ? 'max-w-[440px]' : ''}`} /><a href="#reply" className="btn-main mx-auto mt-6 flex max-w-[440px] lg:hidden">{mine && mine.status !== 'waiting' ? 'See my reply' : 'Reply'}</a></div>
      <div className="settle min-w-0" style={{ animationDelay: '0.12s' }}>
        <h1 className="text-4xl leading-tight font-bold break-words sm:text-5xl">{info.title}</h1>{info.hosts && <p className="mt-2 text-lg">Hosted by {info.hosts}</p>}
        <dl className="mt-6 space-y-5 text-lg">
          <div><dt className="sr-only">When</dt><dd><span className="block font-semibold">{dayText(info.start)}</span><span>{info.end && info.end.slice(0, 10) !== info.start.slice(0, 10) ? whenText(info.start, info.end, info.tz, zone) : `${timeText(info.start)}${info.end ? ` to ${timeText(info.end)}` : ''}${zone ? ` ${zoneText(info.start, info.tz)}` : ''}`}</span>
            <span className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-base"><a className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-rani-deep hover:underline" href={googleLink(info)} target="_blank" rel="noreferrer"><CalendarPlus size={17} />Google Calendar</a><a className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-rani-deep hover:underline" href={`/api/i/${code}/calendar.ics`}><CalendarPlus size={17} />Apple or Outlook</a></span></dd></div>
          {place.length > 0 && <div><dt className="sr-only">Where</dt><dd><span className="block font-semibold">{place[0]}</span>{place[1] && <span className="block">{place[1]}</span>}<a className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-base font-semibold text-rani-deep hover:underline" href={mapLink(info)} target="_blank" rel="noreferrer"><MapPin size={17} />Open the map</a></dd></div>}
        </dl>
        {info.note && <p className="mt-6 text-lg break-words whitespace-pre-line">{info.note}</p>}
        {info.links.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{info.links.map((l, i) => <li key={i}><a href={l.url} target="_blank" rel="noreferrer nofollow" className="btn-line"><ExternalLink size={16} />{l.name}</a></li>)}</ul>}
        <Reply key={mine?.g ?? 'new'} code={code} info={info} mine={mine} shut={shut} preview={!!host} onDone={(m) => { setMine(m); if (!first) try { localStorage.setItem(`rsvp:${code}`, m.g); } catch { /* they can still change it until the page closes */ } router.refresh(); }} />
        {info.names && others.length > 0 && <section className="mt-9"><h2 className="text-2xl font-bold">Who is coming</h2><p className="mt-2 text-lg">{others.map((o) => `${o.name}${o.maybe ? ' (maybe)' : ''}`).join(', ')}</p></section>}
        <p className="mt-12 text-sm text-soft">{mine && first ? `This link is just for ${mine.name}. ` : ''}Made with <Link href="/" className="underline">{SITE}</Link></p>
      </div>
    </main>
  </div>;
}

function Reply({ code, info, mine, shut, preview, onDone }: { code: string; info: EventInfo; mine: Mine | null; shut: string | null; preview: boolean; onDone: (m: Mine) => void }) {
  const answered = !!mine && mine.status !== 'waiting';
  const [editing, setEditing] = useState(!answered), [status, setStatus] = useState<Mine['status']>(mine?.status ?? 'waiting'), [adults, setAdults] = useState(mine?.adults || 1), [kids, setKids] = useState(mine?.kids ?? 0), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const box = 'mt-9 scroll-mt-6 rounded-2xl bg-white p-5 shadow-[0_10px_40px_rgb(33_19_47/0.1)] sm:p-7';
  const given = mine?.name.split(' ')[0];

  if (answered && !editing) return <section id="reply" className={box} role="status"><h2 className="text-3xl font-bold">{SAID[mine.status]}</h2>
    <p className="mt-2 text-lg">{mine.status === 'no' ? `Thank you for letting ${info.hosts || 'the host'} know, ${given}.` : `Thank you, ${given}. We have you down for ${headsText(mine.adults, mine.kids)}.`}</p>{mine.message && <p className="mt-2 break-words text-soft">You wrote: &ldquo;{mine.message}&rdquo;</p>}
    {shut ? <p className="mt-4 text-soft">{shut}</p> : <button className="btn-line mt-5" onClick={() => setEditing(true)}>Change my answer</button>}</section>;
  if (shut) return <section id="reply" className={box}><h2 className="text-3xl font-bold">Replies are closed</h2><p className="mt-2 text-lg">{shut}</p></section>;

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError('');
    if (status === 'waiting') { setError('Choose an answer first.'); return; }
    if (preview) { setError('This is your own preview, so the reply was not sent. Open the link in a private window to try it for real.'); return; }
    setBusy(true);
    try { const m = await api<Mine>(`/api/i/${code}`, 'POST', { g: mine?.g ?? null, name: f.name, email: f.email ?? '', status, adults, kids, message: f.message }); onDone(m); setEditing(false); }
    catch (x) { setError((x as Error).message); } finally { setBusy(false); }
  }
  const choices = [['yes', 'Yes, count me in'], ...(info.maybe ? [['maybe', 'Maybe']] : []), ['no', 'Sorry, I cannot']] as [Mine['status'], string][], full = adults + kids >= info.party;
  const step = (name: string, value: number, change: (n: number) => void, min: number) => <div className="flex items-center justify-between gap-4 border-b border-line py-2.5"><span className="font-medium">{name}</span><span className="flex items-center gap-1"><button type="button" className="icon-btn size-11 border border-line md:size-11" aria-label={`Fewer ${name.toLowerCase()}`} disabled={value <= min} onClick={() => change(value - 1)}><Minus size={18} /></button><span className="w-10 text-center font-display text-xl font-bold" aria-live="polite">{value}</span><button type="button" className="icon-btn size-11 border border-line md:size-11" aria-label={`More ${name.toLowerCase()}`} disabled={full} onClick={() => change(value + 1)}><Plus size={18} /></button></span></div>;

  return <form id="reply" className={box} onSubmit={(e) => void send(e)}>
    <h2 className="text-3xl font-bold">{mine ? `Can you make it, ${mine.name.split(' ')[0]}?` : 'Can you make it?'}</h2>{info.deadline && <p className="mt-1 text-soft">Please answer by {dayText(`${info.deadline}T12:00`)}</p>}
    <div role="radiogroup" aria-label="Your answer" className="mt-4 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">{choices.map(([s, name]) => <button key={s} type="button" role="radio" aria-checked={status === s} onClick={() => { setStatus(s); setError(''); }} className={`min-h-13 rounded-xl border-2 px-3 font-semibold ${status === s ? 'border-rani bg-rani text-white' : 'border-line hover:border-ink'}`}>{name}</button>)}</div>
    {status !== 'waiting' && <div className="settle mt-5 space-y-4">
      <label className="block font-medium">Your name<input name="name" required maxLength={80} autoComplete="name" defaultValue={mine?.name ?? ''} className="field mt-1 min-h-12" /></label>
      {status !== 'no' && info.party > 1 && <div>{step(info.kids ? 'Adults' : 'People', adults, setAdults, info.kids && kids > 0 ? 0 : 1)}{info.kids && step('Children', kids, setKids, adults > 0 ? 0 : 1)}{full && <p className="mt-2 text-sm text-soft">This invitation is for up to {info.party} people.</p>}</div>}
      {!mine && <label className="block font-medium">Email <span className="font-normal text-soft">(optional, only the host sees it)</span><input name="email" type="email" maxLength={200} autoComplete="email" className="field mt-1 min-h-12" /></label>}
      <label className="block font-medium">Message to {info.hosts || 'the host'} <span className="font-normal text-soft">(optional)</span><textarea name="message" rows={2} maxLength={600} defaultValue={mine?.message ?? ''} className="field mt-1" /></label>
    </div>}
    {error && <p role="alert" className="mt-4 font-medium text-rani">{error}</p>}
    <button className="btn-main mt-5 min-h-13 w-full text-lg" disabled={busy}>{busy && <Loader2 size={18} className="animate-spin" />}Send my reply</button>
  </form>;
}
