import 'server-only';

// Choose Health retailer API (OpenAPI 3.1, v1.2; see docs/research/CHOOSE_HEALTH_INTEGRATION_2026-12-03.md). Auth is an
// `x-api-key` header; the same key arrives on their webhooks. Configure CHOOSE_HEALTH_API_URL (production base URL from
// their sales team; the integration sandbox is https://dev-api-int.choosehealth.io/external) and CHOOSE_HEALTH_API_KEY.
// We only create customers and dropship orders and read order status. Lab results are never requested.

const base = () => (process.env.CHOOSE_HEALTH_API_URL ?? '').replace(/\/+$/, '');
const key = () => process.env.CHOOSE_HEALTH_API_KEY ?? '';
// Placeholders in Vercel (owner, 3 Dec: added before Choose Health sent real keys) must not count as connected: the URL
// has to be Choose Health's own HTTPS address (or the local test fake) and the key a real-looking token.
const PLACEHOLDER = /placeholder|change.?me|todo|tbd|xxx|example|your[-_ ]?key|^test$/i;
export const realKey = (k: string) => k.length >= 16 && !PLACEHOLDER.test(k);
const realUrl = (u: string) => /^https:\/\/([a-z0-9-]+\.)*choosehealth\.io(\/|$)/i.test(u) || (!!process.env.STRIPE_MOCK_PORT && /^http:\/\/127\.0\.0\.1:\d+\//.test(u));
export const chooseHealthConfigured = () => realUrl(base()) && realKey(key());
// The integration sandbox (dev-api-int…) places no real orders; production keys and URL come from Choose Health later.
export const chooseHealthSandbox = () => /^https:\/\/dev-/i.test(base()) || (!!process.env.STRIPE_MOCK_PORT && /\/ch$/.test(base()) && process.env.CHOOSE_HEALTH_SANDBOX === 'true');
export const chooseHealthHost = () => { try { return new URL(base()).host; } catch { return ''; } };

export class ChooseHealthError extends Error {}

async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    method: init.method ?? 'GET',
    headers: { 'x-api-key': key(), 'Content-Type': 'application/json', Accept: 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ChooseHealthError(`Choose Health ${init.method ?? 'GET'} ${path} failed (${res.status}): ${String(json.error ?? json.message ?? 'no detail')}`);
  return json as T;
}

// Responses wrap their payload in `data` (per the docs); accept a bare object too.
const payload = (r: Record<string, unknown>) => ((r.data && typeof r.data === 'object' ? r.data : r) as Record<string, unknown>);

export interface ChProduct { productId: string; name: string; cost?: string; includedMarkers?: unknown[] }

let productCache: { at: number; list: ChProduct[] } | null = null;
export async function listProducts(): Promise<ChProduct[]> {
  if (productCache && Date.now() - productCache.at < 10 * 60_000) return productCache.list;
  const r = await call<Record<string, unknown>>('/store/products');
  const raw = (Array.isArray(r.data) ? r.data : Array.isArray(r) ? r : []) as ChProduct[];
  productCache = { at: Date.now(), list: raw };
  return raw;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Finds the dropship product for our kit's Choose Health name: exact name first, then a single product whose name
// contains ours (e.g. "Thyroid Test" vs "Thyroid Test Kit"). Ambiguous or missing names fail loudly rather than guess.
export function matchProduct(list: ChProduct[], name: string): ChProduct | null {
  const exact = list.find((p) => norm(p.name) === norm(name));
  if (exact) return exact;
  const loose = list.filter((p) => norm(p.name).includes(norm(name)));
  return loose.length === 1 ? loose[0] : null;
}
export async function productIdFor(name: string) {
  const match = matchProduct(await listProducts(), name);
  if (!match) throw new ChooseHealthError(`Choose Health has no single dropship product named "${name}" (check Admin → Fulfilment → Choose Health)`);
  return match.productId;
}

export interface ChCustomer {
  email: string; firstName: string; lastName: string; dob: string; gender: 'female' | 'male';
  streetAddress: string; city: string; state: string; zip: string; phoneNumber: string;
}
async function findCustomer(email: string) {
  const r = await call<Record<string, unknown>>(`/customers/list?email=${encodeURIComponent(email)}`);
  const rows = (Array.isArray(r.data) ? r.data : Array.isArray((r.data as Record<string, unknown> | undefined)?.customers) ? (r.data as { customers: unknown[] }).customers : []) as Record<string, unknown>[];
  const hit = rows.find((x) => String(x.email ?? '').toLowerCase() === email.toLowerCase());
  return hit ? String(hit.userId ?? hit.id ?? '') || null : null;
}
// A returning buyer may already be a Choose Health customer: if creating fails because the email exists, reuse them.
export async function createCustomer(c: ChCustomer) {
  try {
    const r = payload(await call<Record<string, unknown>>('/customers', { method: 'POST', body: c }));
    const id = r.userId ?? r.id;
    if (!id) throw new ChooseHealthError('Choose Health created the customer but returned no userId');
    return String(id);
  } catch (err) {
    if (!(err instanceof ChooseHealthError) || !/exist|already|duplicate|taken/i.test(err.message)) throw err;
    const existing = await findCustomer(c.email).catch(() => null);
    if (!existing) throw err;
    return existing;
  }
}

export interface ChOrder {
  productId: string; shipToFirstName: string; shipToLastName: string; shipToEmail: string; shipToPhoneNumber: string;
  shipToAddress: string; shipToCity: string; shipToState: string; shipToZip: string;
}
export async function createOrder(o: ChOrder) {
  const r = payload(await call<Record<string, unknown>>('/store/order', { method: 'POST', body: o }));
  const id = r.orderId ?? r.id;
  if (!id) throw new ChooseHealthError('Choose Health accepted the order but returned no orderId');
  return String(id);
}

export async function orderStatus(orderId: string) {
  return payload(await call<Record<string, unknown>>(`/store/order-status/${encodeURIComponent(orderId)}`));
}
