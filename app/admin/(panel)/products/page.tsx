import Link from 'next/link';
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Plus, Search, Upload } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/auth';
import { db } from '@/lib/db/server';
import { dbConfigured } from '@/lib/config';
import { loadCatalog, loadCollections } from '@/lib/catalog/server';
import { asLowAs, PRODUCT_TYPES } from '@/data/products';
import { ProductImage } from '@/components/product/ProductImage';
import { ProductListActions } from '@/components/admin/ProductListActions';
import { bulkUpdateProducts, importProductsCsv } from '@/app/admin/product-bulk-actions';
import { Badge, Card, Flash, NotConfigured, PageTitle, Table, btnSm, btnSmOutline, inputCls, money, td } from '@/components/admin/ui';

const STATUS_LABEL: Record<string, string> = { active: 'active', out_of_stock: 'out of stock', hidden: 'hidden' };

// Search, filters and sorting live in the URL (?q=&type=&status=&kind=&sku=&sort=&dir=), so a filtered view can be
// bookmarked or shared and the bulk-action form keeps working without client code.
type Params = { type?: string; status?: string; kind?: string; sku?: string; q?: string; sort?: string; dir?: string; msg?: string };
const SORTS = ['name', 'type', 'status', 'price', 'low', 'sku'] as const;
type SortKey = (typeof SORTS)[number];
const STATUS_ORDER: Record<string, number> = { active: 0, out_of_stock: 1, hidden: 2 };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin('products');
  const params = await searchParams;
  const { type, msg } = params;
  const q = (params.q ?? '').trim().toLowerCase();
  const sort: SortKey | undefined = SORTS.find((k) => k === params.sort);
  const dir = params.dir === 'desc' ? 'desc' : 'asc';
  const href = (over: Partial<Params>) => {
    const next = { ...params, msg: undefined, ...over };
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/products${qs ? `?${qs}` : ''}`;
  };
  const sortHead = (key: SortKey, label: string) => {
    const on = sort === key;
    const Icon = on ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
    return (
      <Link href={href({ sort: key, dir: on && dir === 'asc' ? 'desc' : 'asc' })} className={`inline-flex items-center gap-1 hover:text-[var(--color-navy)] ${on ? 'text-[var(--color-navy)]' : ''}`}>
        {label} <Icon className={`h-3 w-3 ${on ? '' : 'opacity-40'}`} />
      </Link>
    );
  };
  if (!dbConfigured()) return (<><PageTitle title="Products" /><NotConfigured what="The database" /></>);

  const { count } = await db().from('products').select('slug', { count: 'exact', head: true });
  const [catalog, collections] = await Promise.all([loadCatalog(), loadCollections()]);
  const rows = catalog
    .filter((p) => !type || p.productType === type)
    .filter((p) => !params.status || p.status === params.status)
    .filter((p) => !params.kind || (params.kind === 'bundle' ? !!p.bundleItems?.length : !p.bundleItems?.length))
    .filter((p) => !params.sku || (params.sku === 'missing' ? !p.supplierSku : !!p.supplierSku))
    .filter((p) => !q || [p.name, p.slug, p.supplierSku ?? '', p.tagline ?? ''].some((v) => v.toLowerCase().includes(q)));
  if (sort) {
    const val = (p: (typeof rows)[number]): string | number =>
      sort === 'name' ? p.name.toLowerCase()
      : sort === 'type' ? p.productType
      : sort === 'status' ? STATUS_ORDER[p.status] ?? 9
      : sort === 'price' ? p.basePrice
      : sort === 'low' ? asLowAs(p)
      : (p.supplierSku ?? '\uffff').toLowerCase();
    rows.sort((a, b) => { const x = val(a), y = val(b); const c = x < y ? -1 : x > y ? 1 : 0; return dir === 'asc' ? c : -c; });
  }
  const filtered = Boolean(type || params.status || params.kind || params.sku || q);
  // Only products on sale need a SKU: hidden drafts can't be ordered, stacks ship as their bottles (shipLines) and pets
  // have no supplier yet. Same rule as Store status on the overview.
  const noSku = catalog.filter((p) => p.status === 'active' && p.productType !== 'pets' && !p.bundleItems?.length && !p.supplierSku);
  const missingSku = noSku.length;

  return (
    <>
      <PageTitle title="Products">
        <ProductListActions empty={!count} />
        {count ? (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- CSV download, not a page
          <a href="/admin/products/export" className={`${btnSmOutline} inline-flex items-center gap-1`}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        ) : null}
        <Link href="/admin/products/new" className={`${btnSm} inline-flex items-center gap-1`}>
          <Plus className="h-3.5 w-3.5" /> New product
        </Link>
      </PageTitle>
      <Flash msg={msg} />

      {!count && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          The product database is empty, so the store is showing the built-in launch catalog. Click <b>Import launch catalog</b> to copy it in and start editing.
        </p>
      )}
      {count && missingSku > 0 ? (
        <p className="mb-4 text-sm text-red-600">{missingSku} {missingSku === 1 ? 'product on sale has' : 'products on sale have'} no supplier SKU yet ({noSku.slice(0, 4).map((p) => p.name).join(', ')}{missingSku > 4 ? '…' : ''}): orders for them will export without a supplier code.</p>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2">
        {['all', ...PRODUCT_TYPES.map((t) => t.value)].map((o) => {
          const active = (type ?? 'all') === o;
          return (
            <Link key={o} href={href({ type: o === 'all' ? undefined : o })} className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? 'bg-[var(--color-navy)] text-white' : 'border border-[var(--color-line)] bg-white text-[var(--color-navy)]'}`}>
              {o.replace(/_/g, ' ')}
            </Link>
          );
        })}
      </div>

      <form method="get" action="/admin/products" className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 text-sm" role="search">
        {type ? <input type="hidden" name="type" value={type} /> : null}
        {sort ? <input type="hidden" name="sort" value={sort} /> : null}
        {sort ? <input type="hidden" name="dir" value={dir} /> : null}
        <label className="relative">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]" />
          <input name="q" defaultValue={params.q ?? ''} placeholder="Search name, slug or SKU" className={`${inputCls} pl-8`} data-testid="product-search" />
        </label>
        <select name="status" defaultValue={params.status ?? ''} className={inputCls} aria-label="Status">
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="out_of_stock">Out of stock</option>
          <option value="hidden">Hidden</option>
        </select>
        <select name="kind" defaultValue={params.kind ?? ''} className={inputCls} aria-label="Single or bundle">
          <option value="">Singles and bundles</option>
          <option value="single">Singles only</option>
          <option value="bundle">Bundles only</option>
        </select>
        <select name="sku" defaultValue={params.sku ?? ''} className={inputCls} aria-label="Supplier SKU">
          <option value="">Any SKU</option>
          <option value="has">Has SKU</option>
          <option value="missing">No SKU</option>
        </select>
        <button className={btnSm}>Filter</button>
        {filtered ? <Link href={href({ type: undefined, status: undefined, kind: undefined, sku: undefined, q: undefined })} className="text-xs font-semibold text-[var(--color-muted)] underline">Clear</Link> : null}
        <span className="ml-auto text-xs text-[var(--color-muted)]">{rows.length} of {catalog.length}</span>
      </form>

      <form action={bulkUpdateProducts}>
        {count ? (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 text-sm">
            <span className="font-semibold">With selected:</span>
            <select name="action" defaultValue="" className={inputCls} aria-label="Bulk action">
              <option value="" disabled>Choose an action…</option>
              <optgroup label="Status">
                <option value="status:active">Set active</option>
                <option value="status:out_of_stock">Set out of stock</option>
                <option value="status:hidden">Hide</option>
              </optgroup>
              <optgroup label="Best seller">
                <option value="bestseller:on">Mark as best seller</option>
                <option value="bestseller:off">Remove best seller</option>
              </optgroup>
              {collections.length > 0 && (
                <optgroup label="Collections">
                  {collections.map((c) => (
                    <option key={`add-${c.slug}`} value={`collection-add:${c.slug}`}>Add to “{c.title}”</option>
                  ))}
                  {collections.map((c) => (
                    <option key={`rm-${c.slug}`} value={`collection-remove:${c.slug}`}>Remove from “{c.title}”</option>
                  ))}
                </optgroup>
              )}
            </select>
            <button className={btnSm}>Apply</button>
          </div>
        ) : null}

        <Table head={['', '', sortHead('name', 'Product'), sortHead('type', 'Type'), sortHead('status', 'Status'), sortHead('price', '1 bottle'), sortHead('low', 'As low as'), sortHead('sku', 'Supplier SKU'), '']} empty={!rows.length}>
          {rows.map((p) => (
            <tr key={p.slug}>
              <td className={`${td} w-8`}>
                {count ? <input type="checkbox" name="slugs" value={p.slug} aria-label={`Select ${p.name}`} /> : null}
              </td>
              <td className={`${td} w-16`}>
                <ProductImage product={p} inline className="h-12 w-12 rounded-lg" />
              </td>
              <td className={td}>
                <Link href={`/admin/products/${p.slug}`} className="font-semibold hover:text-[var(--color-accent)]">{p.name}</Link>
                <div className="text-xs text-[var(--color-muted)]">
                  /{p.slug}
                  {p.bundleItems?.length ? ' · bundle' : ''}
                  {p.bestSeller ? ' · best seller' : ''}
                </div>
              </td>
              <td className={td}>{PRODUCT_TYPES.find((t) => t.value === p.productType)?.label}</td>
              <td className={td}><Badge status={STATUS_LABEL[p.status]} /></td>
              <td className={td}>{money(p.basePrice * 100)}</td>
              <td className={td}>{money(asLowAs(p) * 100)}</td>
              <td className={td}>{p.supplierSku ?? <span className="text-red-600">—</span>}</td>
              <td className={td}>
                {count ? <Link href={`/admin/products/${p.slug}`} className="text-sm font-bold text-[var(--color-accent)]">Edit</Link> : null}
              </td>
            </tr>
          ))}
        </Table>
      </form>

      {count ? (
        <Card className="mt-6">
          <h2 className="text-lg">Import from spreadsheet</h2>
          <p className="mb-3 mt-1 text-sm text-[var(--color-muted)]">
            Export the CSV, edit it in Excel or Google Sheets, then upload it here. Products are matched by <b>slug</b>; you can change name, status
            (active / out_of_stock / hidden), base price, servings, supplier SKU, best seller (yes/no), short benefit and SEO fields. Blank cells are left unchanged. New
            products must be created in the editor. Price changes are synced to Stripe automatically.
          </p>
          <form action={importProductsCsv} className="flex flex-wrap items-center gap-2">
            <input type="file" name="file" accept=".csv,text/csv" required className="text-sm" />
            <button className={`${btnSm} inline-flex items-center gap-1`}>
              <Upload className="h-3.5 w-3.5" /> Import CSV
            </button>
          </form>
        </Card>
      ) : null}
    </>
  );
}
