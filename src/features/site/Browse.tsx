import { Sparkles, Upload } from 'lucide-react';
import Link from 'next/link';
import { find, themesIn, type Filters as F } from '../catalog';
import { GROUPS, type Shelf } from '../catalog/occasions';
import { Filters } from './Filters';
import { Grid, Tile } from './Tile';

const PAGE = 24;
export type Query = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 80) || undefined;

/** The browsing page for everything, for one group and for one occasion. */
export function Browse({ shelf, query }: { shelf: Shelf | null; query: Query }) {
  const f: F = { q: one(query.q), hue: one(query.hue), shape: one(query.shape), theme: one(query.theme), photo: query.photo === '1', moving: query.moving === '1', sort: one(query.sort) };
  const hits = find(shelf?.ids ?? null, f), pages = Math.max(1, Math.ceil(hits.length / PAGE)), page = Math.min(pages, Math.max(1, Math.floor(Number(one(query.page))) || 1)), shown = hits.slice((page - 1) * PAGE, page * PAGE);
  const plain = !f.q && !f.hue && !f.shape && !f.theme && !f.photo && !f.moving;
  const to = (n: number) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries(query)) if (one(v) && k !== 'page') q.set(k, one(v)!); if (n > 1) q.set('page', String(n)); return `?${q}`; };
  const siblings = shelf ? shelf.group.items : null;
  return <main>
    <div style={shelf ? { background: shelf.tint, color: shelf.ink } : undefined} className={shelf ? '' : 'bg-table'}>
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-10">
        <nav aria-label="You are here" className="text-[15px]"><Link href="/" className="hover:underline">Home</Link> / {shelf ? <><Link href="/invitations" className="hover:underline">All designs</Link>{shelf.id !== shelf.group.id && <> / <Link href={`/invitations/${shelf.group.id}`} className="hover:underline">{shelf.group.short}</Link></>}</> : 'All designs'}</nav>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{shelf?.label ?? (f.q ? `Results for “${f.q}”` : 'All invitations')}</h1>
        <p className="mt-2 max-w-xl text-lg">{shelf?.intro ?? 'Every design comes in three colorways, and every word, color and drawing can be changed.'}</p>
      </div>
    </div>
    <div className="mx-auto max-w-7xl px-4 pt-6 lg:px-6">
      <nav aria-label={siblings ? shelf!.group.label : 'Occasions'} className="strip -mx-4 px-4 pb-4"><ul className="flex w-max gap-2">
        {siblings ? <><Chip href={`/invitations/${shelf!.group.id}`} on={shelf!.id === shelf!.group.id}>All {shelf!.group.short.toLowerCase()}</Chip>{siblings.map((o) => <Chip key={o.id} href={`/invitations/${o.id}`} on={shelf!.id === o.id}>{o.label}</Chip>)}</> : GROUPS.map((g) => <Chip key={g.id} href={`/invitations/${g.id}`} on={false}>{g.short}</Chip>)}
      </ul></nav>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside><Filters now={{ ...f, photo: f.photo || undefined, moving: f.moving || undefined }} themes={themesIn(shelf?.ids ?? null)} count={hits.length} /></aside>
        <section aria-label="Designs">
          {hits.length === 0 && <div className="rounded-2xl bg-table px-6 py-12 text-center"><h2 className="text-2xl font-bold">Nothing matches all of that</h2><p className="mt-2 text-soft">Remove a filter, or describe the card you have in mind and we will start one for you.</p><Link href={`/magic${f.q ? `?brief=${encodeURIComponent(f.q)}` : ''}`} className="btn-main mt-5"><Sparkles size={17} />Describe it instead</Link></div>}
          <Grid>
            {plain && page === 1 && <>
              <Link href="/magic" className="group block"><span className="flex aspect-[5/7] flex-col items-center justify-center gap-3 rounded-sm bg-ink p-5 text-center text-white"><Sparkles size={34} className="text-haldi" /><span className="font-display text-xl leading-tight font-bold">Describe it, get a card</span><span className="text-sm text-white/75">Say who, what and when</span></span><span className="mt-2.5 block text-[15px] font-medium text-rani group-hover:underline">Start with a sentence</span></Link>
              <Link href="/upload" className="group block"><span className="flex aspect-[5/7] flex-col items-center justify-center gap-3 rounded-sm border-2 border-dashed border-soft/50 p-5 text-center"><Upload size={32} className="text-rani" /><span className="font-display text-xl leading-tight font-bold">Bring your own card</span><span className="text-sm text-soft">Any size or shape</span></span><span className="mt-2.5 block text-[15px] font-medium text-rani group-hover:underline">Upload a picture</span></Link>
            </>}
            {shown.map((h) => <Tile key={h.design.slug} slug={h.design.slug} way={h.way} />)}
          </Grid>
          {pages > 1 && <nav aria-label="Pages" className="mt-12 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => <Link key={i} href={to(i + 1)} aria-current={page === i + 1 ? 'page' : undefined} aria-label={`Page ${i + 1}`} className={`flex size-11 items-center justify-center rounded-lg font-semibold ${page === i + 1 ? 'bg-ink text-white' : 'border border-line hover:border-ink'}`}>{i + 1}</Link>)}</nav>}
        </section>
      </div>
    </div>
  </main>;
}
const Chip = ({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) => <li><Link href={href} aria-current={on ? 'page' : undefined} className={`inline-flex min-h-10 items-center rounded-full px-4 text-[15px] font-medium whitespace-nowrap ${on ? 'bg-ink text-white' : 'bg-table hover:bg-line'}`}>{children}</Link></li>;
