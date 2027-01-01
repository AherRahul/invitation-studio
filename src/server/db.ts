import 'server-only';
import { createClient, type Client, type InArgs, type InStatement } from '@libsql/client';
import { mkdirSync } from 'node:fs';

/**
 * One SQLite database. A file in ./data by default; DATABASE_URL can point at a hosted libSQL
 * database instead and nothing else changes. Tables are made on first use.
 */
const TABLES = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, pass TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  // Only a hash is kept, so a copy of this table cannot be used to sign in.
  `CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS resets (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS designs (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, doc TEXT NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS designs_by_user ON designs (user_id, updated_at)`,
  `CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, type TEXT NOT NULL, bytes BLOB NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS files_by_user ON files (user_id)`,
  `CREATE TABLE IF NOT EXISTS saved (user_id TEXT NOT NULL, slug TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user_id, slug))`,
  `CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, user_id TEXT NOT NULL, design_id TEXT, card TEXT NOT NULL, picture TEXT, info TEXT NOT NULL, closed INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS events_by_user ON events (user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS guests (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, token TEXT NOT NULL UNIQUE, name TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'waiting', adults INTEGER NOT NULL DEFAULT 0, kids INTEGER NOT NULL DEFAULT 0, message TEXT NOT NULL DEFAULT '', source TEXT NOT NULL, sent_at INTEGER, reminded_at INTEGER, opened_at INTEGER, replied_at INTEGER, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS guests_by_event ON guests (event_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS mails (user_id TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS mails_by_user ON mails (user_id, at)`,
];

// Kept on globalThis because the development server reloads this file on every change.
const kept = globalThis as { invitationDb?: Promise<Client> };
async function open() {
  const url = process.env.DATABASE_URL || 'file:data/invitations.db';
  if (url === 'file:data/invitations.db') mkdirSync('data', { recursive: true });
  const c = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  // Readers and one writer can then work at the same time.
  if (url.startsWith('file:')) { await c.execute('PRAGMA journal_mode = WAL'); await c.execute('PRAGMA busy_timeout = 5000'); }
  await c.batch(TABLES, 'write');
  return c;
}
export const db = () => (kept.invitationDb ??= open().catch((e) => { kept.invitationDb = undefined; throw e; }));

export async function all<T>(sql: string, args: InArgs = []): Promise<T[]> {
  const r = await (await db()).execute({ sql, args });
  return r.rows.map((row) => Object.fromEntries(r.columns.map((c, i) => [c, row[i]])) as T);
}
export const one = async <T>(sql: string, args: InArgs = []): Promise<T | null> => (await all<T>(sql, args))[0] ?? null;
/** How many rows changed. */
export const run = async (sql: string, args: InArgs = []) => (await (await db()).execute({ sql, args })).rowsAffected;
/** All of it happens, or none of it. */
export const together = async (list: InStatement[]) => { await (await db()).batch(list, 'write'); };
