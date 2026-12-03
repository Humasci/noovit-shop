'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import { useStoreConfig } from '@/components/store/StoreConfig';
import { TestsWaitlist } from '@/components/tests/TestsWaitlist';
import { US_STATES } from '@/lib/kits/config';
import type { KitAddon } from '@/lib/kits/bundle';

// Kit page buy box (3 Dec 2026): the order form once kits are on sale, otherwise the waiting list. The lab needs date of
// birth and sex (for reference ranges) and the ship-to state (some states can't be served). No analytics events here:
// kit pages are health pages (lib/tests isSensitivePath).
export function KitOrder({ kit, name, price, sex, excluded, addon }: { kit: string; name: string; price?: number; sex?: 'female' | 'male'; excluded: string[]; addon?: KitAddon | null }) {
  const { kitsOpen } = useStoreConfig();
  const [busy, setBusy] = useState(false);
  if (!kitsOpen || !price) return <TestsWaitlist kit={kit} />;

  return (
    <form
      className="mt-6 max-w-md rounded-3xl border border-[var(--color-line)] bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,33,61,0.18)]"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        const res = await fetch('/api/kits/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kit, dob: f.get('dob'), sex: sex ?? f.get('sex'), state: f.get('state'), consent: f.get('consent') === 'on', addon: f.get('addon') === 'on' ? addon?.slug : undefined }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
          setBusy(false);
          return void toast.error(data.error || 'Something went wrong. Please try again.');
        }
        window.location.href = data.url;
      }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-lg text-[var(--color-navy)]">{name}</p>
        <p className="text-2xl font-semibold tabular-nums text-[var(--color-navy)]">${price}</p>
      </div>
      <p className="mt-1 text-xs text-[var(--color-muted)]">Launch price. Free shipping both ways, lab analysis and clinician review included.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">
          Date of birth
          <input name="dob" type="date" required min="1900-01-01" className="rounded-xl border border-[var(--color-line)] px-3 py-2.5 text-sm font-normal text-[var(--color-ink)]" />
        </label>
        {sex ? (
          <p className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">
            Test for
            <span className="rounded-xl bg-[var(--color-soft)] px-3 py-2.5 text-sm font-normal text-[var(--color-ink)]">{sex === 'female' ? 'Women' : 'Men'}</span>
          </p>
        ) : (
          <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">
            Sex (for the lab&apos;s reference ranges)
            <select name="sex" required defaultValue="" className="rounded-xl border border-[var(--color-line)] px-3 py-2.5 text-sm font-normal text-[var(--color-ink)]">
              <option value="" disabled>Choose</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </label>
        )}
        <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)] sm:col-span-2">
          Ship to (US state)
          <select name="state" required defaultValue="" className="rounded-xl border border-[var(--color-line)] px-3 py-2.5 text-sm font-normal text-[var(--color-ink)]">
            <option value="" disabled>Choose your state</option>
            {US_STATES.map(([code, label]) => (
              <option key={code} value={code} disabled={excluded.includes(code)}>{label}{excluded.includes(code) ? ' (not available yet)' : ''}</option>
            ))}
          </select>
        </label>
      </div>

      {addon && (
        <label className="mt-4 flex items-start gap-3 rounded-2xl bg-[var(--color-soft)] p-3 text-sm" data-testid="kit-addon">
          <input name="addon" type="checkbox" className="mt-1" />
          <span>
            <b>Add {addon.name}</b> (1 bottle) for <b>${addon.price}</b> <span className="text-[var(--color-muted)] line-through">${addon.regular}</span>
            <span className="block text-xs text-[var(--color-muted)]">Test-and-supplement price. Two packages: the kit comes from our lab partner, the supplement from our supplement partner, so they arrive separately, often a few days apart.</span>
          </span>
        </label>
      )}

      <label className="mt-4 flex items-start gap-2 text-xs text-[var(--color-ink)]/80">
        <input name="consent" type="checkbox" required className="mt-0.5" />
        <span>
          I&apos;m 18 or over. I understand this is a wellness screen, not a diagnosis, and that my details are shared with our lab partner (Choose Health) and its clinicians to process the test. Results stay with the lab. See our{' '}
          <Link href="/policies/privacy" className="underline">privacy policy</Link>.
        </span>
      </label>

      <button disabled={busy} className="btn btn-primary mt-4 w-full justify-center disabled:opacity-60">{busy ? 'Opening secure checkout…' : `Order kit · $${price}`}</button>
      <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-[var(--color-muted)]"><Lock className="h-3 w-3" aria-hidden /> Secure checkout by Stripe. Not available in {excluded.join(', ')}.</p>
    </form>
  );
}

// "Coming soon" until kits are on sale (client-side, like the buy box, so staff previews see the live state).
export function KitBadge({ forSale }: { forSale: boolean }) {
  const { kitsOpen } = useStoreConfig();
  const open = kitsOpen && forSale;
  return <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-navy)]">{open ? 'Available now' : 'Coming soon'}</span>;
}

export function KitLabNote({ forSale, pets }: { forSale: boolean; pets?: boolean }) {
  const { kitsOpen } = useStoreConfig();
  if (pets) return <p className="mt-6 max-w-xl text-[var(--color-ink)]/80">We&apos;re finalizing our testing partners. Join the list and we&apos;ll email you when it&apos;s ready.</p>;
  if (kitsOpen && forSale) return <p className="mt-6 max-w-xl text-[var(--color-ink)]/80">Collected at home, analyzed by a CLIA-certified, CAP-accredited US lab, with results online usually 3–5 business days after the lab receives your sample.</p>;
  return <p className="mt-6 max-w-xl text-[var(--color-ink)]/80">Analyzed by a CLIA-certified, CAP-accredited US lab partner. Join the list and we&apos;ll email you the day this kit opens.</p>;
}
