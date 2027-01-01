import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { one, run, together } from './db';
import { HttpError } from './guard';

export interface User { id: string; email: string; name: string }
const COOKIE = 'studio-session', DAYS = 60;

/** Random, lower case, no look-alike letters: safe in a link someone may read out. */
export function newId(length = 16) {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(randomBytes(length), (b) => abc[b % 32]).join('');
}
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');

const derive = (pass: string, salt: Buffer) => new Promise<Buffer>((yes, no) => scrypt(pass.normalize('NFKC'), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? no(e) : yes(k))));
export async function hashPass(pass: string) { const salt = randomBytes(16); return `${salt.toString('base64')}.${(await derive(pass, salt)).toString('base64')}`; }
export async function checkPass(pass: string, stored: string) {
  const [salt, key] = stored.split('.').map((x) => Buffer.from(x, 'base64'));
  return timingSafeEqual(await derive(pass, salt), key);
}
/** Checked when the email is unknown, so a wrong email takes as long to refuse as a wrong password. */
let decoy: Promise<string> | null = null;
export async function signIn(email: string, pass: string): Promise<User> {
  const u = await one<User & { pass: string }>('SELECT id, email, name, pass FROM users WHERE email = ?', [email]);
  if (!(await checkPass(pass, u?.pass ?? (await (decoy ??= hashPass('nobody'))))) || !u) throw new HttpError(401, 'That email and password do not match.');
  return { id: u.id, email: u.email, name: u.name };
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString('base64url'), now = Date.now(), expires = now + DAYS * 864e5;
  await together([{ sql: 'DELETE FROM sessions WHERE expires_at < ?', args: [now] }, { sql: 'INSERT INTO sessions (hash, user_id, expires_at) VALUES (?, ?, ?)', args: [sha(token), userId, expires] }]);
  // "secure" would stop the cookie on plain http, which is how this runs on a home computer.
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', secure: (process.env.SITE_URL ?? '').startsWith('https:'), expires });
}
export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await run('DELETE FROM sessions WHERE hash = ?', [sha(token)]);
  jar.delete(COOKIE);
}
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? one<User>('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires_at > ?', [sha(token), Date.now()]) : null;
}
export async function needUser(): Promise<User> {
  const u = await currentUser();
  if (!u) throw new HttpError(401, 'Please log in first.');
  return u;
}
