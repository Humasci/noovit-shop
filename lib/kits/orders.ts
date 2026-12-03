import 'server-only';
import { db } from '@/lib/db/server';
import { sendShippedEmail } from '@/lib/email';
import { kitExcludedStates } from '@/lib/kits/config';
import { chooseHealthConfigured, createCustomer, createOrder, productIdFor } from '@/lib/kits/choose-health';

// Kit orders after payment (3 Dec 2026). Stripe's checkout webhook creates the normal order (lib/orders/ingest.ts), then:
//   attachKitOrder  → links the pre-checkout kit row (DOB, sex) to the order and checks the shipping state;
//   placeKitOrder   → with the Choose Health API configured, registers the customer and dropships the kit, then clears the
//                     date of birth; without it the order waits in Admin → Fulfilment to be placed by hand;
//   handlePartnerEvent → Choose Health webhooks: kit shipped / delivered / returned. Lab results are ignored on arrival.

export const KIT_SUPPLIER = 'choose-health';

interface Address { line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; postal_code?: string | null; phone?: string | null }

const splitName = (full: string | null) => {
  const parts = (full ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: parts[0] };
  return { first: parts.slice(0, -1).join(' '), last: parts[parts.length - 1] };
};

export async function attachKitOrder(kitOrderId: string, orderId: string, email: string, shippingState: string | null) {
  const { data: row } = await db().from('kit_orders').select('id, state').eq('id', kitOrderId).maybeSingle();
  if (!row) throw new Error(`Kit order ${kitOrderId} not found`);
  const state = (shippingState ?? '').toUpperCase();
  const excluded = state && kitExcludedStates().includes(state);
  const mismatch = state && row.state && row.state !== state;
  const patch: Record<string, unknown> = { order_id: orderId, email: email.toLowerCase(), status: 'paid', updated_at: new Date().toISOString() };
  if (excluded || mismatch) {
    patch.status = 'needs_review';
    patch.error = excluded
      ? `Shipping state ${state} can't be served by the lab partner: refund the customer.`
      : `Shipping state ${state} differs from the state given before checkout (${row.state}): check eligibility before placing.`;
    await db().from('fulfilments').update({ error: patch.error }).eq('order_id', orderId).eq('supplier', KIT_SUPPLIER);
  }
  await db().from('kit_orders').update(patch).eq('id', kitOrderId);
  return patch.status as string;
}

// Places the kit with Choose Health. Returns 'placed', 'manual' (API not configured) or throws (logged by the caller;
// the error is saved on the kit order and the fulfilment so it shows in Admin).
export async function placeKitOrder(kitOrderId: string): Promise<'placed' | 'manual'> {
  if (!chooseHealthConfigured()) return 'manual';
  const { data: k } = await db()
    .from('kit_orders')
    .select('id, status, kit_slug, partner_product, dob, sex, partner_customer_id, partner_order_id, order_id, orders(order_number, email, shipping_name, shipping_address)')
    .eq('id', kitOrderId)
    .maybeSingle();
  if (!k) throw new Error(`Kit order ${kitOrderId} not found`);
  if (k.partner_order_id) return 'placed';
  if (k.status !== 'paid' && k.status !== 'failed') throw new Error(`Kit order ${kitOrderId} is ${k.status}; it can't be placed`);
  const o = k.orders as unknown as { order_number: number; email: string; shipping_name: string | null; shipping_address: Address | null } | null;
  const a = o?.shipping_address;
  const fail = async (message: string) => {
    await db().from('kit_orders').update({ status: 'failed', error: message, updated_at: new Date().toISOString() }).eq('id', kitOrderId);
    if (k.order_id) await db().from('fulfilments').update({ status: 'failed', error: message }).eq('order_id', k.order_id).eq('supplier', KIT_SUPPLIER);
  };
  try {
    if (!o || !a?.line1 || !a.city || !a.state || !a.postal_code) throw new Error('The order has no complete shipping address');
    if (!k.dob || !k.sex) throw new Error('Date of birth or sex missing (already sent, or never collected)');
    const phone = (a.phone ?? '').replace(/[^\d+]/g, '');
    if (!phone) throw new Error('The order has no phone number');
    const { first, last } = splitName(o.shipping_name);
    const street = [a.line1, a.line2].filter(Boolean).join(', ');
    const productId = await productIdFor(k.partner_product);
    const customerId = k.partner_customer_id ?? (await createCustomer({
      email: o.email, firstName: first, lastName: last, dob: String(k.dob), gender: k.sex as 'female' | 'male',
      streetAddress: street, city: a.city, state: a.state, zip: a.postal_code, phoneNumber: phone,
    }));
    await db().from('kit_orders').update({ partner_customer_id: customerId }).eq('id', kitOrderId);
    const partnerOrderId = await createOrder({
      productId, shipToFirstName: first, shipToLastName: last, shipToEmail: o.email, shipToPhoneNumber: phone,
      shipToAddress: street, shipToCity: a.city, shipToState: a.state, shipToZip: a.postal_code,
    });
    const now = new Date().toISOString();
    // The partner now holds the date of birth; we don't keep it.
    await db().from('kit_orders').update({ partner_order_id: partnerOrderId, status: 'submitted', dob: null, error: null, submitted_at: now, updated_at: now }).eq('id', kitOrderId);
    if (k.order_id) {
      await db().from('fulfilments').update({ status: 'submitted', supplier_order_ref: partnerOrderId, error: null, submitted_at: now }).eq('order_id', k.order_id).eq('supplier', KIT_SUPPLIER);
      await db().from('orders').update({ status: 'fulfilling' }).eq('id', k.order_id).eq('status', 'paid');
    }
    return 'placed';
  } catch (err) {
    await fail(err instanceof Error ? err.message : String(err));
    throw err;
  }
}

