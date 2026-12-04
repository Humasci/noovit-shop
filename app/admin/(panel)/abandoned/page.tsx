import { requireAdmin } from '@/lib/admin/auth';
import Link from 'next/link';
import { db } from '@/lib/db/server';
import { dbConfigured } from '@/lib/config';
import { Badge, NotConfigured, PageTitle, Stat, Table, dateTime, money, td } from '@/components/admin/ui';
import { ListSearch, SortHead, sortRows, sortState } from '@/components/admin/list';

const SORTS = ['started', 'email', 'value', 'reminder', 'outcome'] as const;

export default async function AbandonedPage({ searchParams }: { searchParams: Promise<{ q?: string; outcome?: string; sort?: string; dir?: string }> }) {
  await requireAdmin('marketing');
  const params = await searchParams;
  const { sort, dir } = sortState(params, SORTS, { sort: 'started', dir: 'desc' });
  const head = (k: (typeof SORTS)[number], label: string) => <SortHead base="/admin/abandoned" params={params} k={k} label={label} current={sort} dir={dir} first={k === 'email' ? 'asc' : 'desc'} />;
  if (!dbConfigured()) return (<><PageTitle title="Abandoned checkouts" /><NotConfigured what="The database" /></>);

  // eslint-disable-next-line react-hooks/purity -- server component, evaluated once per request
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data } = await db()
    .from('abandoned_checkouts')
    .select('*, orders:recovered_order_id(order_number)')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(300);
  const all = data ?? [];
  const term = (params.q ?? '').trim().toLowerCase();
  const rows = sortRows(
    all
      .filter((r) => !params.outcome || (params.outcome === 'recovered' ? !!r.recovered_at : !r.recovered_at))
      .filter((r) => !term || [r.email ?? '', ...(r.items as { name: string }[]).map((i) => i.name)].some((v) => v.toLowerCase().includes(term))),
    (r) => (sort === 'email' ? r.email : sort === 'value' ? r.amount_cents : sort === 'reminder' ? r.email_sent_at : sort === 'outcome' ? (r.recovered_at ? 1 : 0) : r.created_at),
    dir
  );
  const emailed = all.filter((r) => r.email_sent_at).length;
  const recovered = all.filter((r) => r.recovered_at);
  const recoveredValue = recovered.reduce((s, r) => s + r.amount_cents, 0);

  return (
    <>
      <PageTitle title="Abandoned checkouts" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Abandoned (30 days)" value={String(all.length)} sub={money(all.reduce((s, r) => s + r.amount_cents, 0)) + ' in carts'} />
        <Stat label="Reminder emails sent" value={String(emailed)} />
        <Stat label="Recovered" value={String(recovered.length)} sub={all.length ? `${Math.round((recovered.length / all.length) * 100)}% recovery rate` : undefined} />
        <Stat label="Recovered revenue" value={money(recoveredValue)} />
      </div>
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        A checkout counts as abandoned 2 hours after it was started. Shoppers who ticked the marketing box get one reminder email with a link back to their cart (at most one a week);
        others are listed here only. Your welcome code from Settings is included in the email.
      </p>
      <ListSearch base="/admin/abandoned" params={params} placeholder="Email or product" fields={['outcome']} count={`${rows.length} of ${all.length}`}>
        <select name="outcome" defaultValue={params.outcome ?? ''} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm" aria-label="Outcome">
          <option value="">Any outcome</option>
          <option value="recovered">Recovered</option>
          <option value="open">Not recovered</option>
        </select>
      </ListSearch>
      <Table head={[head('started', 'Started'), head('email', 'Email'), 'Cart', head('value', 'Value'), head('reminder', 'Reminder'), head('outcome', 'Outcome')]} empty={!rows.length}>
        {rows.map((r) => {
          const order = r.orders as { order_number: number } | null;
          return (
            <tr key={r.stripe_session_id}>
              <td className={td}>{dateTime(r.created_at)}</td>
              <td className={td}>{r.email}</td>
              <td className={`${td} max-w-xs truncate`}>{(r.items as { name: string; quantity: number }[]).map((i) => `${i.quantity}× ${i.name}`).join(', ')}</td>
              <td className={td}>{money(r.amount_cents)}</td>
              <td className={td}>{r.email_sent_at ? dateTime(r.email_sent_at) : <span className="text-[var(--color-muted)]">not sent (no consent)</span>}</td>
              <td className={td}>
                {r.recovered_at ? (
                  order ? <Link href={`/admin/orders/${order.order_number}`} className="font-bold text-[var(--color-accent)]">Recovered #{order.order_number}</Link> : <Badge status="active" />
                ) : (
                  <Badge status="pending" />
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
