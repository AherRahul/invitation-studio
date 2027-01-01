import type { Metadata } from 'next';
import { Finish } from '@/features/finish/Finish';

export const metadata: Metadata = { title: 'Send, print or download', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Finish id={(await params).id} />; }
