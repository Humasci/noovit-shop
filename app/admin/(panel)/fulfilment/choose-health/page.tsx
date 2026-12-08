import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/auth';
import { ChProduct, chooseHealthConfigured, chooseHealthHost, chooseHealthSandbox, listProducts, matchProduct } from '@/lib/kits/choose-health';
import { kitsEnabled } from '@/lib/kits/config';
import { PARTNER_KITS } from '@/lib/tests';
import { SITE_URL } from '@/lib/site';
import { placeSandboxTestOrder } from '@/app/admin/choose-health-actions';
import { Card, Flash, PageTitle, Table, btnSm, inputCls, td } from '@/components/admin/ui';

// Admin → Fulfilment → Choose Health (8 Dec 2026): is the API connected, does every kit we sell map to one of their
// dropship products (and what's left per kit), the webhook address to give them, and a sandbox test order.
export const dynamic = 'force-dynamic';

const SHIPPING = 10; // Choose Health's dropship shipping per order (4 Dec)
const net = (price: number, cost: number) => price - cost - SHIPPING - (price * 0.029 + 0.3);
const usd = (n: number) => `$${n.toFixed(2)}`;

export default async function ChooseHealthPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  await requireAdmin('fulfilment');
  const { msg } = await searchParams;
  const on = chooseHealthConfigured();
  const sandbox = chooseHealthSandbox();
  let products: ChProduct[] = [];
  let error: string | null = null;
  if (on) {
    try { products = await listProducts(); } catch (err) { error = err instanceof Error ? err.message : String(err); }
  }
  const rows = PARTNER_KITS.map((k) => ({ k, p: on && !error ? matchProduct(products, k.chooseHealth) : null }));
  const used = new Set(rows.map((r) => r.p?.productId).filter(Boolean));

  return (
    <>
      <PageTitle title="Choose Health connection">
        <Link href="/admin/fulfilment" className="text-sm font-semibold text-[var(--color-muted)] underline">Back to Fulfilment</Link>
      </PageTitle>
      <Flash msg={msg} />

      <Card className="mb-4">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--color-muted)]">API</dt>
            <dd className="font-semibold" data-testid="ch-status">
              {!on ? 'Not connected' : error ? 'Connected, but the API refused our request' : sandbox ? `Connected: sandbox (${chooseHealthHost()})` : `Connected: production (${chooseHealthHost()})`}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Kit sales</dt>
            <dd className="font-semibold">{kitsEnabled() ? 'Open (KITS_OPEN=true)' : 'Closed (KITS_OPEN is off)'}</dd>
          </div>
        </dl>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {!on && (
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            In Vercel → Settings → Environment Variables, set <code>CHOOSE_HEALTH_API_URL</code> (sandbox:{' '}
            <code>https://dev-api-int.choosehealth.io/external</code>) and <code>CHOOSE_HEALTH_API_KEY</code>, then redeploy.
            Until then, kit orders wait in Fulfilment to be placed by hand in their portal.
          </p>
        )}
        {on && sandbox && kitsEnabled() && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Kit sales are open but the API points at the sandbox: real customers&apos; kits would not ship. Switch to the production key and address, or turn KITS_OPEN off.
          </p>
        )}
      </Card>

      <Card className="mb-4">
        <h2 className="mb-2 font-bold">Webhooks to give Choose Health</h2>
        <p className="mb-2 text-sm text-[var(--color-muted)]">
          In their portal (Admin → Webhooks), point <b>Outbound Tracking Status Update</b> and <b>Order Status Update</b> at this address.
          Leave <b>New Lab Result</b> off: we never receive results (if it is on, we discard them unread).
        </p>
        <code className="block rounded-lg bg-[var(--color-soft)] px-3 py-2 text-sm" data-testid="ch-webhook">{SITE_URL}/api/choose-health/webhook</code>
        <p className="mt-2 text-xs text-[var(--color-muted)]">They send our API key in the <code>x-api-key</code> header; calls without it are refused.</p>
      </Card>

      <h2 className="mb-2 font-bold">Kits and their Choose Health products</h2>
      <Table head={['Our kit', 'Choose Health name', 'Product found', 'Their cost', 'Our price', 'Left per order']}>
        {rows.map(({ k, p }) => {
          const cost = p?.cost ? Number(p.cost) : NaN;
          return (
            <tr key={k.slug} data-testid={`ch-row-${k.slug}`}>
              <td className={td}>{k.name}{k.hidden ? <span className="ml-1 text-xs text-[var(--color-muted)]">(hidden)</span> : null}</td>
              <td className={td}>{k.chooseHealth}</td>
              <td className={td}>{!on || error ? '—' : p ? <span className="text-emerald-700">Yes: {p.name}</span> : <span className="font-semibold text-red-600">Not found</span>}</td>
              <td className={td}>{Number.isFinite(cost) ? usd(cost) : '—'}</td>
              <td className={td}>{usd(k.price)}</td>
              <td className={td}>{Number.isFinite(cost) ? <span className={net(k.price, cost) < 15 ? 'font-semibold text-red-600' : ''}>{usd(net(k.price, cost))}</span> : '—'}</td>
            </tr>
          );
        })}
      </Table>
      <p className="mb-6 mt-2 text-xs text-[var(--color-muted)]">Left per order = our price − their cost − ${SHIPPING} shipping − card fee (2.9% + $0.30). Target: at least $15.</p>

      {on && !error && products.some((p) => !used.has(p.productId)) && (
        <details className="mb-6 text-sm">
          <summary className="cursor-pointer font-semibold">Their other products ({products.filter((p) => !used.has(p.productId)).length})</summary>
          <ul className="mt-2 list-disc pl-5 text-[var(--color-muted)]">
            {products.filter((p) => !used.has(p.productId)).map((p) => <li key={p.productId}>{p.name}{p.cost ? ` · $${p.cost}` : ''}</li>)}
          </ul>
        </details>
      )}

      {on && sandbox && !error && (
        <Card>
          <h2 className="mb-2 font-bold">Sandbox test order</h2>
          <p className="mb-3 text-sm text-[var(--color-muted)]">
            Places a test customer and order in the sandbox with made-up details (Austin, TX). Nothing is saved here and no kit ships.
            Then check their portal for the order, and watch for the webhook in Vercel logs.
          </p>
          <form action={placeSandboxTestOrder} className="flex flex-wrap items-center gap-2">
            <select name="kit" className={inputCls} aria-label="Kit">
              {PARTNER_KITS.map((k) => <option key={k.slug} value={k.slug}>{k.name}</option>)}
            </select>
            <button className={btnSm}>Place sandbox test order</button>
          </form>
        </Card>
      )}
    </>
  );
}
