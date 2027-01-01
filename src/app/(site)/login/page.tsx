import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Login } from '@/features/account/Login';
import { currentUser } from '@/server/accounts';
import { safeNext } from '@/features/site/next';

export const metadata: Metadata = { title: 'Log in', robots: { index: false }, referrer: 'no-referrer' };
const text = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, next = safeNext(text(q.next)), reset = text(q.reset);
  if (!reset && (await currentUser())) redirect(next);
  return <Login next={next} reset={reset} start={q.new ? 'up' : 'in'} />;
}
