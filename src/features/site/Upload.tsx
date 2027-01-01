'use client';
import { ImageUp, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { background, scene } from '../studio/design/build';
import { savePicture } from '../studio/editor/assets';
import { saveProject } from '../studio/editor/store';
import { uid, type Facts, type Project } from '../studio/engine/types';

/** Turns someone's own picture into a card of the same shape, ready for text, printing and replies. */
export async function projectFromPicture(file: File): Promise<Project> {
  if (file.type === 'application/pdf') throw new Error('PDF files cannot be opened here yet. Save the page as a PNG or JPG and upload that.');
  if (file.size > 40e6) throw new Error('This picture is over 40 MB. Save a smaller copy and try again.');
  const asset = await savePicture(file, 3000), img = await createImageBitmap(file), k = 1080 / Math.min(img.width, img.height);
  if (Math.max(img.width / img.height, img.height / img.width) > 4) throw new Error('This picture is too long and thin for a card.');
  // Even numbers, because video encoders refuse odd sizes.
  const size = { w: 2 * Math.round((img.width * k) / 2), h: 2 * Math.round((img.height * k) / 2) }, now = Date.now(), page = background('#ffffff', '#ffffff', { asset });
  return {
    version: 1, id: uid() + uid(), name: file.name.replace(/\.[^.]+$/, '').slice(0, 50) || 'My card', brief: '', lang: 'en', madeBy: 'upload', palette: ['#21132f', '#c9185b', '#ffc02e', '#ffffff'], artPrompt: '',
    facts: { blessing: '', title: '', names: '', hosts: '', date: '', time: '', venue: '', message: '', rsvp: '' } satisfies Facts,
    cardSize: 'custom', customSize: size, card: scene('Card', page, []), video: [scene('Video', background('#ffffff'), [])], music: { track: 'none', asset: null, volume: 0.7 }, createdAt: now, updatedAt: now,
  };
}

export function Upload() {
  const router = useRouter(), [busy, setBusy] = useState(false), [error, setError] = useState(''), [over, setOver] = useState(false);
  async function take(f?: File) {
    if (!f || busy) return;
    setBusy(true); setError('');
    try { const p = await projectFromPicture(f); await saveProject(p); router.push(`/studio/${p.id}`); } catch (e) { setError((e as Error).message); setBusy(false); }
  }
  return <main className="mx-auto max-w-3xl px-5 pt-12">
    <h1 className="text-4xl font-bold sm:text-5xl">Bring your own card</h1>
    <p className="mt-3 text-lg text-soft">Made something elsewhere, or have a photo that says it all? Upload it, add text if you need to, then print it or send it with replies.</p>
    <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }}
      className={`mt-8 flex min-h-72 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 text-center focus-within:border-rani ${over ? 'border-rani bg-rani-tint' : 'border-soft/50 hover:border-ink'}`}>
      {busy ? <Loader2 size={40} className="animate-spin text-rani" /> : <ImageUp size={40} className="text-rani" />}
      <span className="font-display text-2xl font-bold">{busy ? 'Opening your card...' : 'Choose a picture'}</span><span className="text-soft">or drop it here. PNG, JPG or WebP, any shape.</span>
      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
    </label>
    <p role="alert" className="mt-4 font-medium text-rani empty:hidden">{error}</p>
  </main>;
}
