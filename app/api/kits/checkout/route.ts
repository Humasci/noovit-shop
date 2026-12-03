import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe/server';
import { db } from '@/lib/db/server';
import { dbConfigured, stripeConfigured } from '@/lib/config';
import { shopOpenFor } from '@/lib/launch-request';
import { findKit, kitForSale } from '@/lib/tests';
import { kitsEnabled, kitExcludedStates, ageOn, US_STATES } from '@/lib/kits/config';
import { ACCOUNT_COOKIE, CHECKOUT_COOKIE, emailFromSession } from '@/lib/account/session';
import { testPath } from '@/lib/urls';
import { loadCatalog } from '@/lib/catalog/server';
import { kitAddon } from '@/lib/kits/bundle';

const CHECKOUT_TTL_SECONDS = 2 * 60 * 60;
const STATES = new Set(US_STATES.map(([code]) => code));

// Starts Stripe Checkout for one at-home test kit (3 Dec 2026). The lab partner needs the customer's date of birth and
// sex, so they are collected on the kit page and kept in our database (kit_orders) until the partner has the order;
// they are never sent to Stripe or to analytics.
export async function POST(req: NextRequest) {
  if (!kitsEnabled() || !shopOpenFor(req)) return NextResponse.json({ error: 'At-home tests open soon. Join the list and we’ll email you.' }, { status: 503 });
  if (!stripeConfigured() || !dbConfigured()) return NextResponse.json({ error: 'Checkout is not set up yet. Please try again soon.' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kit = findKit(String(body?.kit ?? ''));
  if (!kitForSale(kit)) return NextResponse.json({ error: 'This test isn’t available to order yet.' }, { status: 404 });

  const dob = String(body?.dob ?? '');
  const age = ageOn(dob);
  if (age === null || age > 110) return NextResponse.json({ error: 'Please enter a valid date of birth.' }, { status: 400 });
  if (age < 18) return NextResponse.json({ error: 'At-home tests are for adults 18 and over.' }, { status: 400 });

  const sex = String(body?.sex ?? '');
  if (sex !== 'female' && sex !== 'male') return NextResponse.json({ error: 'Please choose the sex the lab should use for your reference ranges.' }, { status: 400 });
  if (kit.sex && kit.sex !== sex) {
    return NextResponse.json({ error: `This test is designed for ${kit.sex === 'female' ? 'women' : 'men'}, so the lab can’t run it for this profile.` }, { status: 400 });
  }

  const state = String(body?.state ?? '').toUpperCase();
  if (!STATES.has(state)) return NextResponse.json({ error: 'Please choose the US state the kit ships to.' }, { status: 400 });
  if (kitExcludedStates().includes(state)) {
    return NextResponse.json({ error: 'Sorry, our lab partner can’t ship at-home tests to this state yet.' }, { status: 400 });
  }
  if (body?.consent !== true) return NextResponse.json({ error: 'Please confirm you’ve read how the test works.' }, { status: 400 });

  const { data: row, error } = await db()
    .from('kit_orders')
    .insert({ kit_slug: kit.slug, partner_product: kit.chooseHealth, dob, sex, state })
    .select('id')
    .single();
  if (error || !row) {
    console.error('Kit order row failed', error);
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 });
  }

  // Optional supplement add-on (lib/kits/bundle.ts): priced here, never from the browser.
  const addon = body?.addon ? kitAddon(kit.slug, await loadCatalog()) : null;
  if (body?.addon && (!addon || addon.slug !== body.addon)) {
    await db().from('kit_orders').delete().eq('id', row.id);
    return NextResponse.json({ error: 'That add-on isn\u2019t available. Please reload the page.' }, { status: 400 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    line_items: [
      { quantity: 1, price_data: { currency: 'usd', unit_amount: kit.price * 100, product_data: { name: `${kit.name} (at-home test kit)` } } },
      ...(addon ? [{ quantity: 1, price_data: { currency: 'usd', unit_amount: Math.round(addon.price * 100), product_data: { name: `${addon.name} (1 bottle, test bundle price)` } } }] : []),
    ],
    shipping_address_collection: { allowed_countries: ['US'] },
    phone_number_collection: { enabled: true }, // the lab partner needs it for shipping and support
    customer_creation: 'always',
    success_url: `${origin}/api/account/after-checkout?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${testPath(kit.slug)}`,
    metadata: { kind: 'kit', kit: kit.slug, kit_order: row.id, age_confirmed: 'true', ...(addon ? { addon: addon.slug } : {}) },
    payment_intent_data: { description: 'Noovit at-home test kit' }, // never the test name on card statements or receipts' summary
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
  };
  const signedIn = emailFromSession(req.cookies.get(ACCOUNT_COOKIE)?.value);
  if (signedIn) {
    const { data: cust } = await db().from('customers').select('stripe_customer_id').eq('email', signedIn).maybeSingle();
    if (cust?.stripe_customer_id) {
      params.customer = cust.stripe_customer_id;
      params.customer_update = { shipping: 'auto', name: 'auto' };
      delete params.customer_creation;
    } else params.customer_email = signedIn;
  }

  try {
    const session = await stripe().checkout.sessions.create(params);
    await db().from('kit_orders').update({ checkout_session_id: session.id }).eq('id', row.id);
    const res = NextResponse.json({ url: session.url });
    res.cookies.set(CHECKOUT_COOKIE, session.id, { httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax', path: '/api/account', maxAge: CHECKOUT_TTL_SECONDS + 3600 });
    return res;
  } catch (err) {
    console.error('Kit checkout session failed', err);
    await db().from('kit_orders').delete().eq('id', row.id);
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 });
  }
}
