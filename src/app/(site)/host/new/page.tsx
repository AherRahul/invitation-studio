import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Setup } from '@/features/events/Setup';
import { currentUser } from '@/server/accounts';

export const metadata: Metadata = { title: 'Set up your invitation page', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ card?: string | string[] }> }) {
  const me = await currentUser(), c = (await searchParams).card, card = /^[a-z0-9]{6,64}$/.exec(String(Array.isArray(c) ? c[0] : c ?? ''))?.[0] ?? null;
  if (!me) redirect(`/login?new=1&next=${encodeURIComponent(`/host/new${card ? `?card=${card}` : ''}`)}`);
  return <Setup card={card} hostName={me.name} />;
}
