import { liveAsset } from '../studio/editor/assets';
import { drawScene } from '../studio/engine/render';
import { cardSize, type Project } from '../studio/engine/types';
import { exportVideo, fileName, prepare } from '../studio/export/video';
import { cuts, inches, plan, type Paper, type Plan } from './paper';

/** Makes every file a card can leave as. All of them draw the document afresh at the size they need. */
const DPI = 360;

/** The card on a canvas `width` pixels across. */
export async function drawCard(p: Project, width: number, t: number | null = null, into?: HTMLCanvasElement) {
  const size = cardSize(p), k = width / size.w, c = into ?? document.createElement('canvas');
  if (!into) await prepare(p, [p.card]);
  c.width = Math.round(width); c.height = Math.round(size.h * k);
  const ctx = c.getContext('2d')!;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawScene(ctx, p.card, size, t, { facts: p.facts, asset: liveAsset });
  return c;
}
const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('The picture could not be made. Close some tabs and try again.'))), type, q));
const named = (p: Project, blob: Blob, end: string) => new File([blob], `${fileName(p)}${end}`, { type: blob.type });
const printWidth = (p: Project) => Math.round(inches(p).w * DPI);

export const makePng = async (p: Project) => named(p, await toBlob(await drawCard(p, Math.max(printWidth(p), 1500)), 'image/png'), '.png');
export const makeJpg = async (p: Project, width = 1080) => named(p, await toBlob(await drawCard(p, width), 'image/jpeg', 0.9), '.jpg');

export async function makePdf(p: Project, paper: Paper, two: boolean): Promise<File> {
  const at = plan(inches(p), paper, two);
  if (!at) throw new Error('This card is too big for two on one sheet. Choose one per page.');
  const { PDFDocument, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create(), photo = await pdf.embedJpg(await (await toBlob(await drawCard(p, printWidth(p)), 'image/jpeg', 0.95)).arrayBuffer());
  const page = pdf.addPage([at.page.w * 72, at.page.h * 72]), flip = (y: number) => (at.page.h - y) * 72; // PDF counts up from the bottom
  for (const { x, y } of at.at) page.drawImage(photo, { x: x * 72, y: flip(y + at.card.h), width: at.card.w * 72, height: at.card.h * 72 });
  if (paper !== 'card') for (const [x1, y1, x2, y2] of cuts(at)) page.drawLine({ start: { x: x1 * 72, y: flip(y1) }, end: { x: x2 * 72, y: flip(y2) }, thickness: 0.5, color: rgb(0.45, 0.45, 0.45) });
  pdf.setTitle(p.name); pdf.setCreator('Invitation Studio');
  return named(p, new Blob([(await pdf.save()) as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }), '.pdf');
}

/** Prints through a hidden page with real-world sizes, which every browser handles, unlike printing a PDF. */
export async function printCard(p: Project, paper: Exclude<Paper, 'card'>, two: boolean) {
  const at = plan(inches(p), paper, two) as Plan, url = URL.createObjectURL(await toBlob(await drawCard(p, printWidth(p)), 'image/jpeg', 0.95));
  const frame = document.createElement('iframe');
  frame.title = 'Print'; frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.append(frame);
  const doc = frame.contentDocument!, css = doc.createElement('style'), box = (tag: string, style: string) => { const e = doc.createElement(tag); e.style.cssText = `position:absolute;${style}`; doc.body.append(e); return e; };
  css.textContent = `@page{size:${at.page.w}in ${at.page.h}in;margin:0}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}`;
  doc.head.append(css);
  const pictures = at.at.map(({ x, y }) => { const i = box('img', `left:${x}in;top:${y}in;width:${at.card.w}in;height:${at.card.h}in`) as HTMLImageElement; i.src = url; return i.decode(); });
  for (const [x1, y1, x2, y2] of cuts(at)) box('div', `left:${x1}in;top:${y1}in;${x1 === x2 ? `height:${y2 - y1}in;border-left` : `width:${x2 - x1}in;border-top`}:0.5pt solid #777`);
  await Promise.all(pictures);
  frame.contentWindow!.focus(); frame.contentWindow!.print();
  setTimeout(() => { frame.remove(); URL.revokeObjectURL(url); }, 60_000);
}

/** Does anything on this card move, so that a GIF or a clip is worth having? */
export const moves = (p: Project) => p.card.effect !== 'none' || p.card.elements.some((e) => !e.hidden && (e.anim.loop !== 'none' || e.anim.enter !== 'none'));

export async function makeGif(p: Project, progress: (n: number) => void, signal: AbortSignal): Promise<File> {
  const { GIFEncoder, applyPalette, quantize } = await import('gifenc');
  // Read back every frame, so the canvas is kept in ordinary memory from the start.
  const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true })!;
  await prepare(p, [p.card]);
  const gif = GIFEncoder(), fps = 10, frames = Math.round(p.card.duration * fps);
  for (let i = 0; i < frames; i++) {
    signal.throwIfAborted();
    await drawCard(p, 480, i / fps, c);
    const { data } = ctx.getImageData(0, 0, c.width, c.height), palette = quantize(data, 256);
    // The finished card rests for a moment before the loop starts again.
    gif.writeFrame(applyPalette(data, palette), c.width, c.height, { palette, delay: i === frames - 1 ? 1500 : 1000 / fps, repeat: 0 });
    progress((i + 1) / frames);
    await new Promise((r) => setTimeout(r));
  }
  gif.finish();
  return named(p, new Blob([gif.bytes()], { type: 'image/gif' }), '.gif');
}

/** The card as a silent MP4, for apps that turn GIFs into mush. */
export const makeClip = (p: Project, progress: (n: number) => void, signal: AbortSignal) => exportVideo({ ...p, video: [p.card], music: { ...p.music, track: 'none' } }, progress, signal, cardSize(p));
