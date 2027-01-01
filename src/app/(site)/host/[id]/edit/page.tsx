import type { Metadata } from 'next';
import { Setup } from '@/features/events/Setup';
import { loadEvent } from '../load';

export const metadata: Metadata = { title: 'Change the details', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { me, event: e } = await loadEvent(id, `/host/${id}/edit`);
  return <Setup card={null} hostName={me.name} event={{ id: e.id, design: e.design_id, info: e.info, card: e.card }} />;
}
