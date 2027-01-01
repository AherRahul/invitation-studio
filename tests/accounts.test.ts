import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { cardOf, DESIGNS, startProject } from '@/features/catalog';

/** The real routes on a real database in a temporary folder. Only the browser's cookie jar is stood in for. */
let jar = new Map<string, string>();
vi.mock('next/headers', () => ({ cookies: async () => ({ get: (n: string) => (jar.has(n) ? { value: jar.get(n)! } : undefined), set: (n: string, v: string) => { jar.set(n, v); }, delete: (n: string) => { jar.delete(n); } }) }));

type Route = (req: Request, props: { params: Promise<never> }) => Promise<Response>;
const send = async (route: Route, params: object = {}, body?: unknown, o: { method?: string; url?: string; headers?: Record<string, string> } = {}) => {
  const res = await route(new Request(`http://studio${o.url ?? '/api'}`, { method: o.method ?? (body === undefined ? 'GET' : 'POST'), headers: o.headers, body: body === undefined ? undefined : body instanceof Uint8Array ? (body as Uint8Array<ArrayBuffer>) : JSON.stringify(body) }), { params: Promise.resolve(params) as Promise<never> });
  const text = await res.text();
  return { status: res.status, json: text.startsWith('{') ? JSON.parse(text) : null, text };
};
/** Runs something as another person, then switches back. */
const as = async <T>(who: Map<string, string>, job: () => Promise<T>) => { const mine = jar; jar = who; try { return await job(); } finally { jar = mine; } };

let auth: Route, designs: typeof import('@/app/api/designs/[id]/route'), files: typeof import('@/app/api/files/[id]/route'), events: typeof import('@/app/api/events/route'), event: typeof import('@/app/api/events/[id]/route');
let guests: typeof import('@/app/api/events/[id]/guests/route'), csv: Route, invite: typeof import('@/app/api/i/[code]/route'), me: typeof import('@/app/api/me/route'), database: typeof import('@/server/db');
const host = new Map<string, string>(), stranger = new Map<string, string>(), nobody = new Map<string, string>();
const d = DESIGNS[0], info = { title: 'Garden party', hosts: 'Ava', start: '2099-07-10T19:00', end: null, tz: 'America/New_York', place: 'Garden', address: '', note: '', links: [], maybe: false, party: 3, kids: true, names: false, deadline: null, notify: false };
const card = { scene: cardOf(d), size: { w: 1080, h: 1512 }, facts: d.facts, tint: '#c9185b' };
let id = '', code = '';

beforeAll(async () => {
  vi.stubEnv('DATABASE_URL', `file:${path.join(mkdtempSync(path.join(tmpdir(), 'invitations-')), 'test.db').replace(/\\/g, '/')}`); vi.stubEnv('SMTP_URL', '');
  auth = (await import('@/app/api/auth/[what]/route')).POST as Route; designs = await import('@/app/api/designs/[id]/route'); files = await import('@/app/api/files/[id]/route'); events = await import('@/app/api/events/route'); event = await import('@/app/api/events/[id]/route');
  guests = await import('@/app/api/events/[id]/guests/route'); csv = (await import('@/app/api/events/[id]/guests.csv/route')).GET as Route; invite = await import('@/app/api/i/[code]/route'); me = await import('@/app/api/me/route'); database = await import('@/server/db');
  for (const [who, name] of [[host, 'host'], [stranger, 'stranger']] as const) await as(who, () => send(auth, { what: 'up' }, { name, email: `${name}@example.com`, password: 'correct horse' }));
  const made = await as(host, () => send(events.POST as Route, {}, { design: null, card, picture: null, info }));
  ({ id, code } = made.json);
});
afterAll(async () => { (await database.db()).close(); vi.unstubAllEnvs(); });

describe('accounts', () => {
  it('stores neither passwords nor session keys in readable form', async () => {
    const rows = JSON.stringify([await database.all('SELECT * FROM users'), await database.all('SELECT * FROM sessions')]);
    expect(rows).not.toContain('correct horse'); expect(rows).not.toContain([...host.values()][0]);
  });
  it('refuses a second account, a wrong password and a form sent from another site', async () => {
    expect((await as(nobody, () => send(auth, { what: 'up' }, { name: 'x', email: 'HOST@example.com', password: 'correct horse' }))).status).toBe(409);
    const wrong = await as(nobody, () => send(auth, { what: 'in' }, { email: 'host@example.com', password: 'nope nope' })), unknown = await as(nobody, () => send(auth, { what: 'in' }, { email: 'who@example.com', password: 'nope nope' }));
    expect([wrong.status, wrong.text]).toEqual([401, unknown.text]); // the answer never tells which emails have accounts
    expect((await send(auth, { what: 'in' }, { email: 'host@example.com', password: 'correct horse' }, { headers: { origin: 'https://evil.example' } })).status).toBe(403);
    expect(nobody.size).toBe(0);
  });
  it('keeps one person out of another person\'s cards', async () => {
    const p = startProject(d), put = (doc: object) => send(designs.PUT as Route, { id: p.id }, doc, { method: 'PUT' });
    expect((await as(host, () => put(p))).status).toBe(200);
    expect((await as(stranger, () => send(designs.GET as Route, { id: p.id }))).json).toEqual({ design: null });
    await as(stranger, () => put({ ...p, name: 'Stolen', updatedAt: p.updatedAt + 9 })); await as(stranger, () => send(designs.DELETE as Route, { id: p.id }, undefined, { method: 'DELETE' }));
    await as(host, () => put({ ...p, name: 'Older', updatedAt: p.updatedAt - 1 })); // a tab left open since yesterday
    expect((await as(host, () => send(designs.GET as Route, { id: p.id }))).json.design.name).toBe(d.name);
    expect((await as(nobody, () => send(designs.GET as Route, { id: p.id }))).status).toBe(401);
  });
  it('stores real pictures only', async () => {
    const put = (name: string, bytes: Uint8Array) => as(host, () => send(files.PUT as Route, { id: name }, bytes, { method: 'PUT', headers: { 'content-type': 'image/png' } }));
    expect((await put('abcdefgh1', new TextEncoder().encode('<svg onload=alert(1)>'))).status).toBe(415);
    expect((await put('abcdefgh2', new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]))).status).toBe(200);
    expect((await put('../etc', new Uint8Array(12))).status).toBe(400);
  });
});

