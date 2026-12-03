import Link from 'next/link';
import type { Metadata } from 'next';
import { CheckCircle2 } from 'lucide-react';
import { stripe } from '@/lib/stripe/server';
import { stripeConfigured } from '@/lib/config';
import { formatPrice } from '@/lib/utils/format';
import { ClearCart } from '@/components/cart/ClearCart';
import { PurchaseTracker } from '@/components/analytics/PurchaseTracker';
import { CustomerReviewsOptIn } from '@/components/analytics/CustomerReviewsOptIn';
import { getSettings } from '@/lib/settings';
import { accountEmail } from '@/lib/account/session';

export const metadata: Metadata = { title: 'Order confirmed | Noovit', robots: { index: false } };

async function loadSession(id: string | undefined) {
  if (!id || !stripeConfigured()) return null;
  try {
    const session = await stripe().checkout.sessions.retrieve(id, { expand: ['line_items.data.price'] });
    return session.status === 'complete' ? session : null;
  } catch {
    return null;
  }
}

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const session = await loadSession((await searchParams).session_id);

  if (!session) {
    return (
      <div className="container max-w-xl px-6 py-24 text-center">
        <h1 className="text-3xl">We couldn&apos;t find that order</h1>
        <p className="mt-3 text-[var(--color-muted)]">If you completed a payment, check your email for a confirmation.</p>
        <Link href="/shop" className="btn btn-primary mt-8">Back to Shop</Link>
      </div>
    );
  }

  const firstName = session.customer_details?.name?.split(' ')[0];
  // Signed in by /api/account/after-checkout (this browser started the checkout), or already signed in as the buyer.
  const signedIn = (await accountEmail()) === session.customer_details?.email?.trim().toLowerCase();
  const { gcr_merchant_id } = await getSettings();
  // Test kits are health purchases: never reported to analytics or ad tags, or to Google Customer Reviews
  // (FTC Health Breach Notification Rule), and the page explains the next steps instead.
  const kit = session.metadata?.kind === 'kit';

  return (
    <div className="container max-w-2xl px-6 py-20">
      <ClearCart />
      {!kit && gcr_merchant_id && session.customer_details?.email && (
        <CustomerReviewsOptIn merchantId={gcr_merchant_id} orderId={session.id} email={session.customer_details.email} />
      )}
      {!kit && <PurchaseTracker
        transactionId={session.id}
        value={(session.amount_total ?? 0) / 100}
        items={(session.line_items?.data ?? []).map((li) => ({
          id: li.price?.metadata?.slug ?? li.id,
          name: li.description ?? '',
          price: (li.price?.unit_amount ?? 0) / 100,
          quantity: li.quantity ?? 1,
        }))}
      />}
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[var(--color-green)]" />
        <h1 className="mt-4 text-4xl">Thank you{firstName ? `, ${firstName}` : ''}!</h1>
        <p className="mt-3 text-[var(--color-muted)]">
          Your order is confirmed. We&apos;ve sent a receipt to <b>{session.customer_details?.email}</b> and will email tracking as soon as it ships.
        </p>
        {kit && (
          <p className="mx-auto mt-4 max-w-lg text-sm text-[var(--color-ink)]/80" data-testid="kit-next-steps">
            Your test kit ships from our lab partner in plain packaging. When it arrives, register it with the code in the box, collect your sample and post it back the same day. Your results go to the lab&apos;s secure results page; we never see them.
            {session.metadata?.addon && (
              <span className="mt-2 block" data-testid="kit-separate">
                Your supplement ships separately from our supplement partner, so expect two packages, often a few days apart. You&apos;ll get tracking for each.
              </span>
            )}
          </p>
        )}
      </div>

      <div className="mt-10 rounded-3xl bg-[var(--color-soft)] p-8">
        <ul className="divide-y divide-[var(--color-line)]">
          {session.line_items?.data.map((li) => (
            <li key={li.id} className="flex justify-between gap-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{li.description}</span> × {li.quantity}
              </span>
              <span>{formatPrice(li.amount_total / 100)}</span>
            </li>
          ))}
        </ul>
        {(session.total_details?.amount_discount ?? 0) > 0 && (
          <div className="mt-3 flex justify-between text-sm">
            <span>Discount</span>
            <span>−{formatPrice(session.total_details!.amount_discount / 100)}</span>
          </div>
        )}
        {(session.total_details?.amount_tax ?? 0) > 0 && (
          <div className="mt-3 flex justify-between text-sm">
            <span>Tax</span>
            <span>{formatPrice(session.total_details!.amount_tax / 100)}</span>
          </div>
        )}
        <div className="mt-4 flex justify-between border-t border-[var(--color-line)] pt-4 text-lg font-bold">
          <span>Total paid</span>
          <span>{formatPrice((session.amount_total ?? 0) / 100)}</span>
        </div>
        {session.mode === 'subscription' && (
          <p className="mt-4 text-sm text-[var(--color-muted)]">
            Your subscription is active. Manage or cancel anytime from{' '}
            <Link href="/account" className="font-semibold text-[var(--color-accent)] underline">My Account</Link>.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-3xl border border-[var(--color-line)] p-6 text-center" data-testid="success-account">
        {signedIn ? (
          <>
            <p className="font-semibold">Your account is ready.</p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">Follow this order, see tracking{session.mode === 'subscription' ? ', and skip, pause or change your subscription' : ''} in My Account. No password needed.</p>
            <Link href="/account/orders" className="btn btn-primary mt-4">View my order</Link>
          </>
        ) : (
          <p className="text-sm text-[var(--color-muted)]">Track this order any time in <Link href="/account" className="font-semibold text-[var(--color-navy)] underline">My Account</Link>: sign in with this email, no password. Your confirmation email has a direct link too.</p>
        )}
      </div>

      <div className="mt-10 text-center">
        <Link href="/shop" className="btn btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
