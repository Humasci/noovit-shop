import { requireAdmin } from '@/lib/admin/auth';
import { db } from '@/lib/db/server';
import { dbConfigured } from '@/lib/config';
import { findProduct } from '@/data/products';
import { loadCatalog } from '@/lib/catalog/server';
import { moderateReview } from '@/app/admin/actions';
import { Stars } from '@/components/ui/Stars';
import { Badge, Card, FilterLinks, Flash, NotConfigured, PageTitle, btnSm, btnSmOutline, dateTime } from '@/components/admin/ui';
import { ListSearch, sortRows } from '@/components/admin/list';

const TABS = ['pending', 'approved', 'rejected'];

function Moderate({ id, status, label, tab, primary }: { id: string; status: string; label: string; tab: string; primary?: boolean }) {
  return (
    <form action={moderateReview}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="tab" value={tab} />
      <button className={primary ? btnSm : btnSmOutline}>{label}</button>
    </form>
  );
}

export default async function ReviewsAdmin({ searchParams }: { searchParams: Promise<{ status?: string; msg?: string; q?: string; product?: string; rating?: string; order?: string }> }) {
  await requireAdmin('reviews');
  const sp = await searchParams;
  const tab = TABS.includes(sp.status ?? '') ? sp.status! : 'pending';
  if (!dbConfigured()) return (<><PageTitle title="Reviews" /><NotConfigured what="The database" /></>);

  const catalog = await loadCatalog();
  const { data: all } = await db().from('reviews').select('*').eq('status', tab).order('created_at', { ascending: false }).limit(500);
  const term = (sp.q ?? '').trim().toLowerCase();
  const ORDERS: Record<string, (r: NonNullable<typeof all>[number]) => string | number> = { newest: (r) => r.created_at, oldest: (r) => r.created_at, high: (r) => r.rating, low: (r) => r.rating };
  const order = sp.order && sp.order in ORDERS ? sp.order : 'newest';
  const data = sortRows(
    (all ?? [])
      .filter((r) => !sp.product || r.product_slug === sp.product)
      .filter((r) => !sp.rating || r.rating === Number(sp.rating))
      .filter((r) => !term || [r.title, r.body, r.name, r.email].some((v) => (v ?? '').toLowerCase().includes(term))),
    ORDERS[order],
    order === 'oldest' || order === 'low' ? 'asc' : 'desc'
  );
  const reviewed = [...new Set((all ?? []).map((r) => r.product_slug))];
  const sel = 'rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm';

  return (
    <>
      <PageTitle title="Reviews" />
      <Flash msg={sp.msg} />
      <div className="mb-4">
        <FilterLinks base="/admin/reviews" param="status" current={tab} options={TABS.slice(1)} params={sp} />
      </div>
      <ListSearch base="/admin/reviews" params={sp} placeholder="Words, name or email" fields={['product', 'rating', 'order']} count={`${data.length} ${tab}`}>
        <select name="product" defaultValue={sp.product ?? ''} className={sel} aria-label="Product">
          <option value="">Any product</option>
          {reviewed.map((slug) => <option key={slug} value={slug}>{findProduct(catalog, slug)?.name ?? slug}</option>)}
        </select>
        <select name="rating" defaultValue={sp.rating ?? ''} className={sel} aria-label="Rating">
          <option value="">Any rating</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
        </select>
        <select name="order" defaultValue={sp.order ?? ''} className={sel} aria-label="Sort">
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="high">Highest rating</option>
          <option value="low">Lowest rating</option>
        </select>
      </ListSearch>
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        &quot;Verified buyer&quot; is set automatically when the email matches an order for that product. <b>Approve every honest review, whatever the rating</b>: holding back negative ones is illegal (FTC rule on consumer reviews, 16 CFR 465). Reject only health or medicine claims, personal data, abuse or off-topic text.
      </p>
      {!data.length ? (
        <Card><p className="text-center text-sm text-[var(--color-muted)]">No {tab} reviews.</p></Card>
      ) : (
        <div className="space-y-4">
          {data.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <Stars rating={r.rating} size={14} />
                <span className="font-semibold">{findProduct(catalog, r.product_slug)?.name ?? r.product_slug}</span>
                <Badge status={r.status} />
                {r.verified_buyer ? <Badge status="verified buyer" /> : <span className="text-xs text-[var(--color-muted)]">not a verified buyer</span>}
                {r.free_product && <Badge status="free sample" />}
                <span className="text-xs text-[var(--color-muted)]">{dateTime(r.created_at)}</span>
              </div>
              <h3 className="mt-3 text-base">{r.title}</h3>
              <p className="mt-1 whitespace-pre-line text-sm text-[var(--color-muted)]">{r.body}</p>
              <p className="mt-2 text-xs">
                <b>{r.name}</b> · {r.email}
              </p>
              <div className="mt-4 flex gap-2">
                {r.status !== 'approved' && <Moderate id={r.id} status="approved" label="Approve" tab={tab} primary />}
                {r.status !== 'rejected' && <Moderate id={r.id} status="rejected" label="Reject" tab={tab} />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
