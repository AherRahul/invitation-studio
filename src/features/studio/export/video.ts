import { registerAacEncoder } from '@mediabunny/aac-encoder';
import { ALL_FORMATS, AudioBufferSource, BlobSource, BufferTarget, CanvasSink, CanvasSource, Input, Mp4OutputFormat, Output, canEncodeAudio, canEncodeVideo } from 'mediabunny';
import { assetBlob, liveAsset, loadAsset, projectScenes, sceneAssets } from '../editor/assets';
import { loadFonts } from '../engine/fonts';
import { TRANSITION, drawScene, drawVideoFrame, sceneAt, videoLength, type Drawable } from '../engine/render';
import { cardSize, VIDEO_SIZE, type Project, type Scene, type Size } from '../engine/types';
import { makeSoundtrack } from './music';

export const FPS = 30;

export async function prepare(p: Project, scenes = projectScenes(p)) {
  await Promise.all([loadFonts(scenes.flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' ? [e.font] : [])))), ...sceneAssets(scenes).map(loadAsset)]);
}

export async function exportCard(p: Project): Promise<File> {
  await prepare(p, [p.card]);
  const size = cardSize(p), c = document.createElement('canvas');
  c.width = size.w; c.height = size.h;
  drawScene(c.getContext('2d')!, p.card, size, null, { facts: p.facts, asset: liveAsset });
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
  if (!blob) throw new Error('The card could not be saved.');
  return new File([blob], `${fileName(p)}-card.png`, { type: 'image/png' });
}

export const fileName = (p: Project) => (p.facts.names || p.name).normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 50) || 'invitation';

/** Reads clip backgrounds frame by frame, because a playing <video> cannot be stepped exactly. */
async function openClips(scenes: Scene[]) {
  const clips = new Map<string, { sink: CanvasSink; length: number; frame: Drawable | null; input: Input }>();
  for (const id of sceneAssets(scenes)) {
    const blob = await assetBlob(id);
    if (!blob?.type.startsWith('video/')) continue;
    const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS }), track = await input.getPrimaryVideoTrack();
    if (!track) continue;
    clips.set(id, { sink: new CanvasSink(track, { poolSize: 2 }), length: await input.computeDuration(), frame: null, input });
  }
  return clips;
}

export async function exportVideo(p: Project, onProgress: (done: number) => void, signal: AbortSignal, size: Size = VIDEO_SIZE): Promise<File> {
  const total = videoLength(p.video), frames = Math.round(total * FPS), bitrate = 5_000_000;
  if (typeof VideoEncoder === 'undefined' || !(await canEncodeVideo('avc', { width: size.w, height: size.h, bitrate })))
    throw new Error('This browser cannot make MP4 videos. Open the studio in a current version of Chrome, Edge or Safari.');
  // Hardware encoders on Windows write full-range colour, which some phones show with the wrong contrast.
  // The software one writes the standard range just as fast; where it is missing, take what there is.
  const hardwareAcceleration = (await canEncodeVideo('avc', { width: size.w, height: size.h, bitrate, hardwareAcceleration: 'prefer-software' })) ? 'prefer-software' : 'no-preference';
  await prepare(p, p.video);
  const sound = await makeSoundtrack(p.music, total, async () => (p.music.asset ? assetBlob(p.music.asset) : undefined));
  if (sound && !(await canEncodeAudio('aac'))) registerAacEncoder();

  const canvas = document.createElement('canvas');
  canvas.width = size.w; canvas.height = size.h;
  const ctx = canvas.getContext('2d', { alpha: false })!, clips = await openClips(p.video);
  // fastStart puts the index first, so WhatsApp can show the video before it has fully arrived.
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const picture = new CanvasSource(canvas, { codec: 'avc', bitrate, keyFrameInterval: 2, hardwareAcceleration });
  output.addVideoTrack(picture, { frameRate: FPS });
  const audio = sound ? new AudioBufferSource({ codec: 'aac', bitrate: 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);

  try {
    await output.start();
    if (audio && sound) { await audio.add(sound); audio.close(); }
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      const t = i / FPS, { index, local } = sceneAt(p.video, t);
      // During a transition two scenes are visible; the older one keeps running past its end.
      const showing = [{ s: p.video[index], at: local }];
      if (index && local < TRANSITION) showing.push({ s: p.video[index - 1], at: p.video[index - 1].duration + local });
      for (const { s, at } of showing) for (const id of sceneAssets([s])) {
        const clip = clips.get(id);
        if (clip) clip.frame = (await clip.sink.getCanvas(at % Math.max(0.1, clip.length - 0.05)))?.canvas ?? clip.frame;
      }
      drawVideoFrame(ctx, p.video, size, t, { facts: p.facts, asset: (id, at) => (clips.has(id) ? clips.get(id)!.frame : liveAsset(id, at)) });
      await picture.add(t, 1 / FPS);
      if (i % 5 === 0) { onProgress(i / frames); await new Promise((r) => setTimeout(r)); }
    }
    await output.finalize();
  } catch (e) {
    if (output.state !== 'finalized') await output.cancel().catch(() => {});
    throw e;
  } finally { clips.forEach((c) => c.input.dispose()); }
  onProgress(1);
  return new File([(output.target as BufferTarget).buffer!], `${fileName(p)}-invitation.mp4`, { type: 'video/mp4' });
}

/** Plain-text invitation: goes along as the caption, and is the fallback where files cannot be shared. */
export const caption = ({ facts: f }: Project) => [f.title, f.names, '', [f.date, f.time].filter(Boolean).join(', '), f.venue, f.rsvp].filter((x, i, a) => x || (i === 2 && a[1])).join('\n').trim();

export function download(file: File) {
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
