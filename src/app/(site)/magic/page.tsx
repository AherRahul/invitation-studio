import type { Metadata } from 'next';
import { Magic } from '@/features/studio/Magic';

export const metadata: Metadata = { title: 'Describe it, get a card', description: 'Write one sentence about your event and get three invitation cards with the details already in place.' };
export default async function Page({ searchParams }: { searchParams: Promise<{ brief?: string | string[] }> }) {
  const b = (await searchParams).brief;
  return <Magic first={(Array.isArray(b) ? b[0] : b)?.slice(0, 1000) ?? ''} />;
}
