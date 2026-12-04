import { requireAdmin } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import Link from 'next/link';
import { db } from '@/lib/db/server';
import { dbConfigured } from '@/lib/config';
import { Badge, FilterLinks, Flash, NotConfigured, PageTitle, Table, btnSm, dateTime, money, td } from '@/components/admin/ui';
import { ListSearch, SortHead, listHref, sortState } from '@/components/admin/list';

const STATUSES = ['paid', 'fulfilling', 'shipped', 'delivered', 'refunded', 'partially_refunded', 'cancelled'];
const PAGE_SIZE = 50;
const SORTS = { number: 'order_number', customer: 'email', type: 'kind', total: 'total_cents', status: 'status', placed: 'created_at' } as const;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string; msg?: string; tag?: string; kind?: string; sort?: string; dir?: string }> }) {
  const me = await requireAdmin('orders');
  const params = await searchParams;
  const { status, q, page, msg, tag, kind } = params;
  const { sort, dir } = sortState(params, Object.keys(SORTS) as (keyof typeof SORTS)[], { sort: 'placed', dir: 'desc' });
  const head = (k: keyof typeof SORTS, label: string) => <SortHead base="/admin/orders" params={params} k={k} label={label} current={sort} dir={dir} first={k === 'placed' || k === 'total' || k === 'number' ? 'desc' : 'asc'} />;
  if (!dbConfigured()) return (<><PageTitle title="Orders" /><NotConfigured what="The database" /></>);

  const pageNo = Math.max(1, Number(page) || 1);
  let query = db()
    .from('orders')
    .select('id, order_number, email, shipping_name, total_cents, status, kind, tags, created_at, fulfilments(status)', { count: 'exact' })
    .order(SORTS[sort ?? 'placed'], { ascending: dir === 'asc' })
    .order('created_at', { ascending: false })
    .range((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE - 1);
  if (status && STATUSES.includes(status)) query = query.eq('status', status);
  if (tag) query = query.contains('tags', [tag]);
  if (kind) query = query.eq('kind', kind);
  const term = q?.trim().replace(/^#/, '');
  if (term) {
    const safe = term.replace(/[%_,()]/g, '');
    query = /^\d+$/.test(term) ? query.eq('order_number', Number(term)) : query.or(`email.ilike.%${safe}%,shipping_name.ilike.%${safe}%`);
  }

  const { data: orders, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const qs = (p: number) => listHref('/admin/orders', params, { page: String(p) });

  return (
    <>
      <PageTitle title="Orders">
        {can(me.role, 'orders.money') && (
          <Link href="/admin/orders/new" className={btnSm}>New order</Link>
        )}
      </PageTitle>
      {tag && (
        <p className="mb-4 text-sm">
          Tagged <b>{tag}</b> · <Link href="/admin/orders" className="text-[var(--color-accent)]">clear</Link>
        </p>
      )}
      <Flash msg={msg} />
      <div className="mb-4">
        <FilterLinks base="/admin/orders" param="status" current={status} options={STATUSES} params={params} />
      </div>
      <ListSearch base="/admin/orders" params={params} placeholder="Order #, email or name" fields={['kind']} count={`${count ?? 0} orders`}>
        <select name="kind" defaultValue={kind ?? ''} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm" aria-label="Order type">
          <option value="">Any type</option>
          <option value="one_time">One-time</option>
          <option value="subscription_initial">First subscription order</option>
          <option value="subscription_renewal">Subscription renewal</option>
        </select>
      </ListSearch>

      <Table head={[head('number', 'Order'), head('customer', 'Customer'), head('type', 'Type'), head('total', 'Total'), head('status', 'Status'), 'Fulfilment', 'Tags', head('placed', 'Placed')]} empty={!orders?.length}>
        {orders?.map((o) => (
          <tr key={o.id}>
            <td className={td}>
              <Link href={`/admin/orders/${o.order_number}`} className="font-bold text-[var(--color-accent)]">#{o.order_number}</Link>
            </td>
            <td className={td}>
              <div className="font-semibold">{o.shipping_name ?? '—'}</div>
              <div className="text-xs text-[var(--color-muted)]">{o.email}</div>
            </td>
            <td className={td}>{o.kind.replace(/_/g, ' ')}</td>
            <td className={td}>{money(o.total_cents)}</td>
            <td className={td}><Badge status={o.status} /></td>
            <td className={td}>{(o.fulfilments as { status: string }[])?.map((f, i) => <Badge key={i} status={f.status} />)}</td>
            <td className={td}>
              <div className="flex flex-wrap gap-1">
                {(o.tags as string[]).map((t) => (
                  <Link key={t} href={`/admin/orders?tag=${encodeURIComponent(t)}`} className="rounded-full bg-[var(--color-soft)] px-2 py-0.5 text-xs font-semibold">{t}</Link>
                ))}
              </div>
            </td>
            <td className={td}>{dateTime(o.created_at)}</td>
          </tr>
        ))}
      </Table>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-[var(--color-muted)]">{count} orders · page {pageNo} of {pages}</span>
          <div className="flex gap-2">
            {pageNo > 1 && <Link href={qs(pageNo - 1)} className={btnSm}>Previous</Link>}
            {pageNo < pages && <Link href={qs(pageNo + 1)} className={btnSm}>Next</Link>}
          </div>
        </div>
      )}
    </>
  );
}