describe('guests and replies', () => {
  const list = async () => (await as(host, () => send(guests.GET as Route, { id }))).json.guests as { id: string; token: string; name: string; status: string; adults: number; kids: number; source: string }[];
  const reply = (body: object) => as(nobody, () => send(invite.POST as Route, { code }, { g: null, name: 'Ines', email: '', status: 'yes', adults: 1, kids: 0, message: '', ...body }));

  it('is closed to every other host', async () => {
    for (const [route, method, body] of [[guests.GET, 'GET'], [csv, 'GET'], [event.DELETE, 'DELETE'], [event.PATCH, 'PATCH', { closed: true }], [guests.POST, 'POST', { guests: [{ name: 'x', email: '', phone: '' }] }]] as [Route, string, object?][]) {
      expect((await as(stranger, () => send(route, { id }, body, { method }))).status, method).toBe(404);
      expect((await as(nobody, () => send(route, { id }, body, { method }))).status, method).toBe(401);
    }
  });
  it('adds each person once and records their own answer', async () => {
    const people = [{ name: 'Maria Lopez', email: 'maria@example.com', phone: '' }, { name: 'Joe', email: '', phone: '' }, { name: 'Maria L', email: 'maria@example.com', phone: '' }];
    expect((await as(host, () => send(guests.POST as Route, { id }, { guests: people }))).json).toMatchObject({ added: 2, skipped: 1 });
    const maria = (await list())[0];
    await reply({ g: maria.token, name: 'Maria Lopez', adults: 2, kids: 1 }); await reply({ g: maria.token, name: 'Maria Lopez', adults: 1, kids: 1, message: '=1+1' });
    expect((await list()).filter((g) => g.name === 'Maria Lopez')).toMatchObject([{ status: 'yes', adults: 1, kids: 1 }]);
  });
  it('puts an answer through the shared link on the host\'s line for that name, and new people below', async () => {
    await reply({ name: 'joe', status: 'no', adults: 1 }); await reply({ name: 'Ines' });
    expect((await list()).map((g) => [g.name, g.status, g.adults, g.source])).toEqual([['Maria Lopez', 'yes', 1, 'host'], ['joe', 'no', 0, 'host'], ['Ines', 'yes', 1, 'guest']]);
  });
  it('holds to the limits the host set', async () => {
    expect((await reply({ adults: 3, kids: 1 })).json.error).toContain('up to 3 people');
    expect((await reply({ status: 'maybe' })).status).toBe(400);
    expect((await reply({ adults: 0, kids: 0 })).status).toBe(400);
    await as(host, () => send(event.PATCH as Route, { id }, { closed: true }, { method: 'PATCH' }));
    expect((await reply({})).json.error).toContain('closed');
    await as(host, () => send(event.PATCH as Route, { id }, { closed: false, info: { ...info, deadline: '2020-01-01' } }, { method: 'PATCH' }));
    expect((await reply({})).status).toBe(403);
    expect((await as(host, () => send(event.PATCH as Route, { id }, { info: { ...info, links: [{ name: 'x', url: 'javascript:alert(1)' }] } }, { method: 'PATCH' }))).status).toBe(400);
  });
  it('makes a spreadsheet that cannot run a guest\'s message as a formula', async () => {
    expect((await as(host, () => send(csv, { id }))).text).toContain("'=1+1");
  });
  it('shows a guest nothing but their own answer', async () => {
    const maria = (await list())[0], seen = await as(nobody, () => send(invite.GET as Route, { code }, undefined, { url: `/api/i/${code}?g=${maria.token}` }));
    expect(Object.keys(seen.json.mine).sort()).toEqual(['adults', 'g', 'kids', 'message', 'name', 'status']);
    expect((await as(nobody, () => send(invite.GET as Route, { code }, undefined, { url: `/api/i/${code}?g=guess` }))).json.mine).toBeNull();
  });
  it('removes everything with the account, after asking for the password', async () => {
    expect((await as(host, () => send(me.DELETE as Route, {}, { password: 'wrong' }, { method: 'DELETE' }))).status).toBe(403);
    expect((await as(host, () => send(me.DELETE as Route, {}, { password: 'correct horse' }, { method: 'DELETE' }))).status).toBe(200);
    for (const t of ['designs', 'files', 'events', 'guests', 'saved', 'sessions']) expect((await database.all(`SELECT * FROM ${t}`)).length, t).toBe(t === 'sessions' ? 1 : 0); // the stranger is still signed in
    expect((await reply({})).status).toBe(404);
  });
});
