import { requireAdmin } from '@/lib/admin/auth';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { db } from '@/lib/db/server';
import { dbConfigured, fulfilmentSupplier } from '@/lib/config';
import { loadCatalog } from '@/lib/catalog/server';
import { shipLines } from '@/lib/orders/fulfilment';
import { CopyBlock } from '@/components/admin/CopyBlock';
import { markQueuedSubmitted, sendKitToPartner } from '@/app/admin/actions';
import { KIT_SUPPLIER } from '@/lib/kits/orders';
import { findKit } from '@/lib/tests';
import { chooseHealthConfigured } from '@/lib/kits/choose-health';
import { FulfilmentForm, FulfilmentRow } from '@/components/admin/FulfilmentForm';
import { Badge, Card, FilterLinks, Flash, NotConfigured, PageTitle, btnSm, btnSmOutline, dateTime } from '@/components/admin/ui';
import { ListSearch } from '@/components/admin/list';

const OPEN = ['queued', 'submitted', 'accepted', 'failed'];

const addressText = (name: string | null, a: Record<string, string | null> | null, email: string) =>
  [
    name,
    a?.line1,
    a?.line2,
    [a?.city, [a?.state, a?.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', '),
    a?.country,
    a?.phone ? `Phone: ${a.phone}` : null,
    `Email: ${email}`,
  ]
    .filter(Boolean)
    .join('\n');

export default async function FulfilmentPage({ searchParams }: { searchParams: Promise<{ status?: string; msg?: string; q?: string; supplier?: string; order?: string }> }) {
  await requireAdmin('fulfilment');
  const params = await searchParams;
  const { status, msg } = params;
  if (!dbConfigured()) return (<><PageTitle title="Fulfilment" /><NotConfigured what="The database" /></>);

  const statuses = status && OPEN.includes(status) ? [status] : OPEN;
  const { data: all } = await db()
    .from('fulfilments')
    .select('*, orders(order_number, email, shipping_name, shipping_address, created_at, order_items(product_slug, product_name, bottles, quantity, supplier_sku))')
    .in('status', statuses)
    .order('created_at', { ascending: params.order !== 'newest' })
    .limit(200);
  // Search (4 Dec): order #, email, name or product; supplier filter (Supliful bottles vs Choose Health kits).
  const term = (params.q ?? '').trim().replace(/^#/, '').toLowerCase();
  type F = NonNullable<typeof all>[number];
  const ord = (f: F) => f.orders as { order_number: number; email: string; shipping_name: string | null; order_items: { product_name: string }[] } | null;
  const data = (all ?? [])
    .filter((f) => !params.supplier || (params.supplier === KIT_SUPPLIER ? f.supplier === KIT_SUPPLIER : f.supplier !== KIT_SUPPLIER))
    .filter((f) => !term || [String(ord(f)?.order_number ?? ''), ord(f)?.email ?? '', ord(f)?.shipping_name ?? '', ...(ord(f)?.order_items ?? []).map((i) => i.product_name)].some((v) => v.toLowerCase().includes(term)));

  const queued = (all ?? []).filter((f) => f.status === 'queued');
  const exported = queued.filter((f) => f.exported_at).length;
  const { data: settings } = await db().from('products').select('slug, supplier_sku');
  const currentSku = new Map((settings ?? []).map((r) => [r.slug as string, r.supplier_sku as string | null]));
  const catalog = await loadCatalog();
  // Test kits (3 Dec): the lab partner needs date of birth and sex, kept in kit_orders until the kit is placed.
  const kitOrderIds = data.filter((f) => f.supplier === KIT_SUPPLIER).map((f) => f.order_id);
  const { data: kitRows } = kitOrderIds.length
    ? await db().from('kit_orders').select('id, order_id, partner_product, dob, sex, status, error').in('order_id', kitOrderIds)
    : { data: [] as { id: string; order_id: string; partner_product: string; dob: string | null; sex: string | null; status: string; error: string | null }[] };
  const kitFor = new Map((kitRows ?? []).map((k) => [k.order_id as string, k]));
  const apiOn = chooseHealthConfigured();

  return (
    <>
      <PageTitle title="Fulfilment">
        <a href="/admin/fulfilment/export" className={`${btnSmOutline} inline-flex items-center gap-1`}>
          <Download className="h-3.5 w-3.5" /> Export queued (CSV)
        </a>
        <Link href="/admin/fulfilment/choose-health" className={btnSmOutline}>Choose Health connection</Link>
        {exported > 0 && (
          <form action={markQueuedSubmitted}>
            <button className={btnSm}>Mark {exported} exported as submitted</button>
          </form>
        )}
      </PageTitle>
      <Flash msg={msg} />
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        Supplier: <b>{fulfilmentSupplier()}</b>. Export the queued orders, upload them to your supplier, then mark the exported ones as submitted (orders that arrive after your export stay queued for the next batch). Add tracking when the
        supplier ships — the customer is emailed automatically.
      </p>
      <div className="mb-4">
        <FilterLinks base="/admin/fulfilment" param="status" current={status} options={OPEN} params={params} />
      </div>
      <ListSearch base="/admin/fulfilment" params={params} placeholder="Order #, email, name or product" fields={['supplier', 'order']} count={`${data.length} shown`}>
        <select name="supplier" defaultValue={params.supplier ?? ''} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm" aria-label="Supplier">
          <option value="">All suppliers</option>
          <option value="supplements">Supplements</option>
          <option value={KIT_SUPPLIER}>Test kits</option>
        </select>
        <select name="order" defaultValue={params.order ?? ''} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm" aria-label="Sort">
          <option value="">Oldest first</option>
          <option value="newest">Newest first</option>
        </select>
      </ListSearch>

      {!data.length ? (
        <Card><p className="text-center text-sm text-[var(--color-muted)]">Nothing waiting — all caught up.</p></Card>
      ) : (
        <div className="space-y-4">
          {data.map((f) => {
            const o = f.orders as {
              order_number: number;
              email: string;
              shipping_name: string | null;
              shipping_address: Record<string, string | null> | null;
              created_at: string;
              order_items: { product_slug: string; product_name: string; bottles: number; quantity: number; supplier_sku: string | null }[];
            };
            return (
              <Card key={f.id}>
                <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
                  <Link href={`/admin/orders/${o.order_number}`} className="font-bold text-[var(--color-accent)]">#{o.order_number}</Link>
                  <Badge status={f.status} />
                  <span>{o.shipping_name}</span>
                  <span className="text-[var(--color-muted)]">{o.shipping_address?.city}, {o.shipping_address?.state}</span>
                  <span className="text-[var(--color-muted)]">· ordered {dateTime(o.created_at)}</span>
                </div>
                {f.supplier === KIT_SUPPLIER ? (() => {
                  const kit = kitFor.get(f.order_id);
                  return (
                    <div className="mb-3 space-y-2 text-sm">
                      <p>
                        1 × {o.order_items.find((i) => findKit(i.product_slug))?.product_name ?? 'Test kit'} <span className="text-[var(--color-muted)]">→ Choose Health: <b>{kit?.partner_product ?? 'unknown kit'}</b></span>
                      </p>
                      {kit?.error && <p className="text-red-600">{kit.error}</p>}
                      {f.status !== 'submitted' && kit?.dob && (
                        <CopyBlock
                          label="Copy for Choose Health"
                          text={`${addressText(o.shipping_name, o.shipping_address, o.email)}\nDate of birth: ${kit.dob}\nSex: ${kit.sex}\nKit: ${kit.partner_product}`}
                        />
                      )}
                      {kit && ['paid', 'failed'].includes(kit.status) && apiOn && (
                        <form action={sendKitToPartner}>
                          <input type="hidden" name="kit_order" value={kit.id} />
                          <button className={btnSm}>Send to Choose Health</button>
                        </form>
                      )}
                      {kit && !apiOn && f.status === 'queued' && (
                        <p className="text-xs text-[var(--color-muted)]">Place it in the Choose Health portal (Dropship store), then save it below as &quot;submitted&quot; with their order ID. That deletes the date of birth here.</p>
                      )}
                    </div>
                  );
                })() : (
                <ul className="mb-3 text-sm">
                  {shipLines(o.order_items, catalog, currentSku).map((line, idx) => (
                    <li key={idx}>
                      {line.units} × {line.name}
                      <span className={line.sku ? 'text-[var(--color-muted)]' : 'text-red-600'}> ({line.sku ?? 'no SKU'})</span>
                      {line.bundle && <span className="text-xs text-[var(--color-muted)]"> · from {line.bundle}</span>}
                    </li>
                  ))}
                </ul>
                )}
                {f.status === 'queued' && f.supplier !== KIT_SUPPLIER && (
                  // Everything needed to place this order by hand in the supplier's dashboard.
                  <div className="mb-3">
                    <CopyBlock label="Copy address" text={addressText(o.shipping_name, o.shipping_address, o.email)} />
                  </div>
                )}
                {f.error && <p className="mb-2 text-sm text-red-600">{f.error}</p>}
                <FulfilmentForm f={f as FulfilmentRow} returnTo="/admin/fulfilment" />
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
