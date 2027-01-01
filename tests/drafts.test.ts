import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DESIGNS, drawCard } from '@/features/catalog';
import { designFrom, type Recipe } from '@/features/catalog/recipe';
import { faultsOf } from '@/features/drafts/faults';
import type { AiRecipe, Idea } from '@/features/drafts/schema';
import type { Draft } from '@/features/drafts/types';

/** The drafts desk, against a local stand-in for Claude and a throwaway folder. */
const at = (x: number, y: number, w: number, h: number) => ({ x, y, w, h, rotation: 0, opacity: 1 });
const words = (bind: 'names' | 'date' | 'time' | 'venue' | 'title', y: number, size: number, h = 90) => ({ type: 'text', bind, text: '', ...at(120, y, 840, h), font: 'dmserif', size, bold: false, italic: false, color: 'ink', align: 'center', lineHeight: 1.1, letterSpacing: 0, uppercase: false, finish: 'plain' }) as const;
const recipe = (more: Partial<AiRecipe> = {}): AiRecipe => ({
  name: 'Kite Weather', about: 'Two kites on one string.', for: ['wedding', 'engagement'], themes: ['Sky', 'outdoors'], shape: 'five7', personal: false, needs: [],
  ways: [{ name: 'Noon', page: '#dff0fb', ink: '#16324f', a: '#e4572e', b: '#2a6fb0', d: '#f2b632', soft: '#ffffff' }, { name: 'Dusk', page: '#2a1f4a', ink: '#fdeedd', a: '#ff9a6b', b: '#f6c667', d: '#9d7be0', soft: '#3d2e66' }, { name: 'Field', page: '#e4f0d8', ink: '#24401f', a: '#d0436b', b: '#4f8b3b', d: '#f0b429', soft: '#ffffff' }],
  facts: { blessing: '', title: 'are getting married', names: 'Ines & Caleb', hosts: '', date: '2027-06-19', time: '4 PM', venue: 'Bluff Park, Omaha, Nebraska', message: '', rsvp: '' },
  background: { kind: 'solid', colors: ['page'], angle: 0, pattern: 'none', patternColor: 'white', patternOpacity: 0 }, effect: 'none', effectColor: 'white',
  elements: [{ type: 'ornament', kind: 'waves', ...at(0, 1300, 1080, 212), colors: ['a', 'b', 'd'], flipX: false, flipY: false }, words('names', 420, 130, 170), words('title', 610, 50), words('date', 740, 50), words('time', 840, 40), words('venue', 940, 40)],
  ...more,
});
const plan: Idea = { name: 'Kite Weather', occasion: 'wedding', shape: 'five7', idea: 'Two kites', layout: 'Names in the middle', art: 'waves', people: 'Ines & Caleb', place: 'Bluff Park, Omaha' };
const design = (more?: Partial<AiRecipe>) => designFrom({ slug: 'x', ...recipe(more) } as Recipe);

describe('a design written as data', () => {
  it('paints the same layout in every colorway and works out the weekday', () => {
    const d = design();
    expect(d.facts.date).toBe('Saturday, June 19, 2027');
    expect(drawCard(d, 0).background.colors[0]).toBe('#dff0fb'); expect(drawCard(d, 1).background.colors[0]).toBe('#2a1f4a');
    const art = (i: number) => drawCard(d, i).elements.find((e) => e.type === 'ornament');
    expect(art(0)).toMatchObject({ kind: 'waves', colors: ['#e4572e', '#2a6fb0', '#f2b632'] }); expect(art(1)).toMatchObject({ colors: ['#ff9a6b', '#f6c667', '#9d7be0'] });
    expect(faultsOf(d)).toEqual([]);
  });
  it('keeps line spacing and leaves a space for a photo', () => {
    const d = design({ elements: [...recipe().elements, { type: 'photo', mask: 'arch', ...at(300, 60, 480, 340) }] });
    expect(d.photo).toBe(true);
    expect(drawCard(d).elements.find((e) => e.type === 'image')).toMatchObject({ mask: 'arch', asset: '' });
    expect(drawCard(d).elements.find((e) => e.type === 'text')).toMatchObject({ lineHeight: 1.1 });
  });
  it('names what is wrong with a bad one', () => {
    const r = recipe();
    expect(faultsOf(design({ ways: r.ways.slice(0, 2) }))[0]).toMatch(/three colorways/);
    expect(faultsOf(design({ ways: [r.ways[0], r.ways[0], r.ways[2]] })).join()).toMatch(/look the same/);
    expect(faultsOf(design({ ways: [{ ...r.ways[0], a: 'red' }, r.ways[1], r.ways[2]] })).join()).toMatch(/#rrggbb/);
    expect(faultsOf(design({ facts: { ...r.facts, date: 'June', venue: '' } })).join()).toMatch(/real day.*no venue/);
    expect(faultsOf(design({ elements: r.elements.filter((e) => e.type !== 'text' || e.bind !== 'names') })).join()).toMatch(/names are not shown/);
  });
});

let server: Server, dir: string, seen: { system: { text: string }[]; messages: { content: string | { type: string; text?: string }[] }[] }[], answers: unknown[];
const event = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify({ type: name, ...data })}\n\n`;
beforeEach(async () => {
  seen = []; answers = []; dir = mkdtempSync(path.join(tmpdir(), 'drafts-'));
  server = createServer((req, res) => {
    let raw = '';
    req.on('data', (d) => (raw += d)).on('end', () => {
      seen.push(JSON.parse(raw)); res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.end(event('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 0 } } })
        + event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }) + event('content_block_delta', { index: 0, delta: { type: 'text_delta', text: JSON.stringify(answers.shift()) } }) + event('content_block_stop', { index: 0 })
        + event('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1000 } }) + event('message_stop', {}));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  vi.stubEnv('ANTHROPIC_API_KEY', 'test'); vi.stubEnv('ANTHROPIC_BASE_URL', `http://127.0.0.1:${(server.address() as { port: number }).port}`); vi.stubEnv('DRAFTS_DIR', dir);
  vi.spyOn(console, 'info').mockImplementation(() => {});
});
afterEach(() => { server.close(); rmSync(dir, { recursive: true, force: true }); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.resetModules(); });

