'use client';
import { SlidersHorizontal, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { HUES, SHAPES, type Filters as F } from '../catalog';

/** Filters live in the address, so a filtered page can be shared, bookmarked and stepped back through. */
export function Filters({ now, themes, count }: { now: F; themes: string[]; count: number }) {
  const router = useRouter(), path = usePathname(), [busy, start] = useTransition();
  const set = (more: Partial<F>) => {
    const next = { ...now, ...more }, q = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && !(k === 'sort' && v === 'featured')) q.set(k, v === true ? '1' : String(v));
    start(() => router.replace(`${path}${q.size ? `?${q}` : ''}`, { scroll: false }));
  };
  const active = [now.hue, now.shape, now.theme, now.photo, now.moving, now.q].filter(Boolean).length;
  const chip = (on: boolean) => `inline-flex min-h-10 items-center rounded-full border px-3.5 text-[15px] first-letter:uppercase ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}`;
  const body = <div className="space-y-6">
    <fieldset><legend className="mb-2.5 font-semibold">Color</legend><div className="flex flex-wrap gap-2">{Object.entries(HUES).map(([id, [name, hex]]) => <button key={id} type="button" aria-pressed={now.hue === id} aria-label={name} title={name} onClick={() => set({ hue: now.hue === id ? undefined : id })} className="size-9 rounded-full border border-black/20 aria-pressed:ring-3 aria-pressed:ring-rani aria-pressed:ring-offset-2" style={{ background: hex }} />)}</div></fieldset>
    <fieldset><legend className="mb-2.5 font-semibold">Shape</legend><div className="flex flex-wrap gap-2">{Object.entries(SHAPES).map(([id, name]) => <button key={id} type="button" aria-pressed={now.shape === id} className={chip(now.shape === id)} onClick={() => set({ shape: now.shape === id ? undefined : id })}>{name}</button>)}</div></fieldset>
    <fieldset><legend className="mb-2.5 font-semibold">Extras</legend><div className="flex flex-wrap gap-2"><button type="button" aria-pressed={!!now.photo} className={chip(!!now.photo)} onClick={() => set({ photo: !now.photo })}>Holds a photo</button><button type="button" aria-pressed={!!now.moving} className={chip(!!now.moving)} onClick={() => set({ moving: !now.moving })}>Animated</button></div></fieldset>
    {themes.length > 0 && <fieldset><legend className="mb-2.5 font-semibold">Style</legend><div className="flex flex-wrap gap-2">{themes.map((t) => <button key={t} type="button" aria-pressed={now.theme === t} className={chip(now.theme === t)} onClick={() => set({ theme: now.theme === t ? undefined : t })}>{t}</button>)}</div></fieldset>}
  </div>;
  return <div className={busy ? 'opacity-70' : ''}>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-4">
      <p role="status" className="font-semibold">{count} {count === 1 ? 'design' : 'designs'}</p>
      {now.q && <button type="button" className={chip(false)} onClick={() => set({ q: undefined })}>&ldquo;{now.q}&rdquo;<X size={15} className="ml-1.5" aria-label="Clear search" /></button>}
      {active > 0 && <button type="button" className="font-semibold text-rani hover:underline" onClick={() => start(() => router.replace(path, { scroll: false }))}>Clear all</button>}
      <label className="ml-auto flex items-center gap-2 text-[15px]">Sort<select className="field w-auto" value={now.sort ?? 'featured'} onChange={(e) => set({ sort: e.target.value })}><option value="featured">Featured</option><option value="name">A to Z</option></select></label>
    </div>
    <details className="border-b border-line lg:hidden"><summary className="flex min-h-12 cursor-pointer items-center gap-2 font-semibold"><SlidersHorizontal size={18} />Filters{active > 0 && ` (${active})`}</summary><div className="pb-5">{body}</div></details>
    <div className="hidden pt-6 lg:block">{body}</div>
  </div>;
}
