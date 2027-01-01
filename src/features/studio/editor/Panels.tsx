'use client';
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, Bold, CaseUpper, ChevronDown, Copy, Eye, EyeOff, FlipHorizontal2, FlipVertical2, ImagePlus, Italic, Loader2, Lock, Trash2, Type, Unlock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askArt, askClip, askRevision, ratioOf, type Status } from '../design/client';
import { missingFacts } from '../design/brief';
import { ornament, shape, text } from '../design/build';
import { applyRevision } from '../design/normalise';
import { FONTS, fontDef, loadFonts, cssFont } from '../engine/fonts';
import { drawOrnament } from '../engine/ornaments';
import { textLayout, textOf } from '../engine/render';
import { CARD_SIZES, cardSize, EFFECTS, ENTER_ANIMS, LOOP_ANIMS, ORNAMENTS, PATTERNS, type El, type FactKey, type ImageEl, type OrnamentKind, type Project, type TextEl } from '../engine/types';
import { saveAsset, savePicture } from './assets';
import { WITH_INDIC, WITH_VIDEO } from '../scope';
import { addElement, duplicatePicked, removePicked, reorder, sceneOf, setCardSize, setFact, sizeOf, useStudio } from './store';
import { Choice, Colour, Group, Note, Problem, Slider, Toggle } from './ui';

/** Hindi and Marathi faces are only offered when that side of the product is on. */
const FACES = FONTS.filter((f) => WITH_INDIC || f.scripts === 'latin' || f.id === 'poppins');
const LABEL: Record<FactKey, string> = { blessing: 'Opening line', title: 'Heading', names: 'Names', hosts: 'Hosts', date: 'Date', time: 'Time', venue: 'Venue', message: 'Message', rsvp: 'RSVP' };
const nice = (s: string) => (s[0].toUpperCase() + s.slice(1)).replace(/-/g, ' ');
const named = <T extends string>(list: readonly T[], words: Partial<Record<T, string>> = {}) => list.map((x) => [x, words[x] ?? nice(x)] as const);
const useScene = () => useStudio((s) => sceneOf(s))!;

/** Runs a slow job with a busy flag, a readable error, and a clean stop if the panel closes. */
function useJob() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), ctl = useRef<AbortController | null>(null);
  useEffect(() => () => ctl.current?.abort(), []);
  const run = async (job: (signal: AbortSignal) => Promise<void>) => {
    const c = (ctl.current = new AbortController());
    setBusy(true); setError('');
    try { await job(c.signal); } catch (e) { if (!c.signal.aborted) setError((e as Error).message); } finally { if (!c.signal.aborted) setBusy(false); }
  };
  return { busy, error, run };
}
const FileButton = ({ accept, onFile, children, disabled }: { accept: string; onFile: (f: File) => void; children: React.ReactNode; disabled?: boolean }) => (
  <label className={`btn-line w-full cursor-pointer focus-within:border-ink ${disabled ? 'pointer-events-none opacity-45' : ''}`}><input type="file" accept={accept} disabled={disabled} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />{children}</label>
);

