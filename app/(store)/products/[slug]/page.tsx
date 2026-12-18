import { notFound, redirect } from 'next/navigation';
import { LIFESTYLE } from '@/lib/lifestyle';
import { SiteImage } from '@/components/ui/SiteImage';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Check, Plus } from 'lucide-react';
import { bestSellers } from '@/data/products';
import { getCatalog, getStoreProduct, getStoreProducts } from '@/lib/catalog/server';
import { findProduct } from '@/data/products';
import { SITE_URL, productImageUrl, productUrl } from '@/lib/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Gallery, PurchaseBox, TrackViewItem } from '@/components/product/ProductClient';
import { ProductCard } from '@/components/product/ProductCard';
import { StackFolder } from '@/components/stacks/StackFolder';
import { stackParts } from '@/lib/stacks';
import { kitsForProduct } from '@/lib/test-pairings';
import { kitsLive } from '@/lib/kits/config';
import { findKit } from '@/lib/tests';
import { ProductImage } from '@/components/product/ProductImage';
import { Product } from '@/types';
import { Stars } from '@/components/ui/Stars';
import { PlaceholderNote } from '@/components/ui/Placeholder';
import { guidesForProduct } from '@/lib/guides';
import { productSeo, productSpec } from '@/lib/seo';
import { productGalleryUrls } from '@/lib/labels/image-url';
import { evidenceFor } from '@/lib/evidence';
import { EvidenceTimeline, EvidenceTrials } from '@/components/product/EvidencePanel';
import { GOAL_PAGES } from '@/lib/goals';
import { goalsForProduct, relatedByGoal } from '@/lib/quiz';
import { getSettings, placeholdersOn } from '@/lib/settings';
import { ReviewedBy } from '@/components/experts/ReviewedBy';
import { BIOTIN_NOTE, IRON_WARNING, hasBiotin } from '@/lib/labels/svg';
import { ReviewsModule } from '@/components/reviews/ReviewsModule';
import { FAQSection, SectionHeading } from '@/components/sections/Sections';
import { heroDose, netQuantity } from '@/lib/labels/svg';
import { PUBLIC_DIETARY_TAGS, asLowAs } from '@/data/products';
import { formatPrice } from '@/lib/utils/format';
import { productPath, productSlugFromUrl, productUrlSlug } from '@/lib/urls';
import { ordersOpen } from '@/lib/launch';

