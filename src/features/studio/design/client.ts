import type { El, Facts, Lang, Project, Scene, Size } from '../engine/types';
import { normaliseDesign } from './normalise';
import type { AiDesign, AiRevision } from './schema';

/** Browser side of the AI routes. */
export interface Status { design: boolean; art: boolean; needsCode: boolean }
export const getStatus = (): Promise<Status> => fetch('/api/status').then((r) => r.json()).catch(() => ({ design: false, art: false, needsCode: false }));

const CODE = 'studio-code';
export const getCode = () => { try { return localStorage.getItem(CODE) ?? ''; } catch { return ''; } };
export const setCode = (c: string) => { try { localStorage.setItem(CODE, c); } catch { /* private mode: keep going without remembering */ } };

async function post(path: string, body: object, signal?: AbortSignal): Promise<Response> {
  const res = await fetch(path, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-studio-code': encodeURIComponent(getCode()) }, body: JSON.stringify(body) })
    .catch((e) => { throw signal?.aborted ? e : new Error('No connection to the studio. Check your internet and try again.'); });
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'Something went wrong. Please try again.');
  return res;
}

export async function askDesign(brief: string, lang: Lang, given: Partial<Facts>, variant: number, round: number, signal: AbortSignal): Promise<Project> {
  const typed = Object.fromEntries(Object.entries(given).filter(([, v]) => v?.trim()));
  return normaliseDesign((await (await post('/api/design', { brief, lang, given: typed, variant, round }, signal)).json()) as AiDesign, brief, lang, given);
}

/** The document in the same words the model writes in, without ids or editor state. */
export const toAi = (s: Scene) => ({
  name: s.name, duration: s.duration, transition: s.transition, effect: s.effect, effectColor: s.effectColor,
  background: { kind: s.background.kind, colors: s.background.colors, angle: s.background.angle, pattern: s.background.pattern, patternColor: s.background.patternColor, patternOpacity: s.background.patternOpacity },
  elements: s.elements.filter((e) => !e.hidden).map((e: El) => {
    const r = Math.round, common = { x: r(e.x), y: r(e.y), w: r(e.w), h: r(e.h), rotation: r(e.rotation), opacity: e.opacity, enter: e.anim.enter, delay: e.anim.delay, loop: e.anim.loop };
    if (e.type === 'text') return { type: 'text', bind: e.bind ?? 'none', text: e.bind ? '' : e.text, ...common, font: e.font, size: r(e.size), bold: e.bold, italic: e.italic, color: e.color, align: e.align, lineHeight: e.lineHeight, letterSpacing: e.letterSpacing, uppercase: e.uppercase, finish: e.finish ?? 'plain' };
    if (e.type === 'ornament') return { type: 'ornament', kind: e.kind, ...common, colors: e.colors, flipX: e.flipX, flipY: e.flipY };
    if (e.type === 'image') return { type: 'image', asset: e.asset, mask: e.mask, ...common };
    return { type: 'shape', shape: e.shape, ...common, fill: e.fill ?? 'none', stroke: e.stroke ?? 'none', strokeWidth: e.strokeWidth, radius: e.radius };
  }),
});

export const askRevision = async (instruction: string, p: Project, scenes: Scene[], isCard: boolean, signal: AbortSignal): Promise<AiRevision> =>
  (await post('/api/revise', { instruction, lang: p.lang, isCard, design: { palette: p.palette, facts: p.facts, scenes: scenes.map(toAi) } }, signal)).json();
export const ASPECTS = ['3:4', '4:3', '4:5', '9:16', '1:1'] as const;
export type Aspect = (typeof ASPECTS)[number];
/** The picture shape on offer that is closest to the card's own. */
export const ratioOf = ({ w, h }: Size): Aspect => {
  const off = (a: Aspect) => { const [x, y] = a.split(':').map(Number); return Math.abs(Math.log(x / y / (w / h))); };
  return [...ASPECTS].sort((a, b) => off(a) - off(b))[0];
};
export const askArt = async (prompt: string, aspect: Aspect, signal: AbortSignal) => (await post('/api/art', { prompt, aspect }, signal)).blob();
export const askClip = async (prompt: string, seconds: number, signal: AbortSignal) => (await post('/api/clip', { prompt, seconds }, signal)).blob();