export function DetailsPanel() {
  const p = useStudio((s) => s.project)!, settle = useStudio((s) => s.settle), left = missingFacts(p);
  const shown = new Set((WITH_VIDEO ? [p.card, ...p.video] : [p.card]).flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' && e.bind ? [e.bind] : []))));
  return <Group title="Details">
    <Note>{WITH_VIDEO ? 'Change something here and it changes on the card and in the video.' : 'Type here, or tap any words on the card twice.'}</Note>
    {left.length > 0 && <p className="rounded-lg bg-haldi/25 px-3 py-2 text-sm font-medium">Still missing: {left.map((k) => LABEL[k].toLowerCase()).join(', ')}</p>}
    {(Object.keys(LABEL) as FactKey[]).map((k) => <label key={k} className="block text-sm font-medium">{LABEL[k]}
      <textarea rows={k === 'message' || k === 'venue' ? 2 : 1} className="field mt-1 resize-none font-normal" value={p.facts[k]} onChange={(e) => setFact(k, e.target.value)} onBlur={settle} />
      {p.facts[k] && !shown.has(k) && <button type="button" className="mt-1 text-sm font-semibold text-rani hover:underline" onClick={() => addText(p, k)}>Not on this design yet. Add it here</button>}
    </label>)}
  </Group>;
}

function addText(p: Project, bind: FactKey | null, big = false) {
  const s = useStudio.getState(), scene = sceneOf(s)!, size = sizeOf(p, s.mode), like = scene.elements.find((e): e is TextEl => e.type === 'text' && (big ? e.bind === 'names' : e.bind !== 'names'));
  const font = like?.font ?? (p.lang === 'en' ? 'poppins' : 'mukta');
  addElement(text(bind ? '' : 'Your text', 140, size.h / 2 - 60, size.w - 280, big ? 160 : 100, { bind, name: bind ?? 'text', font, size: big ? 110 : 48, color: like?.color ?? '#222222' }));
}

function Swatch({ kind, colors }: { kind: OrnamentKind; colors: [string, string, string] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext('2d')!, [w, h] = SHAPE[kind] ?? [1, 1], k = 420 / Math.max(w, h), near = CLOSE_UP[kind] ?? 1;
    c.width = c.height = 144;
    // Drawn large, then shrunk, so line weights stay in proportion.
    x.translate(72, 72); x.scale(0.3 * near, 0.3 * near); x.translate((-w * k) / 2, (-h * k) / 2);
    for (const [dx, dy] of SCATTERED.includes(kind) ? [[0, 0], [150, 90], [-140, -110], [60, -170]] : [[0, 0]]) { x.save(); x.translate(dx, dy); drawOrnament(x, kind, w * k, h * k, colors, 0); x.restore(); }
  }, [kind, colors]);
  return <canvas ref={ref} className="size-full" />;
}
/** Natural proportions, for pieces that are not square. */
/** Thin or scattered decorations vanish at swatch size: show those closer, and scattered ones denser than they really are. */
const CLOSE_UP: Partial<Record<OrnamentKind, number>> = { confetti: 1.5, stars: 1.6, hearts: 1.2, divider: 2.6, hazard: 2.4 };
/** Other words people type when they look for a sticker. */
const KIN: Partial<Record<OrnamentKind, string>> = { 'floral-corner': 'flower corner rose', bouquet: 'flower rose', roses: 'flower', daisies: 'flower', wreath: 'flower leaf circle christmas', eucalyptus: 'leaf leaves green', branch: 'leaf twig', vine: 'leaf leaves', palm: 'leaf tropical beach', pine: 'christmas tree winter', baubles: 'christmas ornament', toast: 'champagne drink cheers glass', coupe: 'cocktail drink glass', lights: 'string bulb', disco: 'ball dance', 'grad-cap': 'graduation hat school', house: 'home', rings: 'wedding diamond', crescent: 'moon', pumpkin: 'halloween fall', ghost: 'halloween', grill: 'barbecue bbq cookout', sprinkles: 'candy donut', wash: 'watercolor paint', deco: 'gatsby art', divider: 'line flourish', gift: 'present box', bow: 'ribbon', bear: 'teddy animal', dino: 'dinosaur animal', butterflies: 'butterfly insect', lemons: 'fruit citrus', waves: 'sea ocean water', rocket: 'space', sunburst: 'ray', lotus: 'flower', garland: 'flower', sparkle: 'star glitter', cake: 'birthday candle', bunting: 'flag banner', 'party-hat': 'birthday',
  meadow: 'flower wildflower grass poppy', mountains: 'mountain hill outdoors tree', moons: 'moon phase night celestial', magnolia: 'flower blossom branch', pampas: 'grass boho dried', swans: 'swan bird animal love', shells: 'shell beach sea coral starfish', whale: 'animal sea ocean fish', lion: 'animal safari jungle', unicorn: 'animal horse magic', honeycomb: 'honey bee', bees: 'bee insect honey', strawberries: 'strawberry fruit berry', cutouts: 'leaf leaves paper flower',
  tiles: 'tile pattern mosaic', geometry: 'shape circle square pattern', 'stained-glass': 'church window arch frame', 'envelope-flap': 'letter mail', 'wax-seal': 'stamp heart letter', plane: 'airplane travel flight', digger: 'truck construction excavator', hazard: 'tape stripe construction', 'soccer-ball': 'football sport', pixels: 'game gaming monster arcade', 'ice-cream': 'cone dessert sweet', candles: 'candle birthday light', vinyl: 'record music', burst: 'comic superhero explosion bang' };
