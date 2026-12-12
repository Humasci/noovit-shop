'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Award, FlaskConical, GraduationCap, MapPin, ShieldCheck, ChevronDown, BadgeCheck, Mail, PackageCheck, BadgePercent, SlidersHorizontal, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { FAQ, Review } from '@/types';
import { IMAGES, SUBSCRIPTION_PERKS } from '@/data/content';
import { Stars } from '@/components/ui/Stars';
import { SocialLinks } from '@/components/layout/Footer';
import { brandify } from '@/components/brand/Brand';
import { trackSignup } from '@/lib/analytics';
import { productPath } from '@/lib/urls';

export function SectionHeading({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: string; sub?: string; center?: boolean }) {
  return (
    <div className={`mb-10 ${center ? 'mx-auto max-w-2xl text-center' : ''}`}>
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-accent)]">{brandify(eyebrow)}</p>}
      <h2 className="text-balance text-3xl md:text-4xl">{brandify(title)}</h2>
      {sub && <p className="mt-3 text-[var(--color-muted)]">{brandify(sub)}</p>}
    </div>
  );
}

export const TRUST_ITEMS = [
  // Only claims we can prove today. Add "Third-party tested" / "GMP" / "Made in the USA" back once Supliful's
  // certificates and COAs are on file (docs/TODO.md), ideally linking to them.
  { icon: GraduationCap, label: 'Evidence Graded' },
  { icon: Award, label: 'Every Dose Clearly Labeled' },
  { icon: FlaskConical, label: 'Every Ingredient Listed' },
  { icon: MapPin, label: 'Free US Shipping' },
  { icon: ShieldCheck, label: '90-Day First-Bottle Guarantee' },
];

export function TrustSection() {
  return (
    <section className="section bg-[var(--color-soft)]">
      <div className="container px-6">
        <SectionHeading
          eyebrow="Why Noovit"
          title="Quality you can check, not just trust"
          sub="Every ingredient graded against published research, every amount on the label, and no proprietary blends."
        />
        {/* Open row (minimal direction): icons and labels, thin dividers, no cards. */}
        <div className="grid grid-cols-2 gap-y-8 md:grid-cols-5 md:divide-x md:divide-[var(--color-line)]">
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center px-4 text-center">
              <Icon className="mb-3 h-8 w-8 text-[var(--color-accent)]" strokeWidth={1.25} />
              <p className="text-sm font-semibold text-[var(--color-navy)]">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/shop" className="btn btn-primary">Shop All</Link>
        </div>
      </div>
    </section>
  );
}

// Real, approved reviews only (see lib/reviews.ts); renders nothing until there are some.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ReviewsSection({ title = 'What customers say', reviews, placeholder = false }: { title?: string; reviews: Review[]; placeholder?: boolean }) {
  if (!reviews.length) return null;
  return (
    <section className="section">
      <div className="container px-6">
        <SectionHeading eyebrow="Reviews" title={title} />
        {/* Owner (18 Nov): no orange note. Example reviews still disappear when Settings → Show placeholders is "off". */}
        <div className="no-scrollbar -mx-6 flex snap-x gap-5 overflow-x-auto px-6 pb-2">
          {reviews.map((r) => {
            return (
              <article key={r.id} className="w-80 shrink-0 snap-start rounded-2xl border border-[var(--color-line)] p-6">
                <Stars rating={r.rating} />
                <h3 className="mt-3 text-base">{brandify(r.title)}</h3>
                <p className="mt-2 text-sm text-[var(--color-muted)]">{brandify(r.body)}</p>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span>
                    <span className="font-bold">{r.name}</span>
                    {r.verified && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-[var(--color-green)]">
                        <BadgeCheck className="h-3.5 w-3.5" /> Verified Buyer
                      </span>
                    )}
                  </span>
                  <Link href={productPath(r.productSlug)} className="text-xs font-bold text-[var(--color-accent)]">
                    View Product
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn btn-primary">Shop All</Link>
          <Link href="/reviews#write" className="btn btn-outline">Leave a Review</Link>
        </div>
      </div>
    </section>
  );
}

export function FAQSection({ faqs, title = 'Frequently asked questions', showButtons = true }: { faqs: FAQ[]; title?: string; showButtons?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <section className="section">
      <div className="container max-w-3xl px-6">
        <SectionHeading eyebrow="FAQ" title={title} />
        <div className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-bold"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                aria-controls={`${id}-${i}`}
              >
                <span>{brandify(f.q)}</span>
                <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <p id={`${id}-${i}`} hidden={open !== i} className="animate-slide-in pb-5 text-[var(--color-muted)]">{brandify(f.a)}</p>
            </div>
          ))}
        </div>
        {showButtons && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn btn-primary">Contact Us</Link>
            <Link href="/faq" className="btn btn-outline">Product FAQs</Link>
          </div>
        )}
      </div>
    </section>
  );
}

