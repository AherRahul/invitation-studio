'use client';
import { Heart, Menu, Search, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { GROUPS } from '../catalog/occasions';
import { useMe } from './api';
import { SITE } from './site';

export const Mark = ({ size = 30 }: { size?: number }) => <img src="/icon.svg" alt="" width={size} height={size} />;

function SearchBox({ className = '', id }: { className?: string; id: string }) {
  const router = useRouter(), [q, setQ] = useState('');
  return <form role="search" className={`relative ${className}`} onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/invitations?q=${encodeURIComponent(q.trim())}`); }}>
    <label htmlFor={id} className="sr-only">Search designs</label><Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft" />
    <input id={id} type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} placeholder="Dinosaur, foil, pink..." className="field min-h-11 pl-9 md:min-h-10" /></form>;
}

export function Header() {
  const me = useMe(), path = usePathname(), menu = useRef<HTMLDialogElement>(null);
  useEffect(() => { menu.current?.close(); }, [path]);
  return <header data-bar className="sticky top-0 z-40 border-b border-line bg-white">
    <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 lg:px-6">
      <button className="icon-btn lg:hidden" aria-label="Menu" onClick={() => menu.current?.showModal()}><Menu size={22} /></button>
      <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold"><Mark /><span className="max-sm:sr-only">{SITE}</span></Link>
      <SearchBox id="search-top" className="mx-auto hidden w-full max-w-md md:block" />
      <nav aria-label="Your account" className="ml-auto flex shrink-0 items-center gap-1">
        <Link href="/invitations" className="icon-btn md:hidden" aria-label="Search designs"><Search size={20} /></Link>
        <Link href="/my?tab=saved" className="icon-btn" aria-label="Saved designs"><Heart size={20} /></Link>
        <Link href="/my" className="btn-quiet max-sm:px-2">My invitations</Link>
        {me === null && <Link href="/login" className="btn-line hidden sm:inline-flex">Log in</Link>}
        {me && <Link href="/my?tab=account" title={me.email} className="ml-1 flex size-10 items-center justify-center rounded-full bg-rani font-semibold text-white" aria-label={`Account: ${me.name}`}>{me.name[0]?.toUpperCase()}</Link>}
      </nav>
    </div>
    <nav aria-label="Occasions" className="hidden border-t border-line lg:block">
      <ul className="mx-auto flex max-w-7xl px-3">
        {GROUPS.map((g) => <li key={g.id} className="group relative">
          <Link href={`/invitations/${g.id}`} className="flex min-h-11 items-center px-3 text-[15px] font-medium group-hover:text-rani">{g.short}</Link>
          <ul className="invisible absolute top-full left-0 z-50 min-w-60 rounded-b-xl border border-line bg-white py-2 opacity-0 shadow-xl transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            {g.items.map((o) => <li key={o.id}><Link className="block px-4 py-2 text-[15px] hover:bg-table" href={`/invitations/${o.id}`}>{o.label}</Link></li>)}
          </ul></li>)}
        <li className="ml-auto"><Link href="/magic" className="flex min-h-11 items-center gap-1.5 px-3 text-[15px] font-semibold text-rani"><Sparkles size={16} />Describe it instead</Link></li>
      </ul>
    </nav>
    <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-[min(360px,90vw)] flex-col overflow-hidden bg-white p-0 text-ink backdrop:bg-ink/50 open:flex">
      <div className="flex items-center justify-between border-b border-line p-3"><span className="flex items-center gap-2 pl-1 font-display text-lg font-bold"><Mark size={26} />{SITE}</span><button className="icon-btn" aria-label="Close menu" onClick={() => menu.current?.close()}><X size={22} /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4"><SearchBox id="search-menu" />
        <Link href="/magic" className="btn-main mt-3 w-full"><Sparkles size={17} />Describe it instead</Link>
        {GROUPS.map((g) => <details key={g.id} className="border-b border-line"><summary className="flex min-h-12 cursor-pointer items-center font-semibold">{g.short}</summary><ul className="pb-3"><li><Link className="block py-2 pl-3" href={`/invitations/${g.id}`}>All {g.short.toLowerCase()}</Link></li>{g.items.map((o) => <li key={o.id}><Link className="block py-2 pl-3" href={`/invitations/${o.id}`}>{o.label}</Link></li>)}</ul></details>)}
        {me === null && <Link href="/login" className="btn-line mt-5 w-full">Log in</Link>}
      </div>
    </dialog>
  </header>;
}

export function Footer() {
  return <footer className="mt-20 bg-ink text-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-6">
    <div><p className="flex items-center gap-2 font-display text-xl font-bold"><Mark />{SITE}</p><p className="mt-3 max-w-xs text-white/75">Cards you can change completely, print at home or send as a link that counts the replies.</p></div>
    {[GROUPS.slice(0, 3), GROUPS.slice(3)].map((half, i) => <nav key={i} aria-label={i ? 'More occasions' : 'Occasions'}><ul className="space-y-2.5">{half.map((g) => <li key={g.id}><Link className="hover:underline" href={`/invitations/${g.id}`}>{g.label}</Link></li>)}</ul></nav>)}
    <nav aria-label="Make and manage"><ul className="space-y-2.5">{[['/invitations', 'All designs'], ['/magic', 'Describe it instead'], ['/upload', 'Upload your own card'], ['/my', 'My invitations'], ['/my?tab=events', 'Guest lists'], ...(process.env.NODE_ENV === 'production' ? [] : [['/drafts', 'Drafts desk']])].map(([to, name]) => <li key={to}><Link className="hover:underline" href={to}>{name}</Link></li>)}</ul></nav>
  </div></footer>;
}
