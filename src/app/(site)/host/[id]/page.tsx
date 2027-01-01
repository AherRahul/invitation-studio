import type { Metadata } from 'next';
import { Host } from '@/features/events/Host';
import { guestsOf, shut } from '@/server/events';
import { mailReady, mailsLeft } from '@/server/mail';
import { loadEvent } from './load';

export const metadata: Metadata = { title: 'Guest list', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { me, event: e } = await loadEvent(id, `/host/${id}`);
  return <Host id={e.id} code={e.code} info={e.info} card={e.card} closed={e.closed} shutReason={shut(e)} first={await guestsOf(e.id)} mail={{ ready: mailReady(), left: await mailsLeft(me.id) }} />;
}
