import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Invite } from '@/features/events/Invite';
import { whenText } from '@/features/events/when';
import { currentUser } from '@/server/accounts';
import { eventByCode, guestByToken, guestsOf, shut } from '@/server/events';
import { site } from '@/server/mail';

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ g?: string | string[] }> };
const load = cache(eventByCode);

/** Chat apps show this as the preview, picture included. Search engines are told to stay out. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await load((await params).code), h = await headers();
  if (!e) return { title: 'Invitation', robots: { index: false } };
  const title = `You are invited: ${e.info.title}`, description = [whenText(e.info.start, e.info.end, e.info.tz), e.info.place].filter(Boolean).join(', ');
  let base: URL | undefined;
  try { base = new URL(site() || `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('x-forwarded-host') ?? h.get('host')}`); } catch { /* a strange host header: go without a picture */ }
  return { title: { absolute: title }, description, robots: { index: false, follow: false }, referrer: 'same-origin', metadataBase: base, openGraph: { title, description, type: 'website', images: e.picture && base ? [{ url: `/api/files/${e.picture}`, alt: e.info.title }] : [] }, twitter: { card: 'summary_large_image' } };
}
/** "Maria Lopez" becomes "Maria L.": enough for friends, not for strangers. */
const brief = (name: string) => { const [a, ...rest] = name.trim().split(/\s+/); return rest.length ? `${a} ${rest.at(-1)![0].toUpperCase()}.` : a; };

export default async function Page({ params, searchParams }: Props) {
  const e = await load((await params).code), q = (await searchParams).g, token = Array.isArray(q) ? q[0] : q;
  if (!e) notFound();
  const g = token ? await guestByToken(e.id, token) : null, me = await currentUser();
  const others = e.info.names ? (await guestsOf(e.id)).filter((x) => x.status === 'yes' || x.status === 'maybe').map((x) => ({ name: brief(x.name), maybe: x.status === 'maybe' })) : [];
  return <Invite code={e.code} info={e.info} card={e.card} mine={g && { g: g.token, name: g.name, status: g.status, adults: g.adults, kids: g.kids, message: g.message }} shut={shut(e)} others={others} host={me?.id === e.user_id ? `/host/${e.id}` : null} />;
}
