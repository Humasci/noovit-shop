import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe/server';
import { dbConfigured, stripeConfigured } from '@/lib/config';
import { validateCheckout } from '@/lib/checkout/validate';
import { loadCatalog } from '@/lib/catalog/server';
import { getSettings } from '@/lib/settings';
import { autoDiscountCoupon, autoDiscountFrom } from '@/lib/marketing/auto-discount';
import { REF_COOKIE, activeAffiliateByCode } from '@/lib/affiliates';
import { shopOpenFor } from '@/lib/launch-request';
import { ORDERS_SOON } from '@/lib/launch';
import { db } from '@/lib/db/server';
import { ACCOUNT_COOKIE, CHECKOUT_COOKIE, emailFromSession } from '@/lib/account/session';

async function resolvePriceIds(lookupKeys: string[]) {
  const ids = new Map<string, { id: string; amount: number | null }>();
  for (let i = 0; i < lookupKeys.length; i += 10) {
    const { data } = await stripe().prices.list({ lookup_keys: lookupKeys.slice(i, i + 10), active: true, limit: 10 });
    for (const p of data) if (p.lookup_key) ids.set(p.lookup_key, { id: p.id, amount: p.unit_amount });
  }
  return ids;
}

const CHECKOUT_TTL_SECONDS = 2 * 60 * 60;