// Marks a kit as placed by hand in the partner's portal (manual mode): clears the date of birth.
export async function markKitPlacedManually(orderId: string, partnerOrderId: string | null) {
  const now = new Date().toISOString();
  await db().from('kit_orders').update({ status: 'submitted', dob: null, partner_order_id: partnerOrderId, error: null, submitted_at: now, updated_at: now })
    .eq('order_id', orderId).in('status', ['paid', 'failed', 'needs_review']);
}

const LAB_RESULT_KEYS = ['markers', 'labResult', 'labResults', 'results', 'reportDate', 'approvedByClinician'];
export const isLabResultPayload = (b: Record<string, unknown>) => LAB_RESULT_KEYS.some((k) => k in b);

// One Choose Health webhook. Kit shipping (TRANSIT/DELIVERED/RETURNED/FAILURE with the outbound tracking number) and order
// status updates are applied; anything else (sample on its way to the lab, customer records) is acknowledged and dropped.
export async function handlePartnerEvent(raw: Record<string, unknown>) {
  const b = (raw.data && typeof raw.data === 'object' ? raw.data : raw) as Record<string, unknown>;
  if (isLabResultPayload(b)) return 'ignored';
  const orderId = b.orderId ? String(b.orderId) : null;
  if (!orderId) return 'ignored';
  const { data: k } = await db().from('kit_orders').select('id, status, order_id, barcode').eq('partner_order_id', orderId).maybeSingle();
  if (!k || !k.order_id) return 'unknown-order';

  const status = String(b.status ?? '').toUpperCase();
  const trackingNumber = b.trackingNumber ? String(b.trackingNumber) : null;
  const trackingLink = typeof b.trackingLink === 'string' && /^https:\/\//.test(b.trackingLink) ? b.trackingLink : null;
  const barcode = b.barcodeId ? String(b.barcodeId) : null;
  const now = new Date().toISOString();
  if (barcode && !k.barcode) await db().from('kit_orders').update({ barcode, updated_at: now }).eq('id', k.id);

  const { data: f } = await db().from('fulfilments').select('id, status, tracking_number').eq('order_id', k.order_id).eq('supplier', KIT_SUPPLIER).maybeSingle();
  // The sample's return trip has its own tracking number: never let it overwrite the kit's outbound status.
  const outbound = !f?.tracking_number || !trackingNumber || f.tracking_number === trackingNumber;

  if (status === 'TRANSIT' && trackingNumber && outbound && f && f.status !== 'shipped' && f.status !== 'delivered') {
    await db().from('fulfilments').update({ status: 'shipped', carrier: 'USPS', tracking_number: trackingNumber, tracking_url: trackingLink, shipped_at: now, error: null }).eq('id', f.id);
    await db().from('kit_orders').update({ status: 'shipped', updated_at: now }).eq('id', k.id);
    const { data: o } = await db().from('orders').update({ status: 'shipped' }).eq('id', k.order_id).select('order_number, email').maybeSingle();
    if (o) await sendShippedEmail(o.email, o.order_number, 'USPS', trackingLink, trackingNumber).catch((e) => console.error('Kit shipped email failed', e));
    return 'shipped';
  }
  if (status === 'DELIVERED' && outbound && f && f.status === 'shipped') {
    await db().from('fulfilments').update({ status: 'delivered' }).eq('id', f.id);
    await db().from('kit_orders').update({ status: 'delivered', updated_at: now }).eq('id', k.id);
    await db().from('orders').update({ status: 'delivered' }).eq('id', k.order_id).eq('status', 'shipped');
    return 'delivered';
  }
  if ((status === 'RETURNED' || status === 'FAILURE') && outbound && f) {
    const message = `Choose Health reports the kit ${status === 'RETURNED' ? 'was returned to sender' : 'could not be delivered'}: contact the customer.`;
    await db().from('fulfilments').update({ status: 'failed', error: message }).eq('id', f.id);
    await db().from('kit_orders').update({ status: 'returned', error: message, updated_at: now }).eq('id', k.id);
    return 'returned';
  }
  return 'noted';
}
