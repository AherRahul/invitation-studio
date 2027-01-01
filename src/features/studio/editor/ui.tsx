'use client';
import type { ReactNode } from 'react';
import { useStudio } from './store';

/** Small controls shared by the panels. Each ends its undo step when released. */
export const Group = ({ title, children }: { title: string; children: ReactNode }) => <section className="border-b border-line px-4 py-4 last:border-0"><h3 className="mb-3 text-[15px] font-semibold">{title}</h3><div className="space-y-3">{children}</div></section>;

export const Slider = ({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; show?: string }) => (
  <label className="block text-sm"><span className="flex justify-between"><span>{label}</span><span className="text-soft tabular-nums">{show ?? Math.round(value * 100) / 100}</span></span>
    <input type="range" className="h-7 w-full accent-rani" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} onPointerUp={() => useStudio.getState().settle()} /></label>
);
export const Choice = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) => (
  <label className="block text-sm">{label}<select className="field mt-1" value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
);
export const Toggle = ({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} aria-label={label} title={label} onClick={onClick} className={`icon-btn border ${on ? 'border-ink bg-ink text-white hover:bg-ink' : 'border-line'}`}>{children}</button>
);
export function Colour({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  const palette = useStudio((s) => s.project?.palette) ?? [];
  return <div className="text-sm"><span>{label}</span><div className="mt-1 flex flex-wrap items-center gap-1.5">
    <input type="color" aria-label={`${label}: any color`} value={value.slice(0, 7)} onChange={(e) => onChange(e.target.value)} onBlur={() => useStudio.getState().settle()} className="h-9 w-12 cursor-pointer rounded-md border border-line bg-white p-0.5" />
    {palette.map((c) => <button key={c} type="button" aria-label={`${label} ${c}`} onClick={() => onChange(c)} className={`size-8 rounded-full border border-black/15 ${c === value ? 'ring-2 ring-ink ring-offset-2' : ''}`} style={{ background: c }} />)}
  </div></div>;
}
export const Note = ({ children }: { children: ReactNode }) => <p className="text-sm text-soft">{children}</p>;
export const Problem = ({ children }: { children: ReactNode }) => (children ? <p role="alert" className="text-sm font-medium text-rani">{children}</p> : null);
