import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/auth';
import { dbConfigured } from '@/lib/config';
import { loadCollections } from '@/lib/catalog/server';
import { Badge, NotConfigured, PageTitle, Table, btnSm, td } from '@/components/admin/ui';
import { ListSearch, SortHead, sortRows, sortState } from '@/components/admin/list';

const SORTS = ['title', 'products', 'status'] as const;

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ q?: string; sort?: string; dir?: string }> }) {
  await requireAdmin('products');
  const params = await searchParams;
  const { sort, dir } = sortState(params, SORTS);
  const head = (k: (typeof SORTS)[number], label: string) => <SortHead base="/admin/collections" params={params} k={k} label={label} current={sort} dir={dir} first={k === 'products' ? 'desc' : 'asc'} />;
  if (!dbConfigured()) return (<><PageTitle title="Collections" /><NotConfigured what="The database" /></>);
  const term = (params.q ?? '').trim().toLowerCase();
  const found = (await loadCollections()).filter((c) => !term || [c.title, c.slug].some((v) => v.toLowerCase().includes(term)));
  const collections = sort ? sortRows(found, (c) => (sort === 'title' ? c.title : sort === 'products' ? c.productSlugs.length : c.status), dir) : found;

  return (
    <>
      <PageTitle title="Collections">
        <Link href="/admin/collections/new" className={`${btnSm} inline-flex items-center gap-1`}>
          <Plus className="h-3.5 w-3.5" /> New collection
        </Link>
      </PageTitle>
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        Collections group products for landing pages and ads — e.g. “Sleep Support”, “Women&apos;s Health”, “Gift ideas”. Each active collection gets its own page at
        pawsvit.com/collections/… and appears on the Shop page.
      </p>
      <ListSearch base="/admin/collections" params={params} placeholder="Search collections" />
      <Table head={[head('title', 'Collection'), head('products', 'Products'), head('status', 'Status'), '']} empty={!collections.length}>
        {collections.map((c) => (
          <tr key={c.slug}>
            <td className={td}>
              <Link href={`/admin/collections/${c.slug}`} className="font-semibold hover:text-[var(--color-accent)]">{c.title}</Link>
              <div className="text-xs text-[var(--color-muted)]">/collections/{c.slug}</div>
            </td>
            <td className={td}>{c.productSlugs.length}</td>
            <td className={td}><Badge status={c.status} /></td>
            <td className={td}><Link href={`/admin/collections/${c.slug}`} className="text-sm font-bold text-[var(--color-accent)]">Edit</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
