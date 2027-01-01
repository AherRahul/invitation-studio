import type { Metadata } from 'next';
import { Editor } from '@/features/studio/editor/Editor';

export const metadata: Metadata = { title: 'Your card', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Editor id={(await params).id} />; }