// Alt text for IMAGES.community, in the same order (12 Dec audit: they had none).
const COMMUNITY_ALT = ['A woman training with dumbbells in a gym', 'A man running in the rain', 'A woman running along a frozen river', 'A man running on a track at sunset', 'A runner on a mountain road at dusk'];

export function CommunitySection({
  images = IMAGES.community,
  handle = '@noovit',
  title = 'Join the Noovit community',
}: {
  images?: string[];
  handle?: string;
  title?: string;
}) {
  return (
    <section className="section bg-[var(--color-soft)]">
      <div className="container px-6">
        <SectionHeading eyebrow={handle} title={title} sub="Tag us to be featured." />
        <div className="no-scrollbar -mx-6 flex snap-x gap-4 overflow-x-auto px-6">
          {images.map((src, i) => (
            <div key={i} className="aspect-square w-44 shrink-0 snap-start overflow-hidden rounded-2xl md:w-auto md:flex-1">
              <img src={src} alt={COMMUNITY_ALT[i] ?? 'People training outdoors and in the gym'} className="h-full w-full object-cover" loading="lazy" decoding="async" width={600} height={600} />
            </div>
          ))}
        </div>
        <SocialLinks className="mt-8 justify-center text-[var(--color-navy)]" />
      </div>
    </section>
  );
}

export function NewsletterSection({ offer = false }: { offer?: boolean }) {
  const [email, setEmail] = useState('');
  return (
    <section className="section">
      <div className="container px-6">
        <div className="grid overflow-hidden rounded-3xl bg-[var(--color-navy)] text-white md:grid-cols-2">
          <div className="p-10 md:px-14 md:py-[66px]">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-accent-light)]">Newsletter</p>
            <h2 className="text-3xl text-white md:text-4xl">{offer ? '10% off your first order' : 'Evidence, not hype, in your inbox'}</h2>
            <p className="mt-3 text-white/70">Sign up for nutrition tips, early access to launches, and member-only offers.</p>
            <form
              className="mt-6 flex flex-col gap-3 sm:flex-row"
              onSubmit={async (e) => {
                e.preventDefault();
                const company = String(new FormData(e.currentTarget).get('company') ?? '');
                const res = await fetch('/api/newsletter', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email, company }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) return void toast.error(data.error || 'Something went wrong. Please try again.');
                toast.success(data.message);
                trackSignup('newsletter_section');
                localStorage.setItem('noovit-subscribed', '1');
                setEmail('');
              }}
            >
              <div className="flex flex-1 items-center gap-2 rounded bg-white px-4 focus-within:ring-2 focus-within:ring-[var(--color-accent)]">
                <Mail className="h-4 w-4 text-[var(--color-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  aria-label="Email address"
                  autoComplete="email"
                  className="w-full bg-transparent py-3 text-[var(--color-ink)] focus:outline-none"
                />
              </div>
              <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <button className="btn bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dark)]">{offer ? 'Get 10% Off' : 'Sign up'}</button>
            </form>
          </div>
          {/* Absolutely positioned, so the photo fills the text's height instead of stretching the block (owner: shorter). */}
          <div className="relative hidden md:block">
            <img src={IMAGES.sport} alt="A sprinter on a track in golden light" className="absolute inset-0 h-full w-full object-cover object-[center_30%]" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}

// Never run out · save on every delivery · full control · better results (same order as SUBSCRIPTION_PERKS).
const PERK_ICONS = [PackageCheck, BadgePercent, SlidersHorizontal, TrendingUp];

export function SubscriptionPerks() {
  return (
    <section className="section">
      <div className="container px-6">
        <SectionHeading eyebrow="Subscribe & Save" title="Stay consistent. Save every month." sub="Change or cancel anytime." />
        {/* Open row with icons (minimal direction), no photo cards. */}
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {SUBSCRIPTION_PERKS.map((p, i) => {
            const Icon = PERK_ICONS[i % PERK_ICONS.length];
            return (
              <div key={p.title} className="border-t border-[var(--color-line)] pt-5">
                <Icon className="h-6 w-6 text-[var(--color-accent)]" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-3 text-lg">{p.title}</h3>
                <p className="mt-1 text-sm text-[var(--color-muted)]">{p.text}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-10 text-center">
          <Link href="/shop" className="btn btn-primary">Start Your Journey</Link>
        </div>
      </div>
    </section>
  );
}
