import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/server/accounts';
import { hostEvent } from '@/server/events';
import { HttpError } from '@/server/guard';

/** The signed-in host and their event; anyone else goes to log in or gets "not found". */
export async function loadEvent(id: string, path: string) {
  const me = await currentUser();
  if (!me) redirect(`/login?next=${encodeURIComponent(path)}`);
  const event = await hostEvent(me, id).catch((e) => { if (e instanceof HttpError) return null; throw e; });
  if (!event) notFound();
  return { me, event };
}
