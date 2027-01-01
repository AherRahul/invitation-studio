import { randomBytes } from 'node:crypto';
import { endSession, hashPass, newId, sha, signIn, startSession } from '@/server/accounts';
import { one, run, together } from '@/server/db';
import { body, handle, HttpError, ip, limit, ok, sameSite } from '@/server/guard';
import { letter, mailReady, send, site } from '@/server/mail';
import { forgotInput, resetInput, signInInput, signUp } from '@/server/rules';

type Props = { params: Promise<{ what: string }> };

/** Signing up, in and out, and a forgotten password. */
export const POST = (req: Request, { params }: Props) => handle(async () => {
  sameSite(req);
  const { what } = await params;
  if (what === 'out') { await endSession(); return ok(); }
  limit(`auth:${ip(req)}`, 40);

  if (what === 'up') {
    const { name, email, password } = await body(req, signUp), id = newId();
    try { await run('INSERT INTO users (id, email, name, pass, created_at) VALUES (?, ?, ?, ?, ?)', [id, email, name, await hashPass(password), Date.now()]); }
    catch (e) { if (/UNIQUE/i.test(String(e))) throw new HttpError(409, 'There is already an account with this email. Log in instead.'); throw e; }
    await startSession(id);
    return ok({ me: { id, name, email } });
  }
  if (what === 'in') {
    const { email, password } = await body(req, signInInput);
    limit(`in:${email}`, 10); // per account too, so changing address does not buy more guesses
    const me = await signIn(email, password);
    await startSession(me.id);
    return ok({ me });
  }
  if (what === 'forgot') {
    const { email } = await body(req, forgotInput);
    if (!mailReady()) throw new HttpError(503, 'This site cannot send email yet, so passwords cannot be reset by email. Ask the person who runs it.');
    limit(`forgot:${email}`, 3);
    const u = await one<{ id: string; name: string }>('SELECT id, name FROM users WHERE email = ?', [email]);
    if (u) {
      const token = randomBytes(32).toString('base64url');
      await together([{ sql: 'DELETE FROM resets WHERE user_id = ? OR expires_at < ?', args: [u.id, Date.now()] }, { sql: 'INSERT INTO resets (hash, user_id, expires_at) VALUES (?, ?, ?)', args: [sha(token), u.id, Date.now() + 36e5] }]);
      const l = letter({ heading: 'Choose a new password', lines: [`Hello ${u.name},`, 'use this button within the next hour. If you did not ask for it, nothing has changed and you can ignore this email.'], button: { name: 'New password', to: `${site()}/login?reset=${token}` } });
      // Not waited for: the answer must take as long for an unknown address.
      void send({ to: email, subject: 'Choose a new password', ...l }).catch((e) => console.error('[mail]', e));
    }
    return ok();
  }
  if (what === 'reset') {
    const { token, password } = await body(req, resetInput), hash = sha(token);
    const r = await one<{ user_id: string }>('SELECT user_id FROM resets WHERE hash = ? AND expires_at > ?', [hash, Date.now()]);
    if (!r) throw new HttpError(400, 'This link has expired or was already used. Ask for a new one.');
    // Every other device is signed out: whoever had the old password should not stay in.
    await together([{ sql: 'UPDATE users SET pass = ? WHERE id = ?', args: [await hashPass(password), r.user_id] }, { sql: 'DELETE FROM resets WHERE user_id = ?', args: [r.user_id] }, { sql: 'DELETE FROM sessions WHERE user_id = ?', args: [r.user_id] }]);
    await startSession(r.user_id);
    return ok();
  }
  throw new HttpError(404, 'There is nothing here.');
});
