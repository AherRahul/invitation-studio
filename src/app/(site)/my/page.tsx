import type { Metadata } from 'next';
import { Mine, type MyTab } from '@/features/account/Mine';
import { currentUser } from '@/server/accounts';
import { eventsOf } from '@/server/events';

export const metadata: Metadata = { title: 'My invitations', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await currentUser(), want = (await searchParams).tab, tab = (['events', 'saved', ...(me ? ['account'] : [])].includes(want ?? '') ? want : 'cards') as MyTab;
  const events = me && tab === 'events' ? (await eventsOf(me)).map(({ id, info, card, closed, yes, waiting, heads }) => ({ id, info, card, closed, yes, waiting, heads })) : [];
  return <Mine me={me} events={events} tab={tab} />;
}
