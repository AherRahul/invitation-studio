'use client';
import { Heart, Play } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { cardOf, designOf, swatchOf } from '../catalog';
import { SceneView } from '../studio/editor/SceneView';
import { CARD_SIZES } from '../studio/engine/types';
import { toggleSaved, useSaved } from './api';

export function SaveButton({ slug, className = '', words = false }: { slug: string; className?: string; words?: boolean }) {
  const on = useSaved().includes(slug), name = designOf(slug)?.name;
  return <button type="button" aria-pressed={on} aria-label={words ? undefined : `${on ? 'Remove' : 'Save'} ${name}`} onClick={() => void toggleSaved(slug)} className={className}><Heart size={18} className={on ? 'fill-rani text-rani' : ''} />{words && (on ? 'Saved' : 'Save')}</button>;
}

/** One design on a shelf. Every shape sits in the same tall space, so rows stay level. */
export function Tile({ slug, way = 0 }: { slug: string; way?: number }) {
  const d = designOf(slug)!, [over, setOver] = useState(false), size = CARD_SIZES[d.shape];
  return <div className="group relative min-w-0" onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(true); }} onPointerLeave={() => setOver(false)}>
    <Link href={`/card/${slug}${way ? `?way=${way + 1}` : ''}`} className="block" onFocus={() => setOver(true)} onBlur={() => setOver(false)}>
      <span className="flex aspect-[5/7] items-center justify-center"><SceneView scene={cardOf(d, way)} size={size} facts={d.facts} play={!!d.moving && over} label={`${d.name} invitation`} className="rounded-sm shadow-[0_2px_10px_rgb(33_19_47/0.18)] transition-shadow group-hover:shadow-[0_8px_26px_rgb(33_19_47/0.28)]" /></span>
      <span className="mt-2.5 flex items-center gap-1.5 text-[15px] font-medium"><span className="min-w-0 truncate">{d.name}</span>{d.moving && <Play size={13} className="shrink-0 fill-current text-soft" aria-label="Moves" />}</span>
      <span className="flex gap-1.5 pt-1" aria-label={`${d.ways.length} colors`}>{d.ways.map((w, i) => <span key={w.name} className="size-3.5 rounded-full border border-black/15" style={{ background: swatchOf(d, i) }} />)}{d.photo && <span className="ml-1 text-xs text-soft">Add a photo</span>}</span>
    </Link>
    <SaveButton slug={slug} className="absolute top-2 right-2 flex size-10 items-center justify-center rounded-full bg-white/95 shadow transition-opacity hover:text-rani focus-visible:opacity-100 aria-pressed:opacity-100 lg:opacity-0 lg:group-hover:opacity-100" />
  </div>;
}
export const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4">{children}</div>;