const SCATTERED: OrnamentKind[] = ['confetti', 'stars', 'hearts'];
const SHAPE: Partial<Record<OrnamentKind, [number, number]>> = { garland: [5, 2], bunting: [4, 1], divider: [6, 1], branch: [3, 1], lantern: [1, 2.3], arch: [3, 4], frame: [3, 4], paisley: [3, 4], balloons: [3, 4], rings: [5, 4],
  meadow: [16, 9], mountains: [3, 2], moons: [12, 7], pampas: [4, 5], swans: [5, 3], whale: [4, 3], unicorn: [7, 8], bees: [4, 3], strawberries: [12, 7], cutouts: [5, 7],
  geometry: [4, 3], 'stained-glass': [4, 7], 'envelope-flap': [3, 2], plane: [3, 1], digger: [3, 2], hazard: [13, 1], pixels: [2, 1], 'ice-cream': [4, 9], candles: [9, 5], burst: [5, 4] };
/** Pieces made to run the whole width of the card, and the edge each one hangs from or stands on. */
const EDGE: Partial<Record<OrnamentKind, 'top' | 'bottom'>> = { garland: 'top', bunting: 'top', strawberries: 'top', hazard: 'top', 'envelope-flap': 'top', meadow: 'bottom', mountains: 'bottom', candles: 'bottom' };

export function AddPanel() {
  const p = useStudio((s) => s.project)!, mode = useStudio((s) => s.mode), size = sizeOf(p, mode), job = useJob(), [q, setQ] = useState('');
  const stickers = ORNAMENTS.filter((k) => `${k.replace(/-/g, ' ')} ${KIN[k] ?? ''}`.includes(q.trim().toLowerCase().replace(/s$/, '')));
  const colors = [p.palette[4] ?? p.palette[0], p.palette[5] ?? p.palette[1] ?? p.palette[0], p.palette[6] ?? p.palette[2] ?? p.palette[0]] as [string, string, string];
  const colorKey = colors.join(), stable = useRef(colors); if (stable.current.join() !== colorKey) stable.current = colors;
  const add = (kind: OrnamentKind) => {
    const [a, b] = SHAPE[kind] ?? [1, 1], edge = EDGE[kind], w = edge ? size.w : kind === 'divider' ? 600 : Math.min(420, (420 * a) / b), h = ((w * b) / a) * (kind === 'garland' || kind === 'bunting' ? 0.6 : 1);
    addElement(ornament(kind, (size.w - w) / 2, edge === 'top' || kind === 'lantern' ? 0 : edge === 'bottom' ? size.h - h : (size.h - h) / 2, w, h, colors));
  };
  return <>
    <Group title="Text"><div className="grid grid-cols-2 gap-2"><button className="btn-line" onClick={() => addText(p, null, true)}><Type size={18} />Heading</button><button className="btn-line" onClick={() => addText(p, null)}><Type size={15} />Text</button></div></Group>
    <Group title="Photo">
      <FileButton accept="image/*" disabled={job.busy} onFile={(f) => void job.run(async () => { const asset = await savePicture(f); const s = Math.min(size.w, size.h) * 0.5; addElement({ ...shape('rect', (size.w - s) / 2, (size.h - s) / 2, s, s), type: 'image', name: 'photo', asset, fit: 'cover', mask: 'rounded', flipX: false } as unknown as ImageEl); })}><ImagePlus size={18} />Add a photo</FileButton>
      <Problem>{job.error}</Problem>
    </Group>
    <Group title="Stickers"><input type="search" aria-label="Find a sticker" placeholder="Balloon, flower, star..." className="field" value={q} onChange={(e) => setQ(e.target.value)} />
      {stickers.length === 0 && <Note>No sticker by that name. Try a simpler word.</Note>}
      <div className="grid grid-cols-4 gap-1.5">{stickers.map((k) => <button key={k} title={nice(k)} aria-label={`Add ${nice(k)}`} className="aspect-square rounded-lg bg-table p-1.5 hover:ring-2 hover:ring-ink" onClick={() => add(k)}><Swatch kind={k} colors={stable.current} /></button>)}</div></Group>
    <Group title="Shapes"><div className="grid grid-cols-2 gap-2">{(['rect', 'ellipse', 'dome', 'line'] as const).map((k) => <button key={k} className="btn-line px-2" onClick={() => addElement(shape(k, size.w / 2 - 200, size.h / 2 - (k === 'line' ? 10 : 200), 400, k === 'line' ? 20 : 400, { fill: k === 'line' ? null : colors[0], stroke: k === 'line' ? colors[0] : null, strokeWidth: k === 'line' ? 5 : 0 }))}>{{ rect: 'Box', ellipse: 'Circle', dome: 'Doorway', line: 'Line' }[k]}</button>)}</div></Group>
  </>;
}

