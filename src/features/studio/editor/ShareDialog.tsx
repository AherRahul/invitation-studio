'use client';
import { Download, Loader2, MessageCircle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { missingFacts } from '../design/brief';
import { videoLength } from '../engine/render';
import { useStudio } from './store';

/** Makes the final files. Making and sharing are two taps: browsers only allow sharing right after a tap. */
export function ShareDialog({ onClose }: { onClose: () => void }) {
  const p = useStudio((s) => s.project)!, startMode = useStudio((s) => s.mode);
  const [kind, setKind] = useState<'card' | 'video'>(startMode), [file, setFile] = useState<{ file: File; url: string } | null>(null), [progress, setProgress] = useState<number | null>(null), [error, setError] = useState(''), [copied, setCopied] = useState(false);
  const box = useRef<HTMLDialogElement>(null), ctl = useRef<AbortController | null>(null);
  useEffect(() => { box.current?.showModal(); return () => ctl.current?.abort(); }, []);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);
  const missing = missingFacts(p), secs = videoLength(p.video);
  const load = () => import('../export/video');

  async function make() {
    const c = (ctl.current = new AbortController());
    setError(''); setFile(null); setProgress(0);
    try {
      const { exportCard, exportVideo } = await load();
      const f = kind === 'card' ? await exportCard(p) : await exportVideo(p, setProgress, c.signal);
      if (!c.signal.aborted) setFile({ file: f, url: URL.createObjectURL(f) });
    } catch (e) { if (!c.signal.aborted) setError((e as Error).message || 'The file could not be made. Please try again.'); } finally { setProgress(null); }
  }
  async function share() {
    const { caption } = await load();
    try { await navigator.share({ files: [file!.file], text: caption(p) }); } catch (e) { if ((e as Error).name !== 'AbortError') setError('Sharing did not work here. Download the file and attach it in WhatsApp.'); }
  }
  const canShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file.file] });
  const swap = (k: 'card' | 'video') => { ctl.current?.abort(); setProgress(null); setKind(k); setFile(null); setError(''); };

  return <dialog ref={box} onClose={onClose} aria-labelledby="share-title" className="m-auto max-h-[92dvh] w-[min(440px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink backdrop:bg-ink/60 open:flex">
    <header className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5"><h2 id="share-title" className="text-lg font-semibold">Send your invitation</h2><button className="icon-btn" aria-label="Close" onClick={() => box.current?.close()}><X size={20} /></button></header>
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
      <div className="grid grid-cols-2 rounded-lg bg-table p-1" role="group" aria-label="What to send">{([['card', 'Card'], ['video', 'Video']] as const).map(([k, n]) => <button key={k} aria-pressed={kind === k} onClick={() => swap(k)} className={`min-h-10 rounded-md font-semibold ${kind === k ? 'bg-white shadow-sm' : ''}`}>{n}</button>)}</div>
      {missing.length > 0 && <p className="rounded-lg bg-haldi/25 px-3 py-2 text-[15px]">You have not added the {missing.join(', ')}. {missing.length > 1 ? 'They' : 'It'} will be left out of the {kind}.</p>}
      {!file && <p className="text-soft">{kind === 'card' ? 'A sharp PNG picture, ready for WhatsApp, Instagram or print at home.' : `An MP4 video, ${Math.round(secs)} seconds long${p.music.track === 'none' ? '' : ', with music'}. It is made on this device, so keep this page open.`}{kind === 'video' && secs > 60 && ' WhatsApp Status usually cuts videos at about a minute, so send this one in a chat.'}</p>}
      {file && (kind === 'card' ? <img src={file.url} alt="Finished card" className="mx-auto max-h-[46dvh] rounded-lg shadow" /> : <video data-testid="result" src={file.url} controls playsInline className="mx-auto max-h-[46dvh] rounded-lg shadow" />)}
      {file && <p className="text-center text-sm text-soft">{(file.file.size / 1e6).toFixed(1)} MB</p>}
      {progress !== null && <div role="status"><div className="h-2 overflow-hidden rounded-full bg-table"><div className="h-full bg-rani transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} /></div><p className="mt-2 text-sm text-soft">Making your {kind}: {Math.round(progress * 100)}%</p></div>}
      {error && <p role="alert" className="font-medium text-rani">{error}</p>}
    </div>
    <footer className="flex flex-wrap gap-2 border-t border-line p-4">
      {!file ? <button className="btn-main flex-1" disabled={progress !== null} onClick={() => void make()}>{progress !== null && <Loader2 size={18} className="animate-spin" />}Make the {kind}</button> : <>
        {canShare && <button className="btn-main flex-1" onClick={() => void share()}><MessageCircle size={18} />Share</button>}
        <button className={`${canShare ? 'btn-line' : 'btn-main'} flex-1`} onClick={() => void load().then((m) => m.download(file.file))}><Download size={18} />Download</button>
        <button className="btn-quiet w-full" onClick={() => void load().then(async (m) => { try { await navigator.clipboard.writeText(m.caption(p)); setCopied(true); } catch { setError('Copying is blocked in this browser.'); } })}>{copied ? 'Message copied' : 'Copy the message to go with it'}</button>
      </>}
    </footer>
  </dialog>;
}