const call = (body: unknown = {}) => new Request('http://studio/api', { method: 'POST', body: JSON.stringify(body) });
const draw = async () => (await (await import('@/app/api/drafts/route')).POST(call({ idea: plan }))).json() as Promise<Draft>;
const one = async (id: string) => { const r = await import('@/app/api/drafts/[id]/route'), at = { params: Promise.resolve({ id }) }; return { look: async (note = '') => (await r.POST(call({ picture: 'A'.repeat(200), note }), at)).json() as Promise<Draft>, move: async (status: string) => (await r.PATCH(call({ status }), at)).json() as Promise<Draft> }; };
const shelve = async () => (await (await import('@/app/api/drafts/shelf/route')).POST(call())).json();
const shelf = () => JSON.parse(readFileSync(path.join(dir, 'drafted.json'), 'utf8')) as Recipe[];

describe('the drafts desk', () => {
  it('plans a batch around what is already there', async () => {
    answers = [{ ideas: [plan, plan] }];
    const res = await (await import('@/app/api/drafts/ideas/route')).POST(call({ shelf: 'weddings', count: 1, note: 'kites' }));
    expect((await res.json()).ideas).toHaveLength(1);
    const text = seen[0].messages[0].content as string;
    expect(text).toContain(DESIGNS[0].name); expect(text).toContain('kites'); expect(text).toContain('save-the-date'); expect(text).toContain(DESIGNS[0].facts.names);
  });
  it('saves each draft with its cost, and gives two of the same name different addresses', async () => {
    const rsvp = { ...recipe().facts, rsvp: 'RSVP: 555 0142' };
    answers = [recipe({ about: 'Two kites \u2014 one string.', facts: rsvp }), recipe({ facts: rsvp })];
    const [a, b] = await Promise.all([draw(), draw()]);
    expect([a.recipe.slug, b.recipe.slug].sort()).toEqual(['kite-weather', 'kite-weather-2']);
    expect(JSON.stringify([a, b])).not.toContain('\u2014'); expect(a.recipe.facts.rsvp).not.toBe(b.recipe.facts.rsvp); expect(a.recipe.facts.rsvp).toMatch(/^RSVP: 555 01\d\d$/);
    expect(seen[0].messages[0].content).toContain('Bluff Park'); expect(a).toMatchObject({ status: 'new', looked: false, faults: [] }); expect(a.recipe.themes).toContain('sky');
    const desk = await (await (await import('@/app/api/drafts/route')).GET()).json();
    expect(desk.drafts).toHaveLength(2); expect(desk.spent).toBeCloseTo(0.048);
  });
  it('shows Claude the picture and takes the repair, but not one that breaks a rule', async () => {
    answers = [recipe(), { verdict: 'fixed', notes: ['Moved the names down.'], changed: recipe({ about: 'Better.' }) }, { verdict: 'fixed', notes: ['Oops.'], changed: recipe({ ways: [] }) }, { verdict: 'drop', notes: ['It does not work.'], changed: null }];
    const { id } = await draw(), { look } = await one(id);
    const better = await look();
    expect((seen[1].messages[0].content as { type: string }[])[0].type).toBe('image');
    expect(better).toMatchObject({ looked: true, version: 2, notes: ['Moved the names down.'], recipe: { about: 'Better.', slug: 'kite-weather' } });
    expect(await look()).toMatchObject({ version: 2, recipe: { about: 'Better.' } });
    expect(await look()).toMatchObject({ status: 'dropped' });
  });
  it('puts only kept, faultless cards in the catalogue, and can take them out again', async () => {
    answers = [recipe(), recipe({ name: 'Broken', facts: { ...recipe().facts, venue: '' } }), recipe({ name: 'Unwanted' })];
    const a = await draw(), b = await draw(); await draw();
    expect(b.faults.join()).toMatch(/no venue/);
    await (await one(a.id)).move('kept'); await (await one(b.id)).move('kept');
    expect(await shelve()).toMatchObject({ added: 1, left: 1 });
    expect(shelf().map((r) => r.slug)).toEqual(['kite-weather']);
    expect(await shelve()).toMatchObject({ added: 0, left: 1 }); expect(shelf()).toHaveLength(1);
    expect(await (await one(a.id)).move('kept')).toMatchObject({ status: 'kept' }); expect(shelf()).toEqual([]);
  });
  it('does not exist on the public site', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect((await (await import('@/app/api/drafts/route')).GET()).status).toBe(404);
    expect((await (await import('@/app/api/drafts/route')).POST(call({ idea: plan }))).status).toBe(404);
    expect((await (await import('@/app/api/drafts/shelf/route')).POST(call())).status).toBe(404);
    expect(seen).toEqual([]);
  });
});