export async function POST(req: NextRequest) {
  // Pre-launch only staff and preview-link holders can check out (21 Nov audit).
  if (!shopOpenFor(req)) return NextResponse.json({ error: ORDERS_SOON }, { status: 503 });
  if (!stripeConfigured()) {
    return NextResponse.json({ error: 'Checkout is not set up yet. Please try again soon.' }, { status: 503 });
  }

  const result = validateCheckout(await req.json().catch(() => null), await loadCatalog());
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  const { lines, frequency, ageRestricted } = result;
  const priceIds = await resolvePriceIds(lines.map((l) => l.lookupKey));
  const missing = lines.find((l) => !priceIds.has(l.lookupKey));
  if (missing) {
    console.error(`Stripe price not found for ${missing.lookupKey} — run npm run stripe:sync`);
    return NextResponse.json({ error: `${missing.product.name} is temporarily unavailable.` }, { status: 409 });
  }
  // Never charge a different price from the one shown: Stripe's price must match the catalog (a failed Stripe sync).
  // (Skipped against the local fake Stripe, whose fixtures predate the launch prices: tests/e2e.)
  const stale = process.env.STRIPE_MOCK_PORT ? undefined : lines.find((l) => priceIds.get(l.lookupKey)!.amount !== l.unitAmount);
  if (stale) {
    console.error(`Stripe price for ${stale.lookupKey} is ${priceIds.get(stale.lookupKey)!.amount}, catalog says ${stale.unitAmount}: run Stripe sync`);
    return NextResponse.json({ error: `${stale.product.name} is temporarily unavailable. Please try again shortly.` }, { status: 409 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: frequency ? 'subscription' : 'payment',
    line_items: lines.map((l) => ({ price: priceIds.get(l.lookupKey)!.id, quantity: l.quantity })),
    shipping_address_collection: { allowed_countries: ['US'] },
    // Suppliers (e.g. Supliful) may reject orders without a phone number for the carrier.
    phone_number_collection: { enabled: true },
    allow_promotion_codes: true,
    automatic_tax: { enabled: process.env.STRIPE_TAX_ENABLED === 'true' },
    // Through the account route: it signs the buyer in (this browser only), then shows the success page.
    success_url: `${origin}/api/account/after-checkout?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    metadata: { age_confirmed: String(ageRestricted), auto_renew_consent: String(Boolean(frequency)) },
    // Abandoned-cart recovery: the session expires after 2 hours and Stripe gives us a recovery link.
    consent_collection: { promotions: 'auto' },
    after_expiration: { recovery: { enabled: true, allow_promotion_codes: true } },
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
  };

  // Stripe allows either an applied discount or customer-entered codes, not both.
  const applyDiscount = (discount: Stripe.Checkout.SessionCreateParams.Discount) => {
    params.discounts = [discount];
    delete params.allow_promotion_codes;
    params.after_expiration = { recovery: { enabled: true, allow_promotion_codes: false } };
  };

  // Visitors who came through a partner's share link are credited to that partner, and the partner's
  // code is pre-applied unless the automatic discount gives the customer more.
  const affiliate = dbConfigured() ? await activeAffiliateByCode(req.cookies.get(REF_COOKIE)?.value).catch(() => null) : null;
  if (affiliate) params.metadata!.affiliate_id = affiliate.id;

  const auto = autoDiscountFrom(await getSettings());
  const subtotal = lines.reduce((sum, l) => sum + l.unitAmount * l.quantity, 0);
  const autoApplies = auto && subtotal >= auto.thresholdCents;
  if (affiliate?.stripe_promotion_code_id && !(autoApplies && auto.percent > affiliate.customer_discount_pct)) {
    applyDiscount({ promotion_code: affiliate.stripe_promotion_code_id });
  } else if (autoApplies) {
    try {
      applyDiscount({ coupon: await autoDiscountCoupon(auto.percent) });
    } catch (err) {
      console.error('Automatic discount unavailable', err);
    }
  }

  if (frequency) {
    params.subscription_data = { metadata: { frequency_days: String(frequency), ...(affiliate ? { affiliate_id: affiliate.id } : {}) } };
    params.custom_text = {
      submit: {
        message: `Your subscription renews automatically every ${frequency} days at the price shown until you cancel. Cancel anytime from "My Account" at noovit.com.`,
      },
    };
  } else {
    params.customer_creation = 'always';
  }

  // Signed-in customers (account session): the order joins their account. With a Stripe customer on file Checkout
  // fills in their email (and saved card/address where Stripe can); address changes made at checkout are saved back.
  const signedIn = dbConfigured() ? emailFromSession(req.cookies.get(ACCOUNT_COOKIE)?.value) : null;
  if (signedIn) {
    const { data: cust } = await db().from('customers').select('stripe_customer_id').eq('email', signedIn).maybeSingle();
    if (cust?.stripe_customer_id) {
      params.customer = cust.stripe_customer_id;
      params.customer_update = { shipping: 'auto', name: 'auto' };
      delete params.customer_creation;
    } else {
      params.customer_email = signedIn;
    }
  }

  try {
    let session: Stripe.Checkout.Session;
    // Create the session; if Stripe rejects the marketing-consent / cart-recovery options (a live account that has not
    // yet accepted Stripe's promotional-emails terms: Dashboard → Settings → Checkout), retry without them so a
    // customer can still pay. Abandoned-cart emails and the marketing tick box switch on once the terms are accepted.
    const create = async () => {
      try {
        return await stripe().checkout.sessions.create(params);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!/consent_collection|after_expiration/.test(msg)) throw err;
        console.error('Stripe consent/recovery options rejected; retrying without them (accept the terms in Stripe → Settings → Checkout)', msg);
        delete params.consent_collection;
        delete params.after_expiration;
        return await stripe().checkout.sessions.create(params);
      }
    };
    try {
      session = await create();
    } catch (err) {
      // A partner's promo code that was deactivated or used up in Stripe must not block checkout: retry without it.
      if (!params.discounts?.some((d) => d.promotion_code)) throw err;
      console.error('Partner promo code rejected; retrying without it', err);
      delete params.discounts;
      params.allow_promotion_codes = true;
      session = await create();
    }
    const res = NextResponse.json({ url: session.url });
    res.cookies.set(CHECKOUT_COOKIE, session.id, { httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax', path: '/api/account', maxAge: CHECKOUT_TTL_SECONDS + 3600 });
    return res;
  } catch (err) {
    console.error('Checkout session failed', err);
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 502 });
  }
}
