import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Droplet, Flower2, Activity, HeartPulse, Brain, User, PawPrint, FlaskConical, ShieldCheck } from 'lucide-react';
import { TEST_CATEGORY_LIST, TEST_KITS, kitSummary, type TestCategoryId } from '@/lib/tests';
import { TestsWaitlist } from '@/components/tests/TestsWaitlist';
import { KitCard } from '@/components/tests/KitCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageLd } from '@/lib/structured-data';
import { MosaicField } from '@/components/brand/MosaicField';
import { existsSync } from 'fs';
import path from 'path';

// Hero photo: the owner's kit-box photo (30 Nov; was the 21 Nov render hero-kits.jpg). Shown when the file exists.
const HERO = '/images/tests/hero-kits-2026-11.jpg';
const hasHero = () => existsSync(path.join(process.cwd(), 'public', HERO));

export const metadata: Metadata = {
  title: 'At-Home Health Tests: Iron, Hormones, Thyroid | Noovit',
  description: 'At-home test kits are coming: iron and nutrients, perimenopause hormones, thyroid, cholesterol, A1c, cortisol and more. Join the waitlist.',
  alternates: { canonical: '/at-home-tests' },
};

const ICONS: Record<TestCategoryId, typeof Droplet> = { nutrients: Droplet, womens: Flower2, thyroid: Activity, heart: HeartPulse, organs: FlaskConical, stress: Brain, mens: User, sexual: ShieldCheck, pets: PawPrint };

// Human kits only, grouped by category (owner, 21 Nov). Pet kits live on /pets; a link at the end points there.
const HUMAN = TEST_KITS.filter((k) => !k.pets);
const GROUPS = TEST_CATEGORY_LIST.filter((c) => c.id !== 'pets').map((c) => ({ ...c, kits: HUMAN.filter((k) => k.category === c.id) })).filter((g) => g.kits.length);

export default function TestsPage() {
  return (
    <>
      <JsonLd data={pageLd({ path: '/at-home-tests', name: 'At-home health tests', description: metadata.description ?? undefined, crumbs: [['At-home tests', '/at-home-tests']], items: HUMAN.map((k) => ({ name: k.name, path: `/at-home-tests/${k.slug}` })) })} />
      <section className="relative overflow-hidden bg-[var(--studio)]">
        {/* mosaic tiles breaking out of the top-right corner (brand cross tiles) */}
        {!hasHero() && <MosaicField cols={20} rows={12} tile={16} gap={4} anchor="top-right" maxOpacity={0.75} className="pointer-events-none absolute right-0 top-0 hidden md:block" />}
        <div className={`container relative grid gap-10 px-6 py-14 md:py-20 ${hasHero() ? 'lg:grid-cols-[1fr_1.15fr] lg:items-center' : ''}`}>
          <div>
            <nav className="mb-4 text-xs text-[var(--color-muted)]">
              <Link href="/">Home</Link> / <span className="text-[var(--color-ink)]">At-home tests</span>
            </nav>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-navy)]/70">Coming soon</p>
            <h1 className="mt-3 max-w-2xl text-balance text-4xl text-[var(--color-navy)] md:text-5xl">At-home health tests</h1>
            <p className="mt-4 max-w-xl text-lg text-[var(--color-ink)]/80">
              Know your numbers, then choose what helps. Simple kits you collect at home. We’re choosing a certified US lab partner; details on lab processing and physician review come at launch.
            </p>
            <TestsWaitlist />
          </div>
          {hasHero() && (
            <div className="relative">
              <img src={HERO} alt="Noovit Iron & Nutrient Check test kit box (concept)" width={1600} height={1192} className="w-full rounded-3xl object-cover shadow-[0_20px_40px_-24px_rgba(20,33,61,0.35)]" />
              <MosaicField cols={6} rows={5} tile={10} gap={3} anchor="top-right" maxOpacity={0.9} className="pointer-events-none absolute -right-3 -top-3" />
            </div>
          )}
        </div>
      </section>

      {/* What's in the box (owner's photo, 30 Nov). Concept until the lab partner confirms the kit contents. */}
      <section className="border-b border-[var(--color-line)] bg-white">
        <div className="container grid items-center gap-10 px-6 py-14 md:grid-cols-2">
          <img src="/images/tests/kit-unboxing-2026-11.jpg" alt="An open Noovit Heart & Metabolic Check kit with the sample tube and lancet pack (concept)" width={1400} height={1400} loading="lazy" className="w-full rounded-3xl object-cover" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">What&apos;s in the box</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Everything you need, in one kit</h2>
            <p className="mt-4 max-w-lg text-[var(--color-ink)]/80">Each kit comes in its own color, with what you need to collect your sample at home: lancets, alcohol prep pads, a sample collector, step-by-step instructions and a prepaid return envelope.</p>
            <p className="mt-3 text-xs text-[var(--color-muted)]">Concept image. Final kit contents are confirmed with our lab partner at launch.</p>
          </div>
        </div>
      </section>

      {/* Grouped by category, with jump links (owner, 21 Nov; was one mixed grid). */}
      <section className="section">
        <div className="container px-6">
          <nav aria-label="Categories" className="sticky top-[4.25rem] z-10 -mx-6 mb-10 flex gap-2 overflow-x-auto bg-white/95 px-6 py-3 backdrop-blur">
            {GROUPS.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="shrink-0 rounded-full bg-[var(--color-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-navy)] hover:bg-[var(--color-navy)] hover:text-white">{g.name}</a>
            ))}
          </nav>
          <div className="space-y-14">
            {GROUPS.map((g) => {
              const Icon = ICONS[g.id];
              return (
                <div key={g.id} id={g.id} className="scroll-mt-36">
                  <div className="flex items-center gap-3 border-b border-[var(--color-line)] pb-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ background: g.color }}><Icon className="h-4 w-4" /></span>
                    <h2 className="text-2xl md:text-3xl">{g.name}</h2>
                    <span className="ml-auto text-sm text-[var(--color-muted)]">{g.kits.length} {g.kits.length === 1 ? 'kit' : 'kits'}</span>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {g.kits.map((k) => (
                      <KitCard key={k.slug} kit={kitSummary(k)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pet kits are not shown here; one quiet link to Noovit Pets instead. */}
          <Link href="/pets" className="mt-16 flex items-center justify-between gap-4 rounded-3xl bg-[var(--color-pets-soft)] px-6 py-5 text-[var(--color-pets-dark)] hover:brightness-[0.98]">
            <span className="flex items-center gap-3 font-semibold"><PawPrint className="h-5 w-5" /> Testing for your dog or cat? Pet kits are on Noovit Pets.</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <p className="container px-6 pb-10 pt-4 text-center text-xs text-[var(--color-muted)]">
        At-home tests are wellness screens, not a diagnosis. Results outside the normal range should always be discussed with a doctor.
      </p>
    </>
  );
}