export function BackgroundPanel({ status }: { status: Status }) {
  const p = useStudio((s) => s.project)!, mode = useStudio((s) => s.mode), scene = useScene(), { changeScene } = useStudio.getState(), bg = scene.background;
  const job = useJob(), [prompt, setPrompt] = useState(p.artPrompt), [all, setAll] = useState(false), [what, setWhat] = useState<'image' | 'clip'>('image');
  // The scene may change while artwork is being made, so remember where it was asked for.
  const place = (asset: string, assetType: 'image' | 'video', sceneId: string, card: boolean) => useStudio.getState().change((d) => {
    for (const s of card ? [d.card] : all ? d.video : d.video.filter((v) => v.id === sceneId)) s.background = { ...s.background, asset, assetType, veil: s.background.veil || 0.25 };
  });
  return <>
    <Group title="Colors">
      <Choice label="Fill" value={bg.kind} options={[['solid', 'One color'], ['linear', 'Blend'], ['radial', 'Glow from the center']]} onChange={(v) => changeScene((s) => { s.background.kind = v; })} />
      <Colour label="First color" value={bg.colors[0]} onChange={(c) => changeScene((s) => { s.background.colors[0] = c; }, 'bg0')} />
      {bg.kind !== 'solid' && <Colour label="Second color" value={bg.colors[1]} onChange={(c) => changeScene((s) => { s.background.colors[1] = c; }, 'bg1')} />}
      {bg.kind === 'linear' && <Slider label="Direction" value={bg.angle} min={0} max={360} show={`${bg.angle}°`} onChange={(n) => changeScene((s) => { s.background.angle = n; }, 'bgangle')} />}
    </Group>
    <Group title="Picture or clip">
      <FileButton accept={mode === 'video' ? 'image/*,video/mp4,video/webm,video/quicktime' : 'image/*'} disabled={job.busy} onFile={(f) => void job.run(async () => { const at = scene.id, card = mode === 'card', clip = f.type.startsWith('video/'); if (clip && f.size > 80e6) throw new Error('This clip is over 80 MB. Trim it and try again.'); place(clip ? await saveAsset(f) : await savePicture(f), clip ? 'video' : 'image', at, card); })}><ImagePlus size={18} />{mode === 'video' ? 'Upload a picture or clip' : 'Upload a picture'}</FileButton>
      {status.art ? <>
        <label className="block text-sm font-medium">Or describe it for AI<textarea rows={3} className="field mt-1 font-normal" maxLength={1000} value={prompt} onChange={(e) => setPrompt(e.target.value)} /></label>
        {mode === 'video' && <Choice label="Make" value={what} options={[['image', 'A still picture'], ['clip', 'A moving clip (slower, costs more)']]} onChange={setWhat} />}
        <button className="btn-main w-full" disabled={job.busy || prompt.trim().length < 3} onClick={() => void job.run(async (signal) => {
          const at = scene.id, card = mode === 'card';
          if (!card && what === 'clip') return place(await saveAsset(await askClip(prompt, Math.min(8, Math.max(3, Math.round(scene.duration + 1))), signal)), 'video', at, card);
          place(await savePicture(await askArt(prompt, card ? ratioOf(cardSize(p)) : '9:16', signal)), 'image', at, card);
        })}>{job.busy && <Loader2 size={18} className="animate-spin" />}{job.busy ? 'Painting...' : 'Create background'}</button>
      </> : WITH_VIDEO && <Note>AI artwork needs a Gemini key on this server.</Note>}
      {mode === 'video' && <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-rani" checked={all} onChange={(e) => setAll(e.target.checked)} />Use it in every scene</label>}
      <Problem>{job.error}</Problem>
      {bg.asset && <><Slider label="Soften the picture" value={bg.veil} min={0} max={0.9} step={0.05} onChange={(n) => changeScene((s) => { s.background.veil = n; }, 'veil')} /><button className="btn-line w-full" onClick={() => changeScene((s) => { s.background.asset = null; })}>Remove picture</button></>}
    </Group>
    <Group title="Pattern">
      <Choice label="Pattern" value={bg.pattern} options={named(PATTERNS)} onChange={(v) => changeScene((s) => { s.background.pattern = v; if (!s.background.patternOpacity) s.background.patternOpacity = 0.12; })} />
      {bg.pattern !== 'none' && <><Colour label="Pattern color" value={bg.patternColor} onChange={(c) => changeScene((s) => { s.background.patternColor = c; }, 'pcol')} /><Slider label="Strength" value={bg.patternOpacity} min={0} max={0.5} step={0.01} onChange={(n) => changeScene((s) => { s.background.patternOpacity = n; }, 'pop')} /></>}
    </Group>
    <Group title="Falling effect">
      <Choice label="Effect" value={scene.effect} options={named(EFFECTS)} onChange={(v) => changeScene((s) => { s.effect = v; })} />
      {scene.effect !== 'none' && <Colour label="Effect color" value={scene.effectColor} onChange={(c) => changeScene((s) => { s.effectColor = c; }, 'fx')} />}
    </Group>
    {mode === 'card' ? <Group title="Card shape"><Choice label="Shape" value={p.cardSize} options={[...(p.cardSize === 'custom' ? [['custom', 'As uploaded'] as const] : []), ...(Object.keys(CARD_SIZES) as (keyof typeof CARD_SIZES)[]).map((k) => [k, CARD_SIZES[k].label] as const)]} onChange={(v) => { if (v !== 'custom') setCardSize(v as keyof typeof CARD_SIZES); }} /></Group>
      : <Group title="Scene"><Slider label="Length" value={scene.duration} min={2} max={12} step={0.5} show={`${scene.duration} s`} onChange={(n) => changeScene((s) => { s.duration = n; }, 'dur')} /><Choice label="Arrives with" value={scene.transition} options={[['fade', 'Fade'], ['slide', 'Slide up'], ['none', 'Cut']]} onChange={(v) => changeScene((s) => { s.transition = v; })} /></Group>}
  </>;
}

export function LayersPanel() {
  const scene = useScene(), p = useStudio((s) => s.project)!, picked = useStudio((s) => s.picked), { pick, changeEl } = useStudio.getState();
  return <Group title="Layers"><Note>Top of the list is in front.</Note><ul className="space-y-1">{[...scene.elements].reverse().map((e) => {
    const name = e.type === 'text' ? textOf(e, p.facts) || `Empty ${e.name}` : nice(e.name);
    return <li key={e.id} className={`flex items-center rounded-lg ${picked.includes(e.id) ? 'bg-rani-tint' : 'hover:bg-table'}`}>
      <button className={`min-h-11 min-w-0 flex-1 truncate px-3 text-left text-[15px] md:min-h-9 ${e.hidden ? 'text-soft line-through' : ''}`} onClick={() => { pick([e.id]); useStudio.getState().setTab('layers'); }}>{name}</button>
      <button className="icon-btn" aria-label={`Bring ${name} forward`} onClick={() => reorder(e.id, 1)}><ArrowUp size={16} /></button>
      <button className="icon-btn" aria-label={`Send ${name} back`} onClick={() => reorder(e.id, -1)}><ArrowDown size={16} /></button>
      <button className="icon-btn" aria-label={`${e.locked ? 'Unlock' : 'Lock'} ${name}`} onClick={() => changeEl(e.id, (x) => { x.locked = !x.locked; })}>{e.locked ? <Lock size={16} /> : <Unlock size={16} className="opacity-45" />}</button>
      <button className="icon-btn" aria-label={`${e.hidden ? 'Show' : 'Hide'} ${name}`} onClick={() => changeEl(e.id, (x) => { x.hidden = !x.hidden; })}>{e.hidden ? <EyeOff size={16} /> : <Eye size={16} className="opacity-45" />}</button>
    </li>;
  })}</ul></Group>;
}

export function MusicPanel() {
  const m = useStudio((s) => s.project!.music), { change } = useStudio.getState(), job = useJob();
  return <Group title="Music">
    <Note>These tunes are made by the studio, so they are free to use anywhere.</Note>
    <Choice label="Tune" value={m.track} options={[['santoor', 'Santoor - bright, festive'], ['tanpura', 'Tanpura - calm, devotional'], ['celebration', 'Celebration - upbeat'], ['musicbox', 'Music box - gentle, children'], ...(m.asset ? [['upload', 'Your file'] as const] : []), ['none', 'No music']]} onChange={(v) => change((p) => { p.music.track = v; })} />
    <FileButton accept="audio/*" disabled={job.busy} onFile={(f) => void job.run(async () => { if (f.size > 30e6) throw new Error('This file is over 30 MB. Use a shorter one.'); const asset = await saveAsset(f); change((p) => { p.music.asset = asset; p.music.track = 'upload'; }); })}>Use my own music</FileButton>
    <Problem>{job.error}</Problem>
    {m.track !== 'none' && <Slider label="Volume" value={m.volume} min={0} max={1} step={0.05} show={`${Math.round(m.volume * 100)}%`} onChange={(n) => change((p) => { p.music.volume = n; }, 'vol')} />}
    <Note>Press Play to hear it with the video.</Note>
  </Group>;
}

export function AiPanel({ status }: { status: Status }) {
  const p = useStudio((s) => s.project)!, mode = useStudio((s) => s.mode), scene = useScene(), job = useJob();
  const [ask, setAsk] = useState(''), [scope, setScope] = useState<'scene' | 'all'>('scene'), [done, setDone] = useState('');
  const go = () => job.run(async (signal) => {
    setDone('');
    const card = mode === 'card', scenes = card ? [p.card] : scope === 'all' ? p.video : [scene];
    const r = await askRevision(ask, p, scenes, card, signal);
    if (useStudio.getState().project !== p) throw new Error('You changed the design while Claude was working, so nothing was replaced. Ask again.');
    const next = applyRevision(scenes, r.scenes, sizeOf(p, mode), p.palette);
    useStudio.getState().pick([]);
    useStudio.getState().change((d) => { d.facts = { ...d.facts, ...r.facts }; if (card) d.card = next[0]; else d.video = d.video.map((v) => next.find((n) => n.id === v.id) ?? v); });
    setDone(r.summary); setAsk('');
  });
  if (!status.design) return <Group title="Ask AI"><Note>This needs a Claude key on the server. Add ANTHROPIC_API_KEY to the .env.local file and restart. Everything else works without it.</Note></Group>;
  return <Group title="Ask AI to change it">
    <label className="block text-sm font-medium">What should be different?<textarea rows={4} maxLength={1000} className="field mt-1 font-normal" placeholder="Make it feel more festive and move the date above the venue" value={ask} onChange={(e) => setAsk(e.target.value)} /></label>
    {mode === 'video' && <Choice label="Change" value={scope} options={[['scene', 'This scene'], ['all', 'The whole video']]} onChange={setScope} />}
    <button className="btn-main w-full" disabled={job.busy || ask.trim().length < 2} onClick={() => void go()}>{job.busy && <Loader2 size={18} className="animate-spin" />}{job.busy ? 'Working on it...' : 'Change it'}</button>
    <Problem>{job.error}</Problem>{done && <p role="status" className="text-sm">{done} <button className="font-semibold text-rani hover:underline" onClick={() => { useStudio.getState().undo(); setDone(''); }}>Undo</button></p>}
  </Group>;
}

let ruler: CanvasRenderingContext2D | null = null;
/** The size actually on screen, which can be smaller than the size asked for. */
const drawnSize = (el: TextEl, p: Project) => Math.round(textLayout((ruler ??= document.createElement('canvas').getContext('2d')!), el, textOf(el, p.facts) || ' ').size);

export function EditPanel() {
  const scene = useScene(), picked = useStudio((s) => s.picked), p = useStudio((s) => s.project)!, mode = useStudio((s) => s.mode), job = useJob(), { changeEl, settle } = useStudio.getState();
  useEffect(() => { void loadFonts(FACES.map((f) => f.id)); }, []);
  const el = scene.elements.find((e) => e.id === picked[0]);
  const tools = <div className="flex gap-2"><button className="btn-line flex-1" onClick={duplicatePicked}><Copy size={16} />Duplicate</button><button className="btn-line flex-1" onClick={removePicked}><Trash2 size={16} />Delete</button></div>;
  if (!el) return <Group title="Edit"><Note>Tap something on the design to change it.</Note></Group>;
  if (picked.length > 1) return <Group title={`${picked.length} items`}><Note>Drag to move them together.</Note>{tools}</Group>;
  const set = <T extends El>(fn: (e: T) => void, tag?: string) => changeEl(el.id, (e) => fn(e as T), tag && `${tag}:${el.id}`);
  return <>
    {el.type === 'text' && <Group title={el.bind ? LABEL[el.bind] : 'Text'}>
      <textarea aria-label="Text" rows={2} className="field resize-y" value={textOf(el, p.facts)} onChange={(e) => (el.bind ? setFact(el.bind, e.target.value) : set<TextEl>((x) => { x.text = e.target.value; }, 'text'))} onBlur={settle} />
      {el.bind && <Note>This line also appears under Details. <button className="font-semibold text-rani hover:underline" onClick={() => set<TextEl>((x) => { x.text = p.facts[x.bind!]; x.bind = null; })}>Unlink it</button></Note>}
      <details className="group rounded-lg border border-line open:border-ink"><summary className="flex h-12 cursor-pointer list-none items-center justify-between gap-2 px-3"><span className="min-w-0 truncate" style={{ font: cssFont(el.font, 21) }}>{fontDef(el.font).label}</span><span className="flex shrink-0 items-center gap-1 text-sm text-soft">Font<ChevronDown size={17} className="transition-transform group-open:rotate-180" /></span></summary>
        <div role="radiogroup" aria-label="Font" className="grid grid-cols-2 gap-1.5 p-2 pt-0">{(FACES.some((f) => f.id === el.font) ? FACES : FONTS).map((f) => <button key={f.id} type="button" role="radio" aria-checked={el.font === f.id} onClick={() => set<TextEl>((x) => { x.font = f.id; })} className={`h-11 min-w-0 truncate rounded-lg border px-2 ${el.font === f.id ? 'border-rani bg-rani-tint' : 'border-line hover:border-ink'}`} style={{ font: cssFont(f.id, 19) }}>{f.label}</button>)}</div></details>
      <Slider label="Size" value={drawnSize(el, p)} min={16} max={320} onChange={(n) => set<TextEl>((x) => {
        // Text always fits its box, so a new size means a new box: same centre, and never wider than the page.
        const k = n / drawnSize(x, p), page = sizeOf(p, mode).w - 40, cx = x.x + x.w / 2, cy = x.y + x.h / 2;
        x.size = n; x.h *= k; x.w = Math.max(x.w, Math.min(page, x.w * k)); x.x = cx - x.w / 2; x.y = cy - x.h / 2;
      }, 'size')} />
      <div className="flex flex-wrap gap-1.5">
        <Toggle on={el.bold} label="Bold" onClick={() => set<TextEl>((x) => { x.bold = !x.bold; })}><Bold size={16} /></Toggle><Toggle on={el.italic} label="Italic" onClick={() => set<TextEl>((x) => { x.italic = !x.italic; })}><Italic size={16} /></Toggle><Toggle on={el.uppercase} label="Capitals" onClick={() => set<TextEl>((x) => { x.uppercase = !x.uppercase; })}><CaseUpper size={18} /></Toggle>
        {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, I]) => <Toggle key={a} on={el.align === a} label={`Align ${a}`} onClick={() => set<TextEl>((x) => { x.align = a; })}><I size={16} /></Toggle>)}
      </div>
      <Colour label="Color" value={el.color} onChange={(c) => set<TextEl>((x) => { x.color = c; }, 'color')} />
      <div className="text-sm"><span>Finish</span><div role="radiogroup" aria-label="Finish" className="mt-1 grid grid-cols-3 gap-1.5">{(['plain', 'foil', 'glitter'] as const).map((f) => <button key={f} type="button" role="radio" aria-checked={(el.finish ?? 'plain') === f} onClick={() => set<TextEl>((x) => { x.finish = f; })} className={`min-h-10 rounded-lg border font-semibold ${(el.finish ?? 'plain') === f ? 'border-rani bg-rani-tint' : 'border-line hover:border-ink'}`}>{nice(f)}</button>)}</div></div>
      <Slider label="Letter spacing" value={el.letterSpacing} min={-4} max={24} onChange={(n) => set<TextEl>((x) => { x.letterSpacing = n; }, 'ls')} />
      <Slider label="Line spacing" value={el.lineHeight} min={0.9} max={2} step={0.05} onChange={(n) => set<TextEl>((x) => { x.lineHeight = n; }, 'lh')} />
      <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-rani" checked={el.shadow} onChange={() => set<TextEl>((x) => { x.shadow = !x.shadow; })} />Soft shadow</label>
    </Group>}
    {el.type === 'ornament' && <Group title={nice(el.kind)}>
      {([0, 1, 2] as const).map((i) => <Colour key={i} label={`Color ${i + 1}`} value={el.colors[i]} onChange={(c) => set<typeof el>((x) => { x.colors[i] = c; }, `c${i}`)} />)}
      <div className="flex gap-1.5"><Toggle on={el.flipX} label="Flip sideways" onClick={() => set<typeof el>((x) => { x.flipX = !x.flipX; })}><FlipHorizontal2 size={16} /></Toggle><Toggle on={el.flipY} label="Flip upside down" onClick={() => set<typeof el>((x) => { x.flipY = !x.flipY; })}><FlipVertical2 size={16} /></Toggle></div>
      <Choice label="Swap for" value={el.kind} options={named(ORNAMENTS)} onChange={(v) => set<typeof el>((x) => { x.kind = v; x.name = v; })} />
    </Group>}
    {el.type === 'shape' && <Group title="Shape">
      {el.shape !== 'line' && <Colour label="Fill" value={el.fill ?? '#ffffff'} onChange={(c) => set<typeof el>((x) => { x.fill = c; }, 'fill')} />}
      <Colour label="Outline" value={el.stroke ?? '#ffffff'} onChange={(c) => set<typeof el>((x) => { x.stroke = c; x.strokeWidth ||= 4; }, 'stroke')} />
      <Slider label="Outline width" value={el.strokeWidth} min={0} max={40} onChange={(n) => set<typeof el>((x) => { x.strokeWidth = n; x.stroke ??= '#222222'; }, 'sw')} />
      {el.shape === 'rect' && <Slider label="Round corners" value={el.radius} min={0} max={300} onChange={(n) => set<typeof el>((x) => { x.radius = n; }, 'rad')} />}
    </Group>}
    {el.type === 'image' && <Group title="Photo">
      <FileButton accept="image/*" disabled={job.busy} onFile={(f) => void job.run(async () => { const asset = await savePicture(f); set<ImageEl>((x) => { x.asset = asset; x.zoom = 1; x.focusX = x.focusY = 0; }); })}><ImagePlus size={18} />{el.asset ? 'Use another photo' : 'Add your photo'}</FileButton>
      <Problem>{job.error}</Problem>
      {el.asset && <>
        <Slider label="Zoom in" value={el.zoom ?? 1} min={1} max={4} step={0.05} show={`${Math.round((el.zoom ?? 1) * 100)}%`} onChange={(n) => set<ImageEl>((x) => { x.zoom = n; }, 'pz')} />
        <Slider label="Move sideways" value={el.focusX ?? 0} min={-1} max={1} step={0.02} show="" onChange={(n) => set<ImageEl>((x) => { x.focusX = n; }, 'px')} />
        <Slider label="Move up or down" value={el.focusY ?? 0} min={-1} max={1} step={0.02} show="" onChange={(n) => set<ImageEl>((x) => { x.focusY = n; }, 'py')} />
      </>}
      <Choice label="Cut-out" value={el.mask} options={[['none', 'Square corners'], ['rounded', 'Rounded'], ['circle', 'Circle'], ['dome', 'Doorway'], ['arch', 'Palace arch']]} onChange={(v) => set<ImageEl>((x) => { x.mask = v; })} />
      <Choice label="Fit" value={el.fit} options={[['cover', 'Fill the frame'], ['contain', 'Show the whole photo']]} onChange={(v) => set<ImageEl>((x) => { x.fit = v; })} />
      <Toggle on={el.flipX} label="Flip sideways" onClick={() => set<ImageEl>((x) => { x.flipX = !x.flipX; })}><FlipHorizontal2 size={16} /></Toggle>
    </Group>}
    <Group title="Arrange">
      <div className="flex gap-2"><button className="btn-line flex-1 px-2" onClick={() => reorder(el.id, 1)}><ArrowUp size={16} />Forward</button><button className="btn-line flex-1 px-2" onClick={() => reorder(el.id, -1)}><ArrowDown size={16} />Back</button></div>
      <Slider label="Opacity" value={el.opacity} min={0.05} max={1} step={0.05} show={`${Math.round(el.opacity * 100)}%`} onChange={(n) => set((x) => { x.opacity = n; }, 'op')} />
      <Slider label="Rotation" value={el.rotation} min={-180} max={180} show={`${el.rotation}°`} onChange={(n) => set((x) => { x.rotation = n; }, 'rot')} />
      {tools}
    </Group>
    {mode === 'video' && <Group title="Movement">
      <Choice label="Arrives" value={el.anim.enter} options={named(ENTER_ANIMS, { none: 'Already there', rise: 'Rises up', drop: 'Drops in', zoom: 'Grows', reveal: 'Written across' })} onChange={(v) => set((x) => { x.anim.enter = v; })} />
      {el.anim.enter !== 'none' && <><Slider label="Starts after" value={el.anim.delay} min={0} max={Math.max(1, scene.duration - 1)} step={0.1} show={`${el.anim.delay.toFixed(1)} s`} onChange={(n) => set((x) => { x.anim.delay = n; }, 'delay')} /><Slider label="Takes" value={el.anim.duration} min={0.2} max={3} step={0.1} show={`${el.anim.duration.toFixed(1)} s`} onChange={(n) => set((x) => { x.anim.duration = n; }, 'adur')} /></>}
      <Choice label="Then" value={el.anim.loop} options={named(LOOP_ANIMS, { none: 'Stays still' })} onChange={(v) => set((x) => { x.anim.loop = v; })} />
    </Group>}
  </>;
}
