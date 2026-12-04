import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import Link from 'next/link';
import { Check, ArrowRight, PawPrint } from 'lucide-react';
import { CommunitySection, FAQSection, NewsletterSection, SubscriptionPerks } from '@/components/sections/Sections';
import { ProductImage } from '@/components/product/ProductImage';
import { findProduct } from '@/data/products';
import { getStoreProducts } from '@/lib/catalog/server';
import { getContent, lines, safeLink } from '@/lib/content';
import { JsonLd } from '@/components/seo/JsonLd';
import { GENERAL_FAQS, IMAGES, PET_IMAGES } from '@/data/content';
import { brandify } from '@/components/brand/Brand';
import { AskButton } from '@/components/advisor/AskButton';
import { advisorEnabled } from '@/lib/advisor';
import { organizationLd, websiteLd } from '@/lib/structured-data';

// Shop by concern: one tile per core product, tinted by its colour. Hidden products drop out automatically.
const GOAL_TILES: { label: string; line: string; slug: string; href: string }[] = [
  { label: 'Hips & joints', line: 'Comfortable, active days', slug: 'dog-hip-joint-chews', href: '/goals/joints-mobility' },
  { label: 'Calm', line: 'Storms, travel, time alone', slug: 'dog-calming-chews', href: '/goals/calm' },
  { label: 'Digestion', line: 'Gut balance for dogs and cats', slug: 'dog-probiotic-chews', href: '/goals/digestion-gut-health' },
  { label: 'Skin & coat', line: 'Comfort and shine', slug: 'dog-skin-coat-chews', href: '/goals/skin-coat' },
  { label: 'Hairballs', line: 'Easier for cats', slug: 'cat-hairball-chews', href: '/goals/hairballs' },
  { label: 'Cat digestion', line: 'Sprinkle-on powder', slug: 'cat-probiotic-powder', href: '/goals/digestion-gut-health' },
];

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function HomePage() {
  // Homepage order: hero · shop by concern · subscribe & save · quiz · community · vet note · FAQ · newsletter.
  const [products, content] = await Promise.all([getStoreProducts(), getContent()]);
  const tiles = GOAL_TILES.map((t) => ({ ...t, product: findProduct(products, t.slug) })).filter((t) => t.product && t.product.status !== 'hidden').slice(0, 4);
  const ask = advisorEnabled();

  return (
    <>
      <JsonLd data={[organizationLd, websiteLd]} />
      <section className="relative overflow-hidden bg-[var(--sage)]">
        <div className="container grid items-center gap-2 px-6 md:grid-cols-[1fr_1fr] md:gap-6">
          <div className="relative z-10 pt-14 md:py-24">
            {content.hero_badge && <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-navy)]/70">{brandify(content.hero_badge)}</p>}
            <h1 className="text-balance text-[2.55rem] leading-[1.04] text-[var(--color-navy)] md:text-[3.2rem] xl:text-[3.83rem]">{brandify(content.hero_headline)}</h1>
            {content.hero_subheadline && <p className="mt-6 max-w-lg text-lg text-[var(--color-ink)]/80 md:text-xl">{brandify(content.hero_subheadline)}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={safeLink(content.hero_cta_link) || '/shop'} className="btn btn-primary">{content.hero_cta_label || 'Shop Now'}</Link>
              {ask ? <AskButton label="Ask our AI advisor" className="btn-outline bg-white/60" /> : <Link href="/quiz" className="btn btn-outline bg-white/60">Take the quiz</Link>}
            </div>
            <ul className="mt-8 flex flex-col gap-2 text-sm text-[var(--color-ink)]/75 sm:flex-row sm:gap-6">
              {lines(content.hero_bullets, 3).map((b) => (
                <li key={b} className="flex items-center gap-2"><Check className="h-4 w-4 text-[var(--color-navy)]" /> {brandify(b)}</li>
              ))}
            </ul>
          </div>
          <Link href="/shop" aria-label="Shop Pawsvit" className="block pb-10 md:py-14">
            <img src={content.hero_image || IMAGES.hero} alt="A woman relaxing on a sofa with her dog" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-[0_20px_40px_-24px_rgba(27,58,52,0.35)]" />
          </Link>
        </div>
      </section>

      {tiles.length > 0 && (
        <section className="section">
          <div className="container px-6">
            <div className="mb-10 flex items-end justify-between gap-4">
              <h2 className="text-4xl md:text-5xl">Shop by concern</h2>
              <Link href="/shop" className="hidden items-center gap-1 text-sm font-semibold text-[var(--color-navy)] hover:underline sm:inline-flex">Shop all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {tiles.map((t) => (
                <Link key={t.label} href={t.href} className="group relative flex flex-col overflow-hidden rounded-3xl bg-[var(--studio)] p-5">
                  <p className="font-display text-xl text-[var(--color-navy)] md:text-2xl">{t.label}</p>
                  <p className="mt-1 text-sm text-[var(--color-ink)]/70">{t.line}</p>
                  <ProductImage product={t.product!} sizes="(min-width: 1024px) 20vw, 45vw" className="mx-auto mt-1 aspect-square w-[80%] transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-navy)]">{t.product!.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <SubscriptionPerks />

      {/* Quiz */}
      <section className="section">
        <div className="container grid items-center gap-10 px-6 md:grid-cols-2 md:gap-16">
          <img src={PET_IMAGES.family} alt="A woman playing with her dog and cat" className="aspect-[4/3] w-full rounded-3xl object-cover" loading="lazy" />
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">Not sure where to start?</p>
            <h2 className="text-4xl md:text-5xl">Built around your pet.</h2>
            <p className="mt-4 max-w-lg text-lg text-[var(--color-muted)]">
              Tell us your pet&apos;s species, size, age and what you&apos;d like to support, and we&apos;ll suggest up to three products with the reasons why. Two minutes, no sign-up needed.
            </p>
            <ul className="mt-6 grid gap-2 text-sm font-semibold sm:grid-cols-2">
              {['Matched to your pet', 'Dosed by weight', 'Vet check-in reminder', 'Change or cancel anytime'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" /> {t}</li>
              ))}
            </ul>
            <Link href="/quiz" className="btn btn-primary mt-8">Take the quiz</Link>
          </div>
        </div>
      </section>

      <CommunitySection />

      {/* Vet note: honest, no claim that a vet has reviewed anything until one has. */}
      <section className="pb-4">
        <div className="container px-6">
          <div className="grid overflow-hidden rounded-3xl bg-[var(--color-warm-soft)] md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 md:p-12">
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-warm-dark)]">
                <PawPrint className="h-4 w-4" /> Your vet knows best
              </p>
              <h2 className="text-3xl md:text-4xl">Supplements support. Vets diagnose.</h2>
              <p className="mt-3 text-[var(--color-muted)]">Our products support everyday wellness. They don&apos;t replace veterinary care. If your pet has a health condition, takes medication, or you see a change in appetite, energy or behavior, talk to your vet first.</p>
              <Link href="/faq" className="btn mt-6 self-start bg-[var(--color-warm)] text-[var(--color-navy)] hover:brightness-95">Read the FAQ</Link>
            </div>
            <img src={PET_IMAGES.vet} alt="A vet holding a small fluffy dog" className="h-56 w-full object-cover md:h-full" loading="lazy" />
          </div>
        </div>
      </section>

      <FAQSection faqs={GENERAL_FAQS.slice(0, 5)} />
      <NewsletterSection offer={Boolean((await getSettings()).newsletter_code)} />
    </>
  );
}
