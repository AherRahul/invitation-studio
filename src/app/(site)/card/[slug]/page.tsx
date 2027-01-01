import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { designOf } from '@/features/catalog';
import { CardPage } from '@/features/site/CardPage';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ way?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = designOf((await params).slug);
  return d ? { title: `${d.name} invitation`, description: d.about } : {};
}
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params, d = designOf(slug);
  if (!d) notFound();
  const way = Math.floor(Number((await searchParams).way ?? 1)) - 1;
  return <CardPage key={slug} slug={slug} start={d.ways[way] ? way : 0} />;
}