export async function generateStaticParams() {
  return (await getStoreProducts()).map((p) => ({ slug: productUrlSlug(p.slug) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await getStoreProduct(productSlugFromUrl((await params).slug));
  if (!product) return { title: 'Page not found | Noovit', robots: { index: false } };
  const { title, description } = productSeo(product);
  return {
    title,
    description,
    alternates: { canonical: productPath(product.slug) },
    openGraph: { title, description, url: productPath(product.slug), images: [{ url: productImageUrl(product), alt: `${product.name}${productSpec(product) ? `, ${productSpec(product)}` : ''}` }] },
  };
}

const USPS = ['Every dose clearly labeled', 'Free US shipping', '90-day first-bottle guarantee', 'Cancel anytime online', 'No proprietary blends'];

// Collapsible row for the right-hand column (native <details>: works without JavaScript and is crawlable).
function Row({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-[var(--color-line)] py-4" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[var(--color-navy)]">
        {title}
        <Plus aria-hidden className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
      </summary>
      <div className="mt-3 text-sm leading-relaxed text-[var(--color-ink)]">{children}</div>
    </details>
  );
}

// Open section with a caps header and a hairline rule (minimal direction: no boxed cards).
function Panel({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-[var(--color-line)] pt-2 [&_li]:px-0 [&>div]:px-0 [&>p]:px-0">
      <h2 className="flex items-center gap-2.5 py-3 font-sans text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-navy)]">
        <span aria-hidden className="h-2 w-2 rounded-[2px] bg-[var(--color-orange)]" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = productSlugFromUrl((await params).slug);
  const product = await getStoreProduct(slug);
  // A hidden product (paused, or not launched yet) sends visitors to the shop instead of a 404, so an old link from
  // Google Shopping, a cached feed or an email never lands on an error page (9 Dec, Merchant Center "site inaccessible").
  // Temporary redirect: the page comes back when the product is switched on again.
  if (!product && findProduct(await getCatalog(), slug)) redirect('/shop');
  if (!product) notFound();
  const all = await getStoreProducts();
  const placeholders = placeholdersOn(await getSettings());

  const isBundle = Boolean(product.bundleItems?.length);
  // Bundle components are related by definition; otherwise products serving the same goals (quiz weights).
  const components = (product.bundleItems ?? []).map((b) => all.find((p) => p.slug === b.slug)).filter((p) => p !== undefined);
  const related = components.length ? [...components] : relatedByGoal(product, all);
  if (related.length < 4) related.push(...bestSellers(all).filter((p) => p.id !== product.id && p.status === 'active' && !related.includes(p)).slice(0, 4 - related.length));
  const bundles = all.filter((p) => p.status === 'active' && p.bundleItems?.some((b) => b.slug === product.slug));
  const pairedKits = !kitsLive() ? [] : kitsForProduct(product.slug, product.bundleItems?.map((b) => b.slug)).map(findKit).filter((k) => k !== undefined).slice(0, 4);
  const goals = goalsForProduct(product.slug).map((g) => GOAL_PAGES.find((x) => x.goal === g)).filter((x) => x !== undefined).slice(0, 3);
  const guides = guidesForProduct(product.slug);
  const guide = guides[0] ?? null;
  const evidence = isBundle ? undefined : evidenceFor(product.slug);

  const dietary = PUBLIC_DIETARY_TAGS.filter((t) => product.dietaryTags.includes(t.value));
  // Stat strip: figures straight from the label and price, never marketing multipliers.
  // "60 capsules" → 60 / capsules; "Net Wt 281 g (9.9 oz)" → 281 g / net weight.
  const qty = netQuantity(product);
  const wt = qty.match(/^Net Wt ([\d.,]+\s*\w+)/i);
  const [count, unitWord] = wt ? [wt[1], 'net weight'] : qty.split(' ');
  const dose = heroDose(product);
  const separately = components.reduce((sum, p) => sum + p.basePrice, 0);
  const stats = isBundle
    ? [
        { value: String(components.length), label: 'products in one bundle' },
        { value: `${product.servings}`, label: 'day supply' },
        { value: formatPrice(product.basePrice / product.servings), label: 'per day' },
        ...(separately > product.basePrice ? [{ value: `${Math.round((1 - product.basePrice / separately) * 100)}%`, label: 'less than buying separately' }] : []),
      ]
    : [
        // Same dose line as the label front; blends fall back to the first ingredient's name without brackets.
        dose
          ? { value: `${dose.value} ${dose.unit}`, label: dose.line }
          : { value: product.ingredients[0]?.amount ?? '', label: (product.ingredients[0]?.name ?? '').replace(/\s*\(.*?\)/g, '').split(' ').slice(0, 2).join(' ') },
        { value: count, label: unitWord.toLowerCase() },
        { value: `${product.servings}`, label: product.form === 'powder' ? 'servings' : 'day supply' },
        { value: formatPrice(asLowAs(product) / product.servings), label: 'per day, from' },
      ];

  const sections = [
    { id: 'benefits', label: 'Benefits' },
    { id: 'research', label: 'The research' },
    ...(isBundle ? [] : [{ id: 'ingredients', label: 'Ingredients' }]),
    { id: 'faq', label: 'FAQ' },
    { id: 'write', label: 'Reviews' },
  ];

  // aggregateRating only from real, approved reviews — placeholder ratings must never reach Google.
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl(product)}#product`,
    name: product.name,
    // What it is in search words ("Magnesium Glycinate 275 mg"), shared with feed titles and image alt text.
    ...(productSpec(product) ? { alternateName: productSpec(product) } : {}),
    description: product.description,
    url: productUrl(product),
    // Every gallery image (front, fact images, label close-up, Supplement Facts).
    image: productGalleryUrls(product, SITE_URL),
    sku: product.slug,
    // Same part number as the shopping feeds (NV-… SKU); bundles have none (12 Dec audit).
    ...(product.supplierSku ? { mpn: product.supplierSku } : {}),
    category: 'Dietary supplements',
    brand: { '@type': 'Brand', name: 'Noovit' },
    offers: {
      '@type': 'Offer',
      url: productUrl(product),
      priceCurrency: 'USD',
      price: product.basePrice.toFixed(2),
      // Matches what the page offers: "Coming soon" (no Add to cart) while orders are closed.
      availability: product.status === 'active' && ordersOpen() ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      // Matches /policies/delivery-returns: free US shipping, ships in 2–5 business days (Supliful), arrives 2–4 days later (USPS);
      // 90-day first-bottle guarantee.
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 5, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 4, unitCode: 'DAY' },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'US',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 90,
        // Unopened bottles go back by mail with a free label; the first-bottle guarantee refunds without a return.
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
        refundType: 'https://schema.org/FullRefund',
      },
    },
    ...(product.hasRealReviews
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount } }
      : {}),
  };

  return (
    <>
      <JsonLd data={structured} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
            { '@type': 'ListItem', position: 3, name: product.name, item: productUrl(product) },
          ],
        }}
      />
      <TrackViewItem product={product} />
      <nav className="container px-6 pt-6 text-xs text-[var(--color-muted)]">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <span className="text-[var(--color-ink)]">{product.name}</span>
      </nav>

      <section className="container grid gap-10 px-6 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* Right column first on phones: title and price before the deep content. */}
        <div className="order-2 space-y-6 lg:order-1">
          <div className="hidden lg:block">
            <Gallery product={product} />
          </div>

          <Panel id="benefits" title="Benefits">
            <ul className="divide-y divide-[var(--color-line)]">
              {product.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 px-5 py-3.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={2.5} aria-hidden />
                  <span className="text-[var(--color-ink)]">{b}*</span>
                </li>
              ))}
            </ul>
          </Panel>

          {isBundle ? (
            <Panel id="research" title="What's inside">
              <ul className="divide-y divide-[var(--color-line)]">
                {components.map((c) => (
                  <li key={c.slug} className="flex items-center gap-4 px-5 py-4">
                    <ProductImageServer product={c} />
                    <div className="min-w-0 flex-1">
                      <Link href={productPath(c.slug)} className="font-semibold text-[var(--color-navy)] hover:underline">{c.name}</Link>
                      <p className="text-sm text-[var(--color-muted)]">{c.shortBenefit}*</p>
                    </div>
                    <span className="text-sm text-[var(--color-muted)]">{formatPrice(c.basePrice)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : evidence ? (
            <Panel id="research" title="The research: what changed vs placebo">
              <div className="px-5 py-4">
                <EvidenceTrials evidence={evidence} color={product.color} guideSlug={guide?.slug} />
                {guide && <p className="mt-3 text-xs text-[var(--color-muted)]"><ReviewedBy reviewKey={`guide:${guide.slug}`} /></p>}
              </div>
            </Panel>
          ) : guide ? (
            <Panel id="research" title={`The research on ${guide.ingredient.toLowerCase()}`}>
              <div className="px-5 py-4 text-sm">
                <p>{(guide.productTeaser ?? guide.summary).replace(/\s*\[\d+\]/g, '')}</p>
                <p className="mt-2 text-xs text-[var(--color-muted)]"><ReviewedBy reviewKey={`guide:${guide.slug}`} /></p>
                <Link href={`/guides/${guide.slug}`} className="mt-3 inline-block font-semibold text-[var(--color-accent)] hover:underline">
                  Read the full guide: studies, doses and evidence grades →
                </Link>
              </div>
            </Panel>
          ) : placeholders ? (
            <Panel id="research" title="The research">
              <div className="p-5">
                <PlaceholderNote>
                  Key human studies for this formula go here: study size, dose, length, result and evidence grade, with links. Comes from the ingredient guide (deep research).
                </PlaceholderNote>
              </div>
            </Panel>
          ) : null}

          {!isBundle && (
            <Panel id="ingredients" title="What's inside, and why">
              <ul className="divide-y divide-[var(--color-line)]">
                {product.ingredients.map((i) => (
                  <li key={i.name} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
                    <span>
                      <span className="font-semibold text-[var(--color-navy)]">{i.name}</span>
                      {i.description && <span className="mt-0.5 block text-sm text-[var(--color-muted)]">{i.description}</span>}
                    </span>
                    <span className="shrink-0 font-semibold text-[var(--color-navy)]">{i.amount}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-[var(--color-line)] px-5 py-3 text-xs text-[var(--color-muted)]">Other ingredients: {product.otherIngredients}</p>
              {/* Same safety text as the printed label. */}
              {product.ingredients.some((i) => /\biron\b/i.test(i.name)) && (
                <p className="mx-5 mb-4 rounded border border-[var(--color-navy)] p-3 text-xs text-[var(--color-navy)]"><b>WARNING:</b> {IRON_WARNING.replace(/^WARNING:\s*/, '')}</p>
              )}
              {hasBiotin(product) && <p className="mx-5 mb-4 rounded bg-[var(--color-soft)] p-3 text-xs text-[var(--color-navy)]"><b>Lab tests:</b> {BIOTIN_NOTE}</p>}
            </Panel>
          )}

          {evidence ? (
            <Panel id="expect" title="What to expect">
              <div className="px-5 py-4">
                <EvidenceTimeline evidence={evidence} />
              </div>
            </Panel>
          ) : placeholders && (
            <div className="rounded-lg border border-[var(--color-line)] bg-white p-5">
              <p className="label-caps">What to expect</p>
              <PlaceholderNote className="mt-3">
                Timeline goes here (week 1–2, month 1, months 2–3), written honestly from the study durations in the ingredient guide.
              </PlaceholderNote>
            </div>
          )}
        </div>

        <div className="order-1 lg:order-2">
          <div className="flex gap-2">
            {product.bestSeller && <span className="rounded-sm bg-[var(--color-soft)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-navy)]">Best seller</span>}
          </div>
          <h1 className="mt-3 text-balance text-3xl leading-tight md:text-[2.75rem]">
            <span className="text-[var(--color-orange)]">{product.name}:</span> {product.tagline || product.shortBenefit.replace(/\.$/, '')}
          </h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            {/* Rating link only when there are reviews (owner, 24 Nov: no "Be the first to review" prompt). */}
            {product.reviewCount > 0 ? (
              <a href="#write" className="flex items-center gap-2">
                <Stars rating={product.rating} /> <span className="underline">{product.rating.toFixed(1)} ({product.reviewCount.toLocaleString()})</span>
              </a>
            ) : placeholders ? (
              <a href="#write" className="flex flex-wrap items-center gap-2">
                <Stars rating={5} /> <span className="underline">4.8 (1,234)</span>
                <PlaceholderNote className="py-1">Real average and count show here automatically</PlaceholderNote>
              </a>
            ) : (
              <span />
            )}
            <span className="text-[var(--color-ink)]">
              <a href="#ingredients" className="underline">Ingredients</a> · <a href="#benefits" className="underline">Benefits</a>
            </span>
          </div>
          <div className="mt-5 lg:hidden">
            <Gallery product={product} />
          </div>
          <p className="mt-4 text-[var(--color-ink)]">{product.description}</p>
          <ul className="mt-4 space-y-2">
            {product.benefits.slice(0, 4).map((b) => (
              <li key={b} className="flex items-start gap-3 text-[var(--color-ink)]">
                <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--color-orange)]" />
                {b}*
              </li>
            ))}
          </ul>

          <dl className={`mt-6 grid grid-cols-2 overflow-hidden rounded-lg border border-[var(--color-line)] bg-white ${stats.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
            {stats.map((st) => (
              <div key={st.label} className="border-b border-r border-[var(--color-line)] px-3 py-3 text-center last:border-r-0 sm:border-b-0">
                <dd className="text-lg font-semibold text-[var(--color-navy)]">{st.value}</dd>
                <dt className="mt-0.5 text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] text-[var(--color-muted)]">{st.label}</dt>
              </div>
            ))}
          </dl>

          {/* Dietary facts live here, not on the bottle: the front panel stays for identity, dose and quantity.
              Only the product's own tags (set in Admin, confirmed with the supplier); pregnancy tags stay internal. */}
          {dietary.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              {dietary.map((t) => (
                <li key={t.value} className="flex items-center gap-1.5">
                  <Check aria-hidden className="h-3.5 w-3.5 text-[var(--color-accent)]" strokeWidth={3} />
                  {t.label}
                </li>
              ))}
            </ul>
          )}

          {product.ageRestricted && (
            <p className="mt-4 rounded-md border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)]">
              <span className="font-semibold text-[var(--color-navy)]">Adults 18+ only.</span> You&apos;ll confirm your age at checkout.
            </p>
          )}

          <div className="mt-7">
            <PurchaseBox product={product} sections={sections} />
          </div>

          {placeholders && (
            <div className="mt-6 rounded-lg border border-[var(--color-line)] bg-white p-5">
              <PlaceholderNote className="mb-3">
                Clinician trust box: a named dietitian&apos;s note, or the FrontrowMD &ldquo;Clinicians&apos; Choice&rdquo; badge (number of clinicians who share this product, with their faces) once earned.
              </PlaceholderNote>
              <p className="font-display text-lg text-[var(--color-navy)]">Clinicians&apos; Choice</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">[N] clinicians share this product without compensation. View clinicians &amp; learn more</p>
            </div>
          )}

          <div className="mt-6 border-t border-[var(--color-line)]">
            <Row title="How to use" open>
              <p>{product.dosage}</p>
            </Row>
            <Row title="When will I notice a difference?">
              <p>
                Supplements work gradually. Most human studies measure their effects after 4 to 12 weeks of daily use, so take it consistently for at least a month before
                judging.{guide ? <> See the <Link href={`/guides/${guide.slug}`} className="underline">{guide.ingredient.toLowerCase()} guide</Link> for the evidence.</> : null}
              </p>
            </Row>
            <Row title="Ingredients & Supplement Facts">
              <table className="w-full text-sm">
                <tbody>
                  {product.ingredients.map((i) => (
                    <tr key={i.name} className="border-b border-[var(--color-line)]">
                      <td className="py-2 font-semibold">{i.name}</td>
                      <td className="py-2 text-right">{i.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-[var(--color-muted)]">Other ingredients: {product.otherIngredients}</p>
            </Row>
            <Row title="Who it's for, and who shouldn't take it">
              <p>{product.whoFor}</p>
              <p className="mt-2">
                {`Talk to your doctor or pharmacist before use if you are pregnant or breastfeeding, take medication, or have a medical condition.${product.ageRestricted ? ' For adults 18+ only.' : ''} Keep out of reach of children.`}
              </p>
            </Row>
            {placeholders && (
              <Row title="Is it third-party tested?">
                <PlaceholderNote>Batch lab results (certificate of analysis): lot number, test date, potency vs label, heavy metals and microbes, with the PDF. Add once the supplier provides them.</PlaceholderNote>
              </Row>
            )}
            {(bundles.length > 0 || related.length > 0) && !isBundle && (
              <Row title="Can I take it with other supplements?">
                <p>
                  It pairs well with{' '}
                  {related.slice(0, 3).map((r, i) => (
                    <span key={r.slug}>{i > 0 && (i === Math.min(related.length, 3) - 1 ? ' and ' : ', ')}<Link href={productPath(r.slug)} className="underline">{r.name}</Link></span>
                  ))}
                  . If you take medication, check with your pharmacist first.
                </p>
              </Row>
            )}
          </div>

          {bundles[0] && (
            <div className="mt-6 rounded-lg bg-[var(--color-soft)] p-5">
              <p className="label-caps">Save with a bundle</p>
              <p className="mt-1 font-display text-lg text-[var(--color-navy)]">Part of the {bundles[0].name}</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">{bundles[0].shortBenefit}</p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="font-semibold">{formatPrice(bundles[0].basePrice)}</span>
                <Link href={productPath(bundles[0].slug)} className="btn btn-primary px-5 py-2.5">View bundle</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lifestyle visual (lib/lifestyle.ts). The * links to the FDA disclaimer already on the page (benefits + footer). */}
      {LIFESTYLE[product.slug] && (
        <section className="section">
          <div className="container grid items-center gap-10 px-6 md:grid-cols-2 md:gap-16">
            <figure className="relative mx-auto w-full max-w-md">
              <SiteImage src={LIFESTYLE[product.slug].src} alt={LIFESTYLE[product.slug].alt} width={LIFESTYLE[product.slug].w ?? 1200} height={LIFESTYLE[product.slug].h ?? 1608} sizes="(min-width: 768px) 448px, 100vw" className="h-auto w-full rounded-3xl object-cover" />
              {LIFESTYLE[product.slug].detail && (
                <SiteImage src={LIFESTYLE[product.slug].detail!.src} alt={LIFESTYLE[product.slug].detail!.alt} width={LIFESTYLE[product.slug].detail!.w} height={LIFESTYLE[product.slug].detail!.h} sizes="(min-width: 768px) 190px, 42vw" className="absolute h-auto -bottom-6 -right-4 w-[42%] rounded-2xl border-4 border-white object-cover shadow-[0_16px_32px_-16px_rgba(20,33,61,0.45)] sm:-right-10" />
              )}
              <figcaption className={`mt-2 text-xs text-[var(--color-muted)] ${LIFESTYLE[product.slug].detail ? 'text-left' : 'text-center'}`}>Illustration, not to scale</figcaption>
            </figure>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">{LIFESTYLE[product.slug].eyebrow}</p>
              <h2 className="mt-2 text-3xl text-[var(--color-navy)] md:text-4xl">{LIFESTYLE[product.slug].title}</h2>
              <p className="mt-4 max-w-lg text-[var(--color-ink)]/80">{LIFESTYLE[product.slug].text}</p>
              {LIFESTYLE[product.slug].links && (
                <ul className="mt-5 space-y-2 text-sm">
                  {LIFESTYLE[product.slug].links!.map((l) => (
                    <li key={l.href}>
                      {l.href.startsWith('http')
                        ? <a href={l.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--color-navy)] underline underline-offset-2">{l.label} ↗</a>
                        : <Link href={l.href} className="font-semibold text-[var(--color-navy)] underline underline-offset-2">{l.label} →</Link>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* USP strip */}
      <div className="overflow-hidden border-y border-[var(--color-line)] bg-white py-4">
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap text-sm font-semibold text-[var(--color-navy)]">
          {[...USPS, ...USPS, ...USPS, ...USPS].map((u, i) => (
            <span key={i} className="flex items-center gap-3"><span aria-hidden className="h-2 w-2 rounded-[2px] bg-[var(--color-orange)]" />{u}</span>
          ))}
        </div>
      </div>

      <div id="faq" className="scroll-mt-20">
        <FAQSection faqs={[...product.faqs, ...(evidence?.faqs ?? [])]} />
      </div>

      {/* Bundles that include this product */}
      {bundles.length > 0 && (
        <section className="section">
          <div className="container px-6">
            <SectionHeading eyebrow="Complete the stack" title={`Pair ${product.name} and save`} />
            <div className="space-y-10">
              {bundles.slice(0, 2).map((s, i) => <StackFolder key={s.id} stack={s} parts={stackParts(s, all)} index={i + 1} compact />)}
            </div>
            <p className="mt-6 text-center text-sm"><Link href="/stacks" className="font-semibold text-[var(--color-navy)] hover:underline">See all stacks</Link></p>
          </div>
        </section>
      )}

      {/* Check your levels: the at-home tests that pair with this product (lib/test-pairings.ts) */}
      {pairedKits.length > 0 && (
        <section className="section pt-0">
          <div className="container px-6">
            <div className="grid gap-6 rounded-3xl bg-[var(--studio)] p-6 sm:p-10 md:grid-cols-[1fr_1.4fr] md:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">Check your levels</p>
                <h2 className="mt-2 text-2xl text-[var(--color-navy)] sm:text-3xl">Test first, then track</h2>
                <p className="mt-2 text-[var(--color-ink)]/80">Know your starting point at home, and retest in about 3 months.</p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {pairedKits.map((kit) => (
                  <li key={kit.slug}>
                    <Link href={`/at-home-tests/${kit.slug}`} className="flex h-full items-center justify-between gap-3 rounded-2xl bg-white p-4 transition-colors hover:bg-[var(--color-soft)]">
                      <span>
                        <span className="block font-semibold text-[var(--color-navy)]">{kit.name}</span>
                        <span className="block text-xs text-[var(--color-muted)]">Coming soon</span>
                      </span>
                      <span aria-hidden className="text-[var(--color-navy)]">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Related */}
      <section className="section">
        <div className="container px-6">
          <SectionHeading title={components.length ? 'In this bundle' : 'Pairs well with'} sub={components.length ? 'Also sold separately' : undefined} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {(guides.length > 0 || goals.length > 0) && (
            <div className="mx-auto mt-12 max-w-3xl rounded-lg border border-[var(--color-line)] bg-white p-6">
              <h2 className="text-xl">Learn more</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/guides/${g.slug}`} className="font-semibold text-[var(--color-accent)] hover:underline">{g.ingredient}: benefits, dosage, side effects and the research →</Link>
                  </li>
                ))}
                {goals.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/goals/${g.slug}`} className="font-semibold text-[var(--color-accent)] hover:underline">More {g.name.toLowerCase()} supplements →</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <ReviewsModule productSlug={product.slug} />
      <p className="container px-6 pb-24 pt-6 text-center text-xs text-[var(--color-muted)]">
        *These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.
      </p>
    </>
  );
}

function ProductImageServer({ product }: { product: Product }) {
  return <ProductImage product={product} sizes="64px" className="h-16 w-16 shrink-0 rounded" />;
}
