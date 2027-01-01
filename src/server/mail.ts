import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { one, run } from './db';
import { HttpError } from './guard';

/**
 * Email is optional. It needs a mail server (SMTP_URL) and this site's own address (SITE_URL):
 * links in emails are never built from what a visitor's request claims the address is.
 */
export const site = () => (process.env.SITE_URL ?? '').replace(/\/+$/, '');
export const mailReady = () => !!process.env.SMTP_URL && /^https?:\/\//.test(site());
export const PER_DAY = 30;

let post: Transporter | null = null;
export interface Letter { to: string; subject: string; text: string; html: string; replyTo?: string }
export async function send(l: Letter) {
  if (!mailReady()) throw new HttpError(503, 'Email is not set up on this server.');
  post ??= nodemailer.createTransport(process.env.SMTP_URL);
  await post.sendMail({ from: process.env.MAIL_FROM || 'Invitation Studio <invitations@localhost>', ...l, subject: l.subject.replace(/[\r\n]+/g, ' ') });
}
/** How many invitations this person can still email today. */
export async function mailsLeft(userId: string) {
  const n = await one<{ n: number }>('SELECT COUNT(*) AS n FROM mails WHERE user_id = ? AND at > ?', [userId, Date.now() - 864e5]);
  return Math.max(0, PER_DAY - Number(n?.n ?? 0));
}
export const countMail = async (userId: string) => { await run('DELETE FROM mails WHERE at < ?', [Date.now() - 2 * 864e5]); await run('INSERT INTO mails (user_id, at) VALUES (?, ?)', [userId, Date.now()]); };

export const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** One plain layout for every email: a heading, some lines, an optional picture and one button. */
export function letter({ heading, lines, button, picture, foot }: { heading: string; lines: string[]; button: { name: string; to: string }; picture?: string; foot?: string }) {
  const p = lines.filter(Boolean), f = "font-family:Figtree,'Segoe UI',Arial,sans-serif;color:#21132f";
  return {
    text: [heading, '', ...p, '', `${button.name}: ${button.to}`, ...(foot ? ['', foot] : [])].join('\n'),
    html: `<!doctype html><html><body style="margin:0;background:#ebe7f0;padding:28px 12px"><div style="max-width:480px;margin:auto;background:#fff;border-radius:14px;padding:28px;text-align:center;${f}">${picture ? `<a href="${safe(button.to)}"><img src="${safe(picture)}" alt="${safe(heading)}" width="340" style="max-width:100%;height:auto;border-radius:6px"></a>` : ''}<h1 style="font-size:24px;margin:20px 0 8px">${safe(heading)}</h1>${p.map((x) => `<p style="font-size:16px;line-height:1.5;margin:6px 0">${safe(x).replace(/\n/g, '<br>')}</p>`).join('')}<p style="margin:24px 0 6px"><a href="${safe(button.to)}" style="display:inline-block;background:#c9185b;color:#fff;text-decoration:none;font-weight:600;font-size:16px;padding:13px 26px;border-radius:8px">${safe(button.name)}</a></p>${foot ? `<p style="font-size:13px;color:#6a5f78;margin-top:20px">${safe(foot)}</p>` : ''}</div></body></html>`,
  };
}
