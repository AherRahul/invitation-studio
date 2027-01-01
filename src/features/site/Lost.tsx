import Link from 'next/link';

/** Shown for any address that leads nowhere. */
export const Lost = () => <main className="mx-auto max-w-2xl px-5 py-24 text-center"><h1 className="text-5xl font-bold">Lost in the mail</h1><p className="mt-4 text-lg text-soft">There is nothing at this address. The link may be old, or a letter may be missing from it.</p><Link href="/invitations" className="btn-main mt-8">Browse all designs</Link></main>;
