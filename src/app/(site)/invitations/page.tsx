import type { Metadata } from 'next';
import { Browse, type Query } from '@/features/site/Browse';

export const metadata: Metadata = { title: 'All invitation designs', description: 'Browse invitation cards by occasion, color, shape and style. Change every word and drawing, then print or send.' };
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) { return <Browse shelf={null} query={await searchParams} />; }
