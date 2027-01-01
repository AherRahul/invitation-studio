import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { shelfOf } from '@/features/catalog/occasions';
import { Browse, type Query } from '@/features/site/Browse';

type Props = { params: Promise<{ shelf: string }>; searchParams: Promise<Query> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = shelfOf((await params).shelf);
  return s ? { title: s.label, description: `${s.label} you can change completely. ${s.intro}` } : {};
}
export default async function Page({ params, searchParams }: Props) {
  const shelf = shelfOf((await params).shelf);
  if (!shelf) notFound();
  return <Browse shelf={shelf} query={await searchParams} />;
}
