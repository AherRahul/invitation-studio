import 'server-only';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DESIGNS } from '@/features/catalog';
import { designFrom, type Recipe } from '@/features/catalog/recipe';
import { faultsOf } from '@/features/drafts/faults';
import type { AiRecipe } from '@/features/drafts/schema';
import type { Desk, Draft } from '@/features/drafts/types';
import { HttpError } from './guard';

/**
 * The drafts desk belongs to whoever runs the project, on their own computer: it spends the API key
 * and writes into the source code. So it exists only while developing, never on the public site.
 */
export function needDesk() { if (process.env.NODE_ENV === 'production') throw new HttpError(404, 'Not found.'); }

// Drafts are private working files. Kept designs move into the catalogue's own source.
const place = (name: 'drafts' | 'drafted') => (process.env.DRAFTS_DIR ? path.join(process.env.DRAFTS_DIR, `${name}.json`) : name === 'drafts' ? 'data/drafts.json' : 'src/features/catalog/drafted.json');
const read = async <T>(file: string, empty: T): Promise<T> => {
  const s = await readFile(file, 'utf8').catch((e: NodeJS.ErrnoException) => { if (e.code === 'ENOENT') return null; throw e; });
  return s === null ? empty : (JSON.parse(s) as T);
};
/** Written beside the old file and then swapped in, so a crash never leaves half a file. */
async function write(file: string, data: unknown, indent?: number) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(`${file}.new`, `${JSON.stringify(data, null, indent)}\n`);
  await rename(`${file}.new`, file);
}
export const readDesk = () => read<Desk>(place('drafts'), { drafts: [], spent: 0 });

// Several drafts finish at once, so changes take turns. Kept on globalThis because development reloads this file.
const turn = globalThis as { deskTurn?: Promise<unknown> };
export function changeDesk<T>(edit: (desk: Desk) => T | Promise<T>): Promise<T> {
  const mine = (turn.deskTurn ?? Promise.resolve()).catch(() => {}).then(async () => { const desk = await readDesk(), out = await edit(desk); await write(place('drafts'), desk); return out; });
  turn.deskTurn = mine;
  return mine;
}
export const draftIn = (desk: Desk, id: string): Draft => { const d = desk.drafts.find((x) => x.id === id); if (!d) throw new HttpError(404, 'That draft is gone.'); return d; };

const PHONE = /555[ -]?01(\d\d)/g;
const phonesIn = (v: unknown) => [...JSON.stringify(v).matchAll(PHONE)].map((m) => Number(m[1]));
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v).replace(/\s*\u2014\s*/g, ' - ')) as T;
/** Turns Claude's answer into a recipe with an address nobody else has. */
export function recipeFrom(ai: AiRecipe, desk: Desk, keep?: string): Recipe {
  const taken = new Set([...DESIGNS.map((d) => d.slug), ...desk.drafts.map((d) => d.recipe.slug)]);
  const base = ai.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'card';
  let slug = keep ?? base;
  for (let n = 2; !keep && taken.has(slug); n++) slug = `${base}-${n}`;
  // Left to itself Claude gives every sample the same phone number, so each card gets one the others do not use.
  const used = new Set(phonesIn(desk.drafts.filter((d) => d.recipe.slug !== slug).map((d) => d.recipe)));
  let line = [...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100, 7);
  for (let n = 0; used.has(line) && n < 100; n++) line = (line + 1) % 100;
  const r = JSON.parse(JSON.stringify(plain(ai)).replace(PHONE, `555 01${String(line).padStart(2, '0')}`)) as AiRecipe;
  return { ...r, slug, name: r.name.slice(0, 40), for: [...new Set(r.for)].slice(0, 5), themes: [...new Set(r.themes.map((t) => t.toLowerCase().trim()).filter(Boolean))].slice(0, 5), ways: r.ways.slice(0, 3), elements: r.elements.slice(0, 40) };
}
export function check(r: Recipe): string[] { try { return faultsOf(designFrom(r)); } catch { return ['It could not be drawn.']; } }

/** Moves a draft between piles. One that leaves the catalogue is taken out of its source as well. */
export const pile = (id: string, status: Exclude<Draft['status'], 'shelved'>) => changeDesk(async (desk) => {
  const d = draftIn(desk, id);
  if (d.status === 'shelved') await write(place('drafted'), (await read<Recipe[]>(place('drafted'), [])).filter((r) => r.slug !== d.recipe.slug), 1);
  d.status = status;
  return d;
});

/** Moves every kept draft into the catalogue. Ones with a fault stay behind, because the catalogue's tests would fail. */
export const shelve = () => changeDesk(async (desk) => {
  const kept = desk.drafts.filter((d) => d.status === 'kept'), good = kept.filter((d) => !check(d.recipe).length);
  if (good.length) {
    const shelf = await read<Recipe[]>(place('drafted'), []), slugs = new Set(good.map((d) => d.recipe.slug));
    await write(place('drafted'), [...shelf.filter((r) => !slugs.has(r.slug)), ...good.map((d) => d.recipe)], 1);
    for (const d of good) d.status = 'shelved';
  }
  return { added: good.length, left: kept.length - good.length, drafts: desk.drafts };
});
