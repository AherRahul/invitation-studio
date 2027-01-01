import type { Metadata } from 'next';
import { Upload } from '@/features/site/Upload';

export const metadata: Metadata = { title: 'Upload your own card', description: 'Use a card or photo you already have: add text, print it, or send it as a link that collects replies.' };
export default function Page() { return <Upload />; }
