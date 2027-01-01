import { needUser } from '@/server/accounts';
import { one, run } from '@/server/db';
import { handle, HttpError, limit, ok, sameSite } from '@/server/guard';
import { fileId } from '@/server/rules';

type Props = { params: Promise<{ id: string }> };
const MAX = 12e6, QUOTA = 300e6;

/** The kind of picture, read from its first bytes. What the sender calls it does not count. */
function kind(b: Uint8Array): string | null {
  const s = Buffer.from(b.subarray(0, 12)).toString('latin1');
  return s.startsWith('\xff\xd8\xff') ? 'image/jpeg' : s.startsWith('\x89PNG\r\n\x1a\n') ? 'image/png' : s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP' ? 'image/webp' : /^GIF8[79]a/.test(s) ? 'image/gif' : null;
}

/** Pictures have long random names. Knowing one is what lets a guest's browser load it. */
export const GET = (_: Request, { params }: Props) => handle(async () => {
  const r = await one<{ type: string; bytes: ArrayBuffer }>('SELECT type, bytes FROM files WHERE id = ?', [(await params).id]);
  if (!r) throw new HttpError(404, 'This picture is gone.');
  return new Response(new Uint8Array(r.bytes), { headers: { 'Content-Type': r.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" } });
});
export const PUT = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const u = await needUser(), id = fileId.safeParse((await params).id);
  if (!id.success) throw new HttpError(400, 'That picture has a wrong name.');
  limit(`files:${u.id}`, 200);
  if (Number(req.headers.get('content-length')) > MAX) throw new HttpError(413, 'This picture is over 12 MB.');
  const bytes = new Uint8Array(await req.arrayBuffer()), type = kind(bytes);
  if (bytes.length > MAX) throw new HttpError(413, 'This picture is over 12 MB.');
  if (!type) throw new HttpError(415, 'Only PNG, JPG, WebP and GIF pictures can be saved.');
  const used = await one<{ n: number }>('SELECT SUM(length(bytes)) AS n FROM files WHERE user_id = ?', [u.id]);
  if (Number(used?.n ?? 0) + bytes.length > QUOTA) throw new HttpError(413, 'Your picture space is full. Delete some old cards first.');
  // A file never changes once stored, so sending it again is harmless.
  await run('INSERT INTO files (id, user_id, type, bytes, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING', [id.data, u.id, type, bytes, Date.now()]);
  const owner = await one<{ user_id: string }>('SELECT user_id FROM files WHERE id = ?', [id.data]);
  if (owner?.user_id !== u.id) throw new HttpError(409, 'That picture name is taken.');
  return ok();
});
