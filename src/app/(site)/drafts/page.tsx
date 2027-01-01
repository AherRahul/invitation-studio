import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DeskPage } from '@/features/drafts/DeskPage';

export const metadata: Metadata = { title: 'Drafts desk', robots: { index: false } };
/** Only while developing: see needDesk in server/drafts.ts. */
export default function Page() { if (process.env.NODE_ENV === 'production') notFound(); return <DeskPage />; }
