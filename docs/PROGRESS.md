# Noovit — Progress Log

_Last updated: 2026-10-27_

## Decisions
- **Model:** dropship / white-label first, then own contract manufacturer + 3PL per country.
- **Markets:** US first, UK second (needs UK supplier, UK-specific claims copy, council food-business registration).
- **Structure:** site mirrors BetterVits' information architecture; all copy, imagery and slogans are original.
- **Catalog:** 16 human supplements + Creatine + Mushroom Blend, plus 6 Noovit Pets placeholders. **NMN removed** (FDA dispute in US, unauthorised novel food in UK).
- **Commerce stack:** custom Next.js + Stripe (Checkout, Billing, Tax, Customer Portal) + Supabase Postgres. No Shopify.
- **Subscriptions:** one delivery frequency (30/60/90 days) per cart.
- **Customer accounts:** no passwords at launch — "My Subscriptions" emails a Stripe Customer Portal link.
- **Domain:** noovit.com (owned).
- **Documentation:** owner/team user guide in [`USER_GUIDE.md`](USER_GUIDE.md); this file tracks progress and roadmap.

## Done
- [x] **27 Nov — Vercel Web Analytics integration refreshed:** installed `@vercel/analytics` in the shared storefront / coming-soon analytics component. Preserves Decline / Global Privacy Control and current sensitive health, program and account exclusions; strips query strings and fragments; collection endpoints bypass the pre-launch proxy. Production collection remains pending merge and deployment.
- [x] Storefront: home, shop (type/diet filters, sort), product pages (packs, subscribe & save, tabs, FAQ, reviews), Reviews, FAQ, About, Contact, policy pages, cart drawer + cart page.
- [x] Noovit Pets section (`/pets`) with Dog/Cat filtering and pet-aware product pages.
- [x] Database schema (`supabase/migrations/`), validated against Postgres.
- [x] Stripe catalog sync script (`npm run stripe:sync`) — 23 products, 276 prices, dry-run verified.
- [x] Supplier outreach email drafted (US: Supliful, HoneyComm / Private Label Supplements, Nutra Group).
- [x] Checkout + payment webhooks + order confirmation emails + success page.
- [x] "My Subscriptions" via emailed Stripe Customer Portal link.
- [x] Customer review submission → admin moderation → shown on product pages.
- [x] Admin dashboard (`/admin`): overview, orders, fulfilment queue + CSV export, subscriptions, customers, products (supplier SKUs), reviews, discount codes.
- [x] Tested end-to-end against a local Postgres + PostgREST and a fake Stripe: checkout rules, webhook ingestion (one-time, subscription, renewal, duplicates, refunds), portal links, reviews, every admin action.
- [x] **Phase 1 (Shopify parity):** admin product editor (DB catalog, photos, status, SEO, supplier SKU, automatic Stripe sync); sitemap, robots, structured data, PNG product images; Google/Meta/TikTok product feeds; richer discount codes; newsletter subscribers with one-click unsubscribe; abandoned-checkout recovery; Settings page with GA4/Meta/TikTok pixels behind a cookie banner. 46/46 end-to-end checks passing.
- [x] **Affiliates & influencers:** partner codes + share links (noovit.com/r/CODE, 30-day memory, code auto-applied), commissions on first orders and optionally renewals, refund-aware, 30-day hold then auto-approval, payouts log, private partner dashboard, CSV export. 55/55 end-to-end checks.
- [x] Label system v1 (`lib/labels/svg.ts`): draft wrap-around label (6.5" × 2.25" + bleed; Supplement Facts | front | info panels), `npm run labels` → `design/labels/`; the same design now draws every product image on the site and the feed PNGs (rendered with resvg + bundled OFL fonts in `assets/fonts`). Brief: `docs/LABEL_DESIGN_BRIEF.md`.
- [x] Supplement quiz at `/quiz` (lib/quiz.ts scoring; diet/pregnancy filters; plan to cart; email capture as source `quiz`).
- [x] Brand mosaic on the site: two mosaic crosses (lib/brand/cross.ts): the five-tile mark in the logo, icon and labels, the nine-tile version in the loader and large graphics; breathing cross loader for checkout, route loading and pending buttons; small fading tile field in the hero with a dissolve into the strip below; product-card hover tiles; tile-fill Add to Cart. Bottle label edges near-straight with a small-tile gradient from the top-right.
- [x] Supplier research (Oct 2026) → `docs/SUPPLIER_RESEARCH.md`.
- [x] **Launch audit (Oct 27)** — code, SEO/content/compliance/performance and UX/accessibility reviews; report and remaining owner actions in [`LAUNCH_AUDIT.md`](LAUNCH_AUDIT.md). Fixed: all placeholder reviews, ratings, counts and advisor quotes removed (only real approved reviews show); working contact form; page titles, canonicals, noindex for cart/account/empty pages, branded 404 and error pages; bottle images served as cached, resized images (home page HTML ~1 MB → a fraction); cart drawer and pop-up are proper dialogs; WCAG contrast, focus and labels; sticky mobile Add to Cart; checkout explains missing consent; security headers; admin login rate limit; webhook re-fetches Stripe objects; fulfilment marks only exported orders; subscription terms in the confirmation email; product pages default to one-time. Migration `0006_launch_audit` applied live.
- [x] **Phase 2 (Shopify parity):** staff accounts with Owner/Manager/Fulfilment roles; partial refunds, cancellations, order notes & tags, manual replacement orders and payment links; customer profiles with notes, tags, segments and CSV export; collections, bundles, bulk product actions, product CSV import/export; editable homepage, announcement bar and pop-up; blog; review-request emails (daily cron), automatic spend discount, cart cross-sell, Klaviyo sync; reports with charts.

## Waiting on
- [ ] Stripe test keys → run `npm run stripe:sync`, add webhook endpoint + customer portal settings (README §2), test a real test-mode checkout.
- [x] Supabase project `noovit` created; migrations `0001`–`0003` applied (15 tables, RLS on all).
- [ ] Add `SUPABASE_URL` + service-role key in Vercel, redeploy, then Admin → Products → Import launch catalog.
- [ ] Email sending (Resend API key + verified sending domain).
- [ ] `APP_SECRET`, `CRON_SECRET` and `ADMIN_PASSWORD` generated/chosen → add in Vercel; sign in and create the Owner account.
- [ ] Optional: Klaviyo private key + list ID.
- [ ] Admin → Settings: GA4 / Meta / TikTok IDs, welcome code (create WELCOME10 first), business postal address; add feed URLs to Google Merchant Center, Meta Commerce Manager, TikTok.
- [x] **Shop by goal** (9 goal pages), **3 bundles** (Sleep & Calm $59, Gut & Immunity $79, Joint Trio $95), **"+" names** for 8 products (Magnesium Sleep+, Ashwagandha Calm+, Probiotic Gut+, Collagen Glow+, Glucosamine Joint+, Menopause Balance+, Mushroom Clarity+, Daily Multi+), and the first **ingredient guide** (`/guides/nattokinase`, schema + sources). Live database: run `supabase/manual/2026-10-28-plus-names.sql` in the Supabase SQL editor, then Admin → Products → Import launch catalog (adds the bundles). SEO plan: `docs/SEO_PLAN.md`.
- [x] NAC added as a **hidden draft** (`/products/nac`, 600mg). To put it in the live database: Admin → Products → **Import launch catalog** (adds only missing products). Before publishing, recheck FDA's NAC status (enforcement discretion since 2022), supplier availability and Amazon/TikTok rules.
- [x] **Launch supplier: Supliful, manual orders** (decided 27 Oct). Admin → Fulfilment shows a copyable address and phone for each queued order, and checkout now collects a phone number. Automatic connection via a hidden Shopify store comes later; OK Capsule daily packs are a possible second line (`docs/DAILY_PACK_CONCEPT.md`).
- [ ] Suppliers (see `docs/SUPPLIER_RESEARCH.md`): HoneyComm appears defunct; request samples from On Demand Fulfillment, Supliful, Professional Nutritionals, Vitalabs and pet makers (Pet Tech Labs / Natural Pet Innovations); then choose, map supplier SKUs, build order forwarding.
- [x] Catalog changes from research (applied to the live database too): Niacinamide and Odorless Garlic hidden; Marine Collagen → Collagen Complex (`/products/collagen-complex`); all pet products hidden and /pets is a "coming soon" waitlist (sign-ups saved as subscribers, source `pets-waitlist`); Noovit Focus drafts added (Focus Complex, Lion's Mane, L-Theanine Calm Focus — hidden until formulas match a supplier).
- [x] Migrations `0004_affiliates` and `0005_hardening` applied to the live Supabase project; security advisor shows only the expected "RLS enabled, no policy" notices.
- [x] Preliminary trademark knock-out search (owner, Oct 2026) — see below.
- [ ] Attorney clearance + file NOOVIT in US and UK (class 5 + 35, consider 30/31) before ordering labelled samples.
- [x] Brand: Funnel Display for the wordmark and all headings, Inter body; navy + vivid orange (#FF5F00) with opal secondary; noovit wordmark and n⁺ icon carry an orange **mosaic cross** (favicon = navy tile, solid cross). Pets button vivid orange; on Pets pages a "Humans" button in opal. Label v2: 3D bottle mockups, colour block + white band, vertical two-tone wordmark.
- [ ] Logo + mockups → apply brand styling.

## Before launch
- [x] Placeholder reviews, review counts, advisor/vet panel and "25,000+ customers" claim removed (Oct 27 audit).
- [ ] Owner actions from [`LAUNCH_AUDIT.md`](LAUNCH_AUDIT.md) (claims evidence, Made in USA wording, legal pages, contact details, social URLs).
- [ ] Align formulas/doses on the site with the chosen supplier's actual products.
- [ ] Claims review by a regulatory lawyer; Prop 65 check; FDA structure/function notification within 30 days of first sale.
- [ ] Product liability insurance; legal review of policy pages.
- [ ] Stripe Tax registrations for states where you have nexus.
- [ ] Turn on live Stripe keys and run `npm run stripe:sync -- --live`.

## Next
- **Social media posting system/agent** (to scope together). Draft scope:
  - turn each guide or comparison into posts: Shorts/Reels/TikTok scripts for the AI avatar and the dietitian, carousels, captions
  - a content calendar
  - an approval queue in the admin (nothing posts without approval)
  - scheduled posting via the platforms' APIs or a scheduler (Buffer/Later/Metricool)
  - compliance checks on claims (FDA/FTC, #ad for paid partners)
  - performance tracking
- **Real products** from Supliful (owner to provide: Supplement Facts, counts, cost, SKU, photos), then align names, doses and prices.
- **Content programme:** an ingredient guide per product, "X vs Y" comparisons, "can I take X with Y" pages. Voice is nerdy and data-forward; the audience is broad, including biohackers. Owner runs deep research per ingredient.
- **Trust and conversion ideas** (from Double Wood and Naomi):
  - FrontrowMD "Clinicians' Choice" badge (apply once products are final)
  - HSA/FSA payment via Flex or Truemed
  - a goal question in the newsletter pop-up
  - a "Build your stack" tool with a multi-buy discount
  - a rewards programme
  - an announcement bar with proof points
  - not doing: gamified "try your luck" pop-ups
- **Certificate of analysis (COA) per product page** once lab reports exist (lot, potency vs spec, heavy metals), as Double Wood does.
- Direct supplier integration (API or Shopify bridge) once a supplier is chosen.
- UK market: region switch (GBP), UK claims copy, UK supplier routing.
- Brand styling from logo/mockups.

## Trademark — preliminary search (Oct 2026)
_Owner's own search on UKIPO and USPTO. Not legal advice._

| Register | Mark | Status | Classes | Risk for NOOVIT (supplements, class 5) |
|---|---|---|---|---|
| USPTO | NOOVITA | Dead / abandoned | 5 (dietary supplements) | None as a blocker — abandoned. |
| UKIPO | NOOVI | Registered (2023) | 10 (medical apparatus), 28 (toys/games) | Closest in spelling; different goods, but class 10 is health-adjacent. Low–moderate. |
| UKIPO | Noovid | Registered | _not visible — check_ | Unknown until classes are checked. |
| UKIPO | NOOXIT | Registered (2019) | _not visible — check_ | Check classes. |
| UKIPO | noovii | Registered (2017) | 21 (household utensils) | Low. |
| UKIPO | NOODIT | Expired | 29–31, 35 | None. |

No live identical "NOOVIT" mark found in either register. Next: check classes for Noovid and NOOXIT; search EUIPO/WIPO Global Brand Database and Amazon/Google for unregistered use; then an attorney clearance and filing in **class 5** (human and animal dietary supplements) and **class 35** (online retail), considering **30** (mushroom coffee blends) and **31** (pet treats).

## Roadmap — Shopify feature parity (dropshipping focus)
Status: **Have** · **Phase N** = planned (Phases 1–2 done Oct 2026) · **Tool** = use a specialist service · **Not needed** for dropshipping

### Products & catalog
| Shopify feature | Status |
|---|---|
| Products with variants (pack sizes, subscribe/one-time) | Have (in code) |
| **Admin product editor** (add/edit products, prices, copy, images, publish/unpublish) with automatic Stripe sync | Have |
| Product image/media uploads | Have |
| Availability: in stock / out of stock / hidden (dropship has no own inventory) | Have |
| SEO per product (title, description, URL), sitemap.xml, robots, Product schema for Google rich results | Have |
| Collections / tags (editable) | Have (collections) |
| Bulk edit, CSV product import/export | Have |
| Supplier stock & price sync | Phase 3 (depends on supplier API) |

### Orders & fulfilment
| Shopify feature | Status |
|---|---|
| Orders list, detail, search, full refunds | Have |
| Fulfilment with tracking + shipping email | Have |
| Supplier export (CSV) | Have |
| Automatic order forwarding to supplier (DSers/Supliful-style) | Phase 3 (after supplier choice) |
| Partial refunds from admin, cancel order, order notes/tags | Have |
| Draft / manual orders (replacements, phone orders) | Have |
| Returns management | Phase 3 |
| Packing slips, own shipping rates/labels | Not needed (supplier handles) |

### Customers
| Shopify feature | Status |
|---|---|
| Customer list, order history, lifetime spend | Have |
| Self-service subscription management | Have (Stripe portal) |
| Customer notes, tags, segments, CSV export | Have |

### Marketing
| Shopify feature | Status |
|---|---|
| Discount codes (% off, usage limits, expiry) | Have |
| Fixed-amount, first-N-months, minimum-order, first-order-only codes (free shipping is always on) | Have |
| Abandoned checkout recovery emails | Have |
| Newsletter sign-ups stored + exported, one-click unsubscribe | Have |
| Google Shopping & Meta/Instagram/TikTok product catalog feeds | Have |
| Analytics & ad pixels (GA4, Meta, TikTok) with cookie consent | Have — IDs go in Admin → Settings |
| Email campaigns & automations (Shopify Email equivalent) | Have (Klaviyo sync) |
| Review request email after delivery | Have |
| Automatic discounts, bundles, cart upsells, newsletter pop-up | Have |
| Blog / content pages for SEO | Have |
| Sales reports by product/day, subscription retention, CSV export | Have (Reports) |
| Affiliate/influencer codes with commissions & payouts | Have |
| Loyalty, gift cards | Tool or Phase 3 |

### Store settings
| Shopify feature | Status |
|---|---|
| Payments, Apple/Google Pay, tax | Have (Stripe) |
| Staff accounts with individual logins & permissions | Have |
| Edit homepage/announcement text without a developer | Have |
| Markets / multi-currency (UK) | with UK launch |
| Custom domain | at launch (noovit.com) |
- [x] 30 Oct: core-5 price cut (Mg $29, Ashwa $27, Lion's Mane $35, Creatine $29, CoQ10 $28; Sleep & Calm Stack $49; SQL in `supabase/manual/2026-10-30-core5-prices.sql`); "Adults 18+" notices; Google-style feed titles; shipping/returns + breadcrumb schema; gallery images (fact callouts, dose comparison) in `lib/labels/gallery*.ts`; minimal pass (light trust line, lighter headings, open product sections); mobile filter bottom sheet; quiz steps in browser history; draft bundle "Light Appetite Essentials" (hidden); guides: ashwagandha, nutrition on GLP-1 medications (topic guides can override headings). Tests: phase1 47/47, phase2 58/58, aff 55/55.
- [x] 30 Oct (2): guides for magnesium, CoQ10, creatine, lion's mane, turmeric, methylene blue (verified sources; lion's mane unlinked pending Supliful's beta-glucan COA); guide social images; home and goal pages in the minimal style with the core range; best-seller badges = core range; creatine emerald; goal-first newsletter pop-up (migration 0007); Google verification + Customer Reviews settings; admin privacy export/delete. Tests: phase1 47/47, phase2 60/60, aff 55/55, batch3 15/15.
- [x] 31 Oct: ashwagandha product-page evidence (vs placebo, timeline, FAQs); deep-research reviews (ashwagandha, lion's mane; lion's mane stays the hero); creatine data matched to Supliful (50 servings, 5.6 g scoop, 281 g) with `netWeight`; Supliful tub label generator (11" × 3" + bleed, 300 dpi RGB upload file); Noovit LLC address on labels; Vapi receptionist doc.
- [x] 31 Oct (2): prices creatine $32 / ashwagandha $29 after Supliful delivered costs; mainstream re-check of held-back products; new hidden drafts NMN, NAD+ Complex (Supliful facts), Colostrum+ powder, Deep Sleep Complex with quiz weights, label data and images. Tests: phase1 47/47, phase2 60/60, aff 55/55, batch3 15/15.
- [x] 1 Nov: Supliful facts panels applied: Ashwagandha Plus full formula (label leads with KSM-66 600 mg; facts panel fits by widening + scaling, never under 1/16"), magnesium confirmed (dropped unconfirmed low-FODMAP tag), colostrum directions/adults only; label colour gradients (`LABEL_GRADIENTS`), gradients on every label (ashwagandha coral → berry, lion's mane teal, CoQ10 ruby); website removed from the bottle label; lion's mane confirmed; Turmeric Complex = Platinum Turmeric (shellfish, $29); long facts panels use tighter leading. Tests: phase1 47/47, phase2 60/60, aff 55/55, batch3 15/15.
- [x] 1 Nov (2): Supliful bottle template applied (6.0" × 2.25", Info | Front | Facts, no barcode/LOT boxes, contact email added); print-ready `<slug>.label.pdf` / `.tub.pdf` with outlined text; all label type ≥ 5 pt (disclaimer, distributor, facts footnotes raised; facts min scale 0.875); short printed ingredient names (`label`) for turmeric and ashwagandha; overflow check in `npm run labels`; CoQ10 confirmed ($11.85 delivered).
- [x] 2 Nov: outside design review (ChatGPT) assessed; v2 front panel built as an option (`frontPanelV2`: horizontal wordmark, one cross, half pixel texture, ingredient-first names, all text ≥ 5 pt); six-bottle comparison in `design/label-v2-2026-11/`. Awaiting the owner's pick before switching the print labels.
- [x] 3 Nov: clinical white label direction (owner: Thorne / Pure Encapsulations-like) built as `frontPanelClinical` (T1 colour band with net quantity, T2 thin top bar); comparison in `design/label-v2-2026-11/`.
- [x] 3 Nov (2): product-form graphic in two styles for the clinical label: scientific (contour lines + data points) and organic (watercolour layers); comparison in `design/label-v2-2026-11/`.
- [x] 3 Nov (3): molecular illustrations (`lib/labels/molecule.ts`, data `data/molecules.json` from PubChem via `scripts/build-molecules.py`): each product's key molecule as shaded spheres, M1 colour family / M2 glossy spectrum + dissolve.
- [x] 3 Nov (4): square top-right art block (Thorne-like placement): F1 molecule field (`moleculeField`) and F2 particle illustrations (`lib/labels/illustration.ts`: Mg crystal, ashwagandha plant + roots, lion's mane, creatine and CoQ10 structures from `data/skeletons.json`, turmeric root) in `frontPanelField`.
- [x] 3 Nov (5): AI wellness advisor (Claude, catalog-grounded, compliance rules, streaming, rate-limited; widget + header button; fake-API test); Thorne-like restyle of header and homepage; unverified trust claims removed site-wide; premium strategy + illustrator brief. Tests: phase1 47/47, phase2 60/60, aff 55/55, batch3 15/15.
- [x] 3 Nov (6): Label V2 (M2) on website product photos + new core colours; website particle graphics (`/art/molecule-*`, `/art/drift-*`) in hero, goal tiles, value row and advisor panel; five-tile cross everywhere (favicon, loader, brand-name mark, emails, advisor icon); "Ask Noovit AI"; small footer logo bottom-left.
- [x] 3 Nov (7): particle shapes for Lion's Mane (brain), Magnesium (ore) and Creatine (triple spiral) on labels and web art; footer logo also above the tagline.
- [x] 3 Nov (8): advisor moved to Gemini 3.1 Flash-Lite (owner's budget pick) with RAG over guides, products, FAQs, Journal posts and saved NIH NCCIH pages, plus Google Search grounding with citations and Google's Search Suggestions chip; Anthropic SDK removed; fake Gemini API for tests. Tests: phase1 47/47, phase2 60/60, aff 55/55, batch3 15/15.
- [x] 3 Nov (9): science palette + microscopy-style cell artwork (`/art/cells-*`): homepage evidence band, advisor promo, guides header; TODO items for the remaining particle shapes and missing advisor sources.
- [x] 3 Nov (10): science look extended: advisor card, every guide header, quiz, About (DNA helix); realistic nuclei; social templates (`npm run social`, 15 PNGs in design/social).
- [x] 3 Nov (11): V2 test print labels (`fullLabelSvg({ v2: true })`, 5 bottle PDFs); CoQ10 infographic in the molecular-city style (`npm run infographic`).
- [x] 3 Nov (12): turmeric art redrawn as the recognisable curcumin ball-and-stick (labels, website, social).
- [x] 4 Nov (13): ball-and-stick atoms as rounded tiles (cross language) with CPK oxygen/nitrogen/phosphorus colours; turmeric V2 label re-centred; CoQ10 V2 label shows a ring close-up; magnesium and creatine infographics; ATP / phosphocreatine / creatine skeletons from PubChem 2D; orange-spur logo mockup.
- [x] 7 Nov (14): ashwagandha infographic (bead-built root, withaferin A and cortisol from PubChem 2D, 5% standardization grid, safety panel); caption overflow warning; spur colour comparison (orange / green / teal).
- [x] 7 Nov (15): ashwagandha infographic redrawn: shaded forking taproot with rootlets, ground line, oval leaves and orange berries in papery husks; larger hexagons (per-topic `hexR`) and bolder molecules (`ballStick` `weight`, `zoomAt: 'centre'`).
- [x] 7 Nov (16): SEO pass before launch (crawl of all sitemap pages): keyword product titles (`lib/seo.ts`), site metadata aligned to the core range, default Open Graph image, guide share images recoloured, policy descriptions, US spelling (+ live SQL); `docs/CONTENT_PLAN.md` (12 launch posts, 4-week social calendar, launch-day SEO checklist).
- [x] 7 Nov (17): Journal posts 1–4 from the content plan (`content/journal/`, drafts SQL via `scripts/journal-sql.ts`); new sources checked (Hultman 1996 abstract, Salve 2019 and Langade 2019 timepoints, Mastrofini 2026 combination trial, NCCIH); mobile tables in posts scroll instead of being cut off.
- [x] 7 Nov (18): "Ask AI" pill in the mobile header beside the menu button (icon only under 370px) and "Ask Noovit AI" as the first item in the mobile menu; the floating advisor pill is removed (it covered content and the cookie banner). Journal drafts SQL run by the owner.
- [x] 7 Nov (19): Journal posts 5–8 (creatine hair loss, magnesium timing, creatine for women, lion's mane forms) with new sources checked (van der Merwe 2009, Lak 2025, Smith-Ryan 2021/2025, Schuster 2025 timing); all 8 scheduled Mon/Thu from 16 Nov via `supabase/manual/2026-11-07-journal-schedule.sql` (tested on a copy of the live state). Sitemap clean-up: image entries, two descriptions fixed, short product descriptions padded; 46/46 sitemap URLs pass on a live-mode, placeholders-off build.
- [x] 7 Nov (20): Journal posts 9–12 (KSM-66 vs Sensoril, turmeric vs curcumin, how to read a Supplement Facts label, ubiquinol vs ubiquinone) scheduled 14–28 Dec; journal SQL now keeps holds and Admin edits but syncs SEO fields; SEO checks built into `scripts/journal-sql.ts`; post share images (`/journal-image/<slug>`, shared `lib/share-card.ts` with guides), BreadcrumbList + image + publisher logo in post JSON-LD, post images in the sitemap.
- [x] 7 Nov (21): Journal posts 13–14 (creatine and kidneys; magnesium for leg cramps) scheduled 4 and 7 Jan; sources re-checked against the PubMed abstracts (de Souza e Silva 2019, Cochrane 2020, Roguin Maor 2017).
- [x] 8 Nov (22): soft launch via preview link (no public launch: Stripe webhook secret, live keys and email missing in production; medical review pending). Emails now always reply to the support inbox (`EMAIL_REPLY_TO`, default hello@noovit.com); footer tagline updated. Found: noovit.com redirects to www (fix in Vercel), no MX records for hello@; Resend and inbox steps in the TODO.
- [x] 12 Nov (23): owner confirmed done: noovit.com is the primary domain (www redirects to it), Resend set up for noovit.com, inbox for hello@noovit.com.
- [x] 14 Nov (24): medical reviewer brief and Upwork job post (`docs/REVIEWER_BRIEF.md`).
- [x] 14 Nov (25): labels: V2 front is the default for all bottle and tub print labels (creatine tub converted); products without molecule/shape art get a bead-sphere fallback; "Made in the USA" removed from labels; other-ingredients wrap fixed; product images bumped to photo-v11.
- [x] 14 Nov (28): label edges now curve round the bottle in the photo mockups (no more square corners); warm cream line-up shots grouped closer, like a studio shot (MOCKUP_VERSION photo-v14).
- [x] 14 Nov (27): photo mockups get studio lighting on the label (edge shadow, specular highlight, matte grain, lit top lip, bottom shadow) so the dark labels look printed, not pasted (`lib/labels/photo.ts`, MOCKUP_VERSION photo-v13).
- [x] 14 Nov (26): new label "E2 dark" (owner's pick, Thorne-like minimal): deep product-colour wrap, bigger wordmark, smaller name, even spacing, white Facts/Info cards; CoQ10 → plum, Turmeric → saffron on charcoal with a 900 mg hero number. Wired into every print label, the creatine tub and the website photos; colour SQL for the live DB.
- [x] 14 Nov (29): hiring briefs for the Upwork agent in `docs/hiring/` (README + 01 RD/RDN reviewer, moved from `docs/REVIEWER_BRIEF.md`; 02 FDA/FTC regulatory review of labels and claims; 03 product photographer, on hold).
- [x] 16 Nov (30): product photos switched to a photoreal studio template (owner's render) with the approved label mapped on and the template's real lighting (`lib/labels/studio.ts`; MOCKUP_VERSION studio-v1). Launch social set (`npx tsx --conditions=react-server scripts/launch-posts.ts` → `design/social/launch/`: brand intro, launch post, launch story, 5 product cards). `sharp` added as a direct dependency. Notion: the four Noovit proposals approved (To do).
- [x] 16 Nov (31): studio photos moved to the template with the soft natural shadow (studio-v3); label readiness audit of the six core labels (`docs/LABEL_READINESS.md`): all FDA basics present; open: organic wording on Lion's Mane, Mg 275 mg COA, type size (reviewer), lot/best-by, KSM-66 trademark line, printed sample. Lion's Mane facts amount printed as 1,000mg.
- [x] 17 Nov (32): group shots fixed: bottles composited onto one shared studio backdrop (`studioGroupPng`: per-row quadratic backdrop fit, bottle/label/shadow as a difference image, tapered edges), no more tiles; launch posts re-rendered.
- [x] 17 Nov (33): dietitian feature: `ADVISORS` + `REVIEW_LOG` (data/content.ts) drive the homepage panel (honest copy: reviews guides/articles, not "expert formulated"), About section, `/experts/<slug>` profile (Person schema, sitemap), and "Reviewed by" on guides, product research panels and Journal posts. Brief 01 accepts EU/UK-registered dietitians. Organization schema now has the Sheridan WY address.
- [x] 17 Nov (34): Next.js 16.4.2 → 16.4.6 (npm audit advisory GHSA-mfr8-8qww-v76h fixed); "Paid advisor" labels removed (owner: advisors' quotes aren't product endorsements). Admin 404 explained: /admin is hidden behind the ADMIN_PATH secret address (USER_GUIDE); Lion's Mane/CoQ10 missing from the live table → Admin → Products → Import launch catalog adds them (hidden).
- [x] 17 Nov (35): Ahrefs audit reviewed (`docs/SEO_AUDIT_2026-11-17.md`): all issues come from the pre-launch gate except harmless redirect notices; sitemap now lists only the homepage pre-launch (no more "noindex page in sitemap").
- [x] 17 Nov (36): iron warning boxed on the Facts side (21 CFR 101.17(e)) + on the product page; biotin lab-test note on label and product page; email removed from labels; front bottom block raised 4 units (safe zone); light product colours get deeper label paper (biotin readable; core six unchanged); Admin → Products shows "Add missing launch products" even when the table isn't empty; SQL to add CoQ10 (`supabase/manual/2026-11-17-add-coq10.sql`). MOCKUP_VERSION studio-v4.
- [x] 17 Nov (37): owner ran the CoQ10 SQL and the best-seller reset; Lion's Mane and CoQ10 are active. Seed `bestSeller` flags set to false (no badge before real sales).
- [x] 17 Nov (38): website tidy-up for launch: particle/cell/helix art removed everywhere (homepage, quiz, guides, About); full-bleed studio hero (`public/images/lineup-hero.png`), goal tiles with studio photos, line-up images (`scripts/site-images.ts`, `--studio` backdrop); Thorne-inspired homepage: duplicate trust row and approach block removed, quiz as a lifestyle split (runner photo), newsletter with a sprinter photo (Unsplash License); pets teaser last; advisors two spots, no placeholder note; Best Sellers section + nav and Pets nav hidden until real; top nav in caps; drawn tubs/bundles on the studio grey; quiz explains the 10%-off welcome code and tags subscribers with their goal; blog posts get an "In this article" table of contents (H2 anchors); creatine data SQL (`supabase/manual/2026-11-17-creatine-data.sql`).
- [x] 17 Nov (39): cream/sage backdrops (mask compositing), homepage reordered per owner (4 goal tiles, subscription, Lion's Mane highlight masonry, pets → FAQ → shorter newsletter last), sports photos incl. women. Owner ran the creatine SQL and redeployed.
- [x] 18 Nov (40): bottle whites warmed to the backdrop (`warm()` in studio.ts), hero on sage, H1 −15%, bigger Lion's Mane highlight, creatine and Mushroom Clarity+ shown on the studio bottle (owner's call, tub render pending), reviews placeholder note removed, newsletter photo taller, photos swapped for fit/energetic athletes (owner: no tired or unflattering shots).
- [x] 19 Nov (41): placeholders (example reviews, ratings, advisors) off by default: they show only if Settings says "on"; product ratings appear only from real reviews. Creatine stat strip fixed.
- [x] 19 Nov (42): new-category research saved (`docs/research/NEW_CATEGORIES_WHITE_LABEL.md`): top 4 = nHA toothpaste, sleep apnea test referral, personalised-pack test, paid digital program; blood tests and supplement-line reports alongside.
- [x] 19 Nov (43): sleep/snoring device sourcing saved (`docs/research/SLEEP_DEVICES_PRIVATE_LABEL.md`): verified OTC 510(k) list, suppliers, distributor duties.
- [x] 19 Nov (44): Creatine for Women (same powder, berry label, women's copy and FAQ, quiz shows it to women) and Creatine Hydration+ (Supliful Creatine Hydration Powder, hidden until priced); sodium and potassium Daily Values added to the facts panel.
- [x] 19 Nov (45): renamed to Creatine for Her; IHD Lab and imaware added to the lab-test research; owner: launch without waiting for the medical reviewer, keep "organic" and "KSM-66®" as Supliful lists them; test suites 47/60/55/15 pass.
- [x] 19 Nov (46): product testing labs researched (`docs/research/PRODUCT_TESTING_LABS.md`): Advanced Labs for site COAs (~$800 for 3 products); Amazon/TikTok also need the factory's GMP certificate.
- [x] 19 Nov (47): "organic" removed from Lion's Mane everywhere (Supliful's own guidance); live-DB SQL added; Supliful legal and GMP pages summarised in the TODO.
- [x] 19 Nov (48): owner ran the remove-organic SQL; next-steps checklist at the top of the TODO; IHD Lab at-home menu reviewed and enquiry drafted (`docs/research/IHDLAB_ENQUIRY.md`).
- [x] 19 Nov (49): people and pets expansion action plans from the owner's Gemini research, with claims checked (`docs/research/EXPANSION_ACTION_PLANS.md`).
- [x] 19 Nov (50): keyword gap research for people and pets (`docs/seo/`).
- [x] 19 Nov (51): Women's Health hub (/women, first in nav, homepage banner), Nutrient Check waitlist page (leads with iron/ferritin after the Search Atlas data), 6 new sourced Journal posts and schedule SQL.
- [x] 19 Nov (52): card prices without strikethrough; supplier catalogues (tests, pets, digital/wearables); Stripe expansion plan; FourFive-style scene-shot drafts.
- [x] 20 Nov (53): owner photos placed across Women's Health, homepage, Journal covers and Pets; Pets repositioned to at-home checks first.
- [x] 20 Nov (54): For Her badge on 5 labels + card tag; front-panel exports for Gemini.
- [x] 20 Nov (55): Gemini scene text fixes; Women hero fade + masonry; Pets masonry; Men's Health hub; homepage reorder (hero, goals, subscription, Women, Men, Pets, community, quiz, FAQ, newsletter).
- [x] 20 Nov (56): scene-shot bottle base and cap fixed; scenes on homepage/men; tests hub + 10 kit pages; Pets button; cart icon.
- [x] 20 Nov (57): tests hub grid; admin subscribers source filters + waitlist counts + kit column + export; waitlist confirmation emails (tests, pets).
- [x] 20 Nov (58): descriptive URLs for hubs, tests and products with 301 redirects (lib/urls.ts).
- [x] 20 Nov (59): Ahrefs keyword plan (`docs/seo/KEYWORD_PLAN.md`): 72 keywords tiered by KD; keyword titles for products (incl. drafts), tests and 4 articles; new Vitamin D and A1c kit pages; journal checker understands the new product URLs; `2026-11-20-journal-keywords.sql` replaces the 19 Nov schedule.
- [x] 20 Nov (60): SEO and feed audit: structured data on every page, title/description lengths, /pets indexed, richer Product JSON-LD, Google/Meta/TikTok feeds with gallery images, shipping, highlights, product type and campaign labels; `scripts/seo-audit.mjs`.
- [x] 20 Nov (61): SEO master spreadsheet from all Ahrefs data (screenshots + saved pages): keywords with tiers and target pages, topic clusters, 62 questions with draft snippet/LLM answers and sources, related terms (`scripts/seo-master.py`, `data/seo-questions.json`).
- [x] 20 Nov (62): Men's range (Creatine for Men, Magnesium for Men), labels and print files, quiz versions, men's photos on the Men's Health hub (sections with fact tiles, gallery), labels wrapped onto the 3 product photos.
- [x] 20 Nov (63): guide template with answer-ready blocks (short answers, dosage/timing/comparison tables, question headings, FAQ + DietarySupplement data) filled for magnesium, creatine and ashwagandha; `/llms.txt`.
- [x] 20 Nov (64): Men's Health live: header nav, homepage section, footer links (Women's, Men's, At-Home Tests), sitemap; men's versions fall back to the regular products until active.
- [x] 20 Nov (65): answer-ready blocks for lion's mane, CoQ10 and turmeric; new pillar guide /guides/magnesium-glycinate.
- [x] 20 Nov (66): new evidence guide /guides/biotin (answer-ready blocks; 19 sources opened, ODS/FDA items flagged for the owner to confirm).
- [x] 20 Nov (67): Women's/Men's hubs: every photo once (gallery skips used photos, ends flush), Men's runners under the creatine photo and one photo per later section, no For Her products or tags on the Men's page (Ashwagandha + Stack off; Magnesium shown without the tag), no men's products on the Women's page.
- [x] 20 Nov (68): Ashwagandha label without For Her badge (unisex), back on Men's page; DMARC record live; lab enquiries ask for branded kit/results emails; lead-magnet programs planned in the TODO.
- [x] 20 Nov (69): 7 more at-home test kits (B12, hs-CRP, kidney, liver, AMH, PSA, STI) + categories; test-kit margin model spreadsheet.
- [x] 20 Nov (70): stacks (4 live + 2 hidden), /stacks folder-style page, Complete-the-stack cards, cart pairings + swap-to-stack, studio group shots for bundles; STI privacy (no tags on page, unnamed in emails) and STI organisms illustration (scripts/sti-art.ts).
- [x] 20 Nov (71): 7 finished guides public + indexable pre-launch (lib/public-early.ts); STI figure accuracy pass; bead-style figures for 7 more kits (PubChem molecules: cortisol, testosterone, 25(OH)D, T4, cholesterol, estradiol; red blood cells), scripts/test-art.ts; stack folder restyled in site palette.
- [x] 21 Nov (72): 3D molecule figures (PubChem 3D conformers, data/molecules3d.json); test<->supplement links (lib/test-pairings.ts) on kit and product pages; evidence-file guide prototype on magnesium glycinate (GuideToc scroll-spy, Reveal); test kit page redesign (test panel card, numbered marker cards); crawler files no longer noindex; docs/SEARCH_CONSOLE_SETUP.md.
- [x] 21 Nov (73): shared 3D renderer lib/labels/molecule3d.ts; infographics and meet-the-molecule posts converted to 3D (CoQ10 conformer computed with RDKit from PubChem, labelled); new creatine molecule post.
- [x] 21 Nov (74): creatine infographic muscle redrawn as a fleshy skeletal-muscle fascicle (lit cylinder fibres, sarcomere bands, cut ends with myofibrils); Search Console done (owner).
- [x] 21 Nov (75): creatine products shown as tubs from the owner's renders (lib/labels/tub.ts; studioPhotoPng and studioGroupPng use them; MOCKUP_VERSION studio-v14).
- [x] 21 Nov (76): homepage Pets teaser ~40% shorter (fixed 28rem); /at-home-tests grouped by category with sticky jump links, pet kits moved to /pets only (link at the end); mosaic tile corners on the tests hero, kit cards (orange on hover) and the test panel card; hero image slot ready.
- [x] 21 Nov (77): at-home tests hero image (owner's kit-box render); owner's Gemini-edited CoQ10 infographic saved for reference.
- [x] 21 Nov (78): pre-launch audit: 84-page crawl (desktop + phone, axe), SEO + feeds, two reviews (payments/security, claims/legal); fixes in 8a3915c, 7e1a388, d7fb1f5; report and owner checklist in docs/LAUNCH_AUDIT.md.
- [x] 21 Nov (79): Journal off the top nav, lighter/tighter nav type; footer Legal column (Sports, quiz, reviews links removed); payment logos (components/brand/PaymentIcons.tsx); stack names on folder tabs.
- [x] 23 Nov (80): anatomy visual briefs (design/briefs/ANATOMY_VISUALS.md); first anatomy image on the Women's Health strength section and a new lifestyle block on Creatine for Her (lib/lifestyle.ts); women's strength copy aligned with the evidence.
- [x] 23 Nov (81): advisor resilience (Search-quota and overload fallbacks, gemini-3.5-flash-lite); Perimenopause, Decoded: research (2 files, all sources opened), outline, landing page with animated hero and email-only sign-up.
- [x] 23 Nov (82): anatomy lifestyle images on 8 product pages (Creatine for Her, Turmeric, Iron, Magnesium, Ashwagandha, Creatine, Lion's Mane, CoQ10 with mitochondria inset); program page pastel rhythm and photos; lilac token.
- [x] 24 Nov (83): supplier outreach v3 (17 kits, STI safeguards, Choose Health + My Labs Direct, contact order in 3 waves) and a Notion supplier tracker (30 suppliers with status, wave, contact, next step)
- [x] 24 Nov (84): hello@noovit.com moved to Gmail (Google MX + SPF in Vercel DNS); outreach drafts signed with hello@
- [x] 24 Nov (85): EIN received; TODO reordered into the post-EIN path (bank → Stripe → live keys → affiliates → Merchant Center → launch)
- [x] 24 Nov (86): site live early for the bank review; public checkout held until live Stripe keys (stripeLive), friendly 'orders open soon' message
- [x] 24 Nov (87): homepage reorder (quiz → Pets → community → the dose on the front → FAQ)
- [x] 24 Nov (88): 'dose on the front' → 'Every dose clearly labeled' sitewide; at-home tests on the shop page (tab + section, shared KitCard)
- [x] 24 Nov (89): coming-soon mode for all products (ORDERS_OPEN switch, Notify me form on product pages, cards, stacks, quiz)
- [x] 24 Nov (90): homepage hero = supplements + test kits scene (scripts/hero-mix.ts → public/images/hero-mix.jpg); hero text mentions tests
- [x] 24 Nov (91): mosaic cross fixed on the creatine tub renders (scripts/fix-cross.ts); logo PNGs for AI renders (design/brand); image audit
- [x] 24 Nov (92): perimenopause email series (starter kit + 6 weeks via daily cron, program_enrollments migration 0008), printable starter kit page
- [x] 24 Nov (93): catalog clean-up SQL (hide 3 unconfirmed products, shellfish warnings) and seed
- [x] 24 Nov (94): brand kit (scripts/brand-kit.ts: logos, social avatars/banners for 6 platforms, email logo, Gmail signature page), emails show the logo image, starter kit and 404 page carry the logo
- [x] 24 Nov (95): Vapi phone agent "Noovit Care": setup guide, system prompt and first message (docs/vapi), knowledge file built from the catalog (`npm run vapi:knowledge`)
- [x] 24 Nov (96): Stripe sandbox webhook + customer portal; staff/preview see buy buttons in coming-soon mode; Write a Review hidden until real reviews
- [x] 24 Nov (97): hid 9 products not matched to a Supliful formula (SQL + seed); Vapi knowledge rebuilt
- [x] 24 Nov (98): Creatine Hydration+ matched to Supliful, priced $36 (SQL + seed); Supliful pricing-tier finding logged
- [x] 24 Nov (99): Vapi agent handles supplier/lab call-backs; end-of-call webhook emails summaries to the support inbox
- [x] 25 Nov (100): brand line 'evidence-led wellness' sitewide; homepage pillars strip; kit cards with service-line mosaic tiles; signature builder page; /coming-soon redirect; Rocktomic price list saved
- [x] 25 Nov (101): audit round 2 (177 tests, live checks), advisor fixes (status, kits, lab results, cut-offs), admin Store status + People waiting panels, account page copy, IHD API notes, advisor model comparison
- [x] 25 Nov (102): customer account dashboard (/account): passwordless sign-in link + 30-day session, orders + tracking, subscriptions + Stripe portal, test-kit status, email preferences; portal-link rate-limit bug fixed; batch3 31 tests
- [x] 25 Nov (103): full account area: overview, orders + order page (progress, receipt, reorder, help form), subscriptions (skip/pause/cancel on-site), tests, profile + address, emails & privacy (data download, delete request); batch3 49 tests
- [x] 25 Nov (104): account: bottom navigation bar on phones (owner), compact overview tiles; batch3 52 tests
- [x] 26 Nov (105): account: Continue with Google (OAuth code flow, state cookie, verified email only; on when GOOGLE_CLIENT_ID/SECRET set); batch3 58 tests
- [x] 26 Nov (106): signed in after checkout (checkout cookie + /api/account/after-checkout), 7-day View-your-order link in the confirmation email, checkout prefill for signed-in customers, Notify me list (migration 0009, account overview, admin Most asked for); batch3 70 tests
- [x] 26 Nov (107): owner ran migration 0009 (Notify me list) in the Noovit project
- [x] 26 Nov (108): Google sign-in live (owner tested); move the OAuth project to the noovit.com Google account before launch
- [x] 26 Nov (109): "now open" emails to the Notify me list (Admin → People waiting button, once per person, kits wait); found 8 unconfirmed products still public (hide SQL not run) → TODO; batch3 77 tests
- [x] 26 Nov (110): live Stripe account activated; webhook picks STRIPE_WEBHOOK_SECRET_LIVE when the live key is in; owner to add the live webhook + portal in the Dashboard (connector dropped)
- [x] 26 Nov (111): live Stripe key, webhook secret, portal and public details set by owner; site redeployed in live mode
- [x] 26 Nov (112): Notion "Noovit — Gemini prompts" list (13 prompts with uploads, formats, uses); Supliful reply sent by owner
- [x] 26 Nov (113): Supliful answers recorded (manual orders at launch, cost formula confirms 31 Oct margins, GMP/COA plan, order samples now)
- [x] 26 Nov (114): shipping times aligned with Supliful (ships 2–5 business days, USPS 2–4): policy, FAQs, product structured data, Google feed, advisor, phone agent, Google Customer Reviews estimate
- [x] 26 Nov (115): launch price rise (Mg $32, CoQ10 $32, Creatine $34, stacks $52/$56/$57): SQL, seed, price list, CLAUDE.md
- [x] 26 Nov (116): samples go straight to a US photographer (brief 03 ready to post, now includes a print check); not a launch blocker
- [x] 26 Nov (117): reviewer programme (admin invite → personal review link → reviews labelled "Free sample"; migration 0010); batch3 85 tests
- [x] 26 Nov (118): owner: no free-sample reviews; admin invite form removed (code dormant)
- [x] 26 Nov (119): Supliful API researched: automation = hidden Shopify store + Admin API (notes saved); Stripe sync done by owner
- [x] 27 Nov (120): feeds + sitemap made per-request (were stale at build), feed/structured-data availability follows coming-soon; discovery plan (Merchant Center, ChatGPT merchants, Bing; no GBP; no extra logins)
- [x] 27 Nov (121): shopping channel plan (launch: Microsoft, Meta, Pinterest, Perplexity; later: TikTok Shop, Amazon, Walmart); Bing Webmaster Tools done by owner
- [x] 27 Nov (122): social banners use the fixed corner shape (was a random tile scatter); X header text no longer overlaps the bottles
- [x] 27 Nov (123): ChatGPT shopping feed /feeds/openai.jsonl (OpenAI file-upload spec); batch3 79 tests
- [x] 27 Nov (124): live shop still showed old prices (stale catalog cache after the SQL + Admin save): cache bumped to catalog-v5 and every store cache now also expires every 5 minutes
- [x] 27 Nov (125): Microsoft Ads (Bing) UET tag 97296488 (setting bing_uet_id; opt-out + no health pages; purchase/cart events)
- [x] 27 Nov (126): PageSpeed mobile: third-party tags deferred to first interaction / 3.5 s after load (checkout immediate), store-wide loading spinner removed (streamed the hero late), hero via next/image (AVIF/WebP), contrast + Ask AI label fixes
- [x] 27 Nov (127): guarantee → 90-day first-bottle guarantee everywhere; Merchant Center shipping + returns done by owner; Vercel Web Analytics PR #1 merged
- [x] 28 Nov (128): homepage pillars strip removed; quiz shows no products in pregnancy/breastfeeding; test pages get How it works steps + 2 matching stacks; every guide has the left contents sidebar + Related guides; kit packaging drafts modelled on the kit cards
- [x] 29 Nov (129): Supliful setup pack: `docs/SUPLIFUL_SETUP.md` (8 products, files, names, max Pro price for ~$15 first-order margin, SKU tracker), labels re-rendered and checked (no warnings, template sizes), `supabase/manual/2026-11-28-supliful-skus.sql` ready to fill (skips blanks, re-runnable); confirmed stacks need no SKU
- [x] 3 Dec (129): CLAUDE.md updated (suppliers: Supliful manual orders, ODF offer; Choose Health approved + kit prices; label info panel on colour; facts-only feeds; guarantee; social workflow); new portable brand brief docs/NOOVIT_CONTEXT.md for Gemini/Search Atlas
- [x] 3 Dec (130): test kits ready for Choose Health: kit pages match their tests, hs-CRP/PSA/STI hidden with redirects, kit checkout (DOB/sex/state, consent), kit_orders (migration 0011), Choose Health API client + webhook, admin manual/retry, kits out of Supliful export and Klaviyo; e2e suite kits.mjs
- [x] 3 Dec (131): kits across the site (legal pages, FAQ, data export/delete, advisor, llms.txt, phone agent, admin status, registration step, no analytics on kit purchases), test + supplement bundle on the kit form, FDA notification draft, brand brief; all suites pass (phase1 48, phase2 60, aff 55, batch3 81, kits 41)
- [x] 3 Dec (132): migration 0011 run by owner; Choose Health placeholders ignored (no false "connected", webhook refuses placeholder keys); "two packages" note for kit + supplement (buy box, success page, order email); 7 sellable kits in the Google and ChatGPT feeds (facts only, Medical Tests category, no returns flag; never Meta/TikTok); IndexNow (key file, auto-ping on product/post save, admin button); horizontal discreet kit box drafted next to the tall one (feeds use it). kits 49/49, batch3 81/81.
- [x] 3 Dec (133): indexing check: site fully indexable (79 sitemap URLs, all 200, self canonicals, no noindex); Search Console guide refreshed (resubmit sitemap, request indexing, Bing import; IndexNow from the other session's build); TODO points 8 and 9 updated (FDA notification draft ready); factcore integration plan `docs/FACTCORE_INTEGRATION.md`
- [x] 3 Dec (134): bottle labels re-rendered at 6" × 2.5" trim (6.25" × 2.75" with bleed) for Supliful's editor (design centred, colour fills the extra height, edge stripe full height), 6" × 2.25" copies kept; all label files regenerated from current code (tubs had been stale); setup guide updated
- [x] 3 Dec (135): Supplement Facts "blended" option (white type in a white hairline box on the label colour, owner's UK reference) for bottles and tubs; previews for six products; print default unchanged until Supliful confirms.
- [x] 3 Dec (135): Supliful Creatine editor confirms the tub size (11" × 3" trim, 11.25" × 3.25" with bleed); tub PDFs match, RGB, < 0.5 MB
- [x] 3 Dec (136): Supliful pack zip (8 products: labels both bottle sizes, previews, SKUs NV-*, prices, descriptions, setup steps, white-facts email); horizontal kit box tightened (bigger name, 3.5" lid, wordmark on the edge, back panel with markers + how it works).
- [x] 3 Dec (137): Turmeric label paper → ochre #8C6410 (owner: lighter), Creatine for Men → charcoal #232327; Creatine for Men added to the Supliful pack (NV-CREAHIM-281); options sheet `design/label-v3-2026-11/turmeric-paper-options.png`; MOCKUP_VERSION v16.
- [x] 3 Dec (138): Creatine for Men tub photo recoloured navy → charcoal + gold in the line-up render (white type, cross and shading kept); MOCKUP_VERSION v17.
- [x] 3 Dec (139): Turmeric photo highlight toned down (`HIGHLIGHT_BY_SLUG` in lib/labels/studio.ts, 0.2 vs 0.6) so the ochre reads like the print; Supliful pack photos added and updated; MOCKUP_VERSION v18.
- [x] 3 Dec (140): vivid label colour preview (not applied); Supliful email asks about gloss/matte and CMYK.
- [x] 3 Dec (141): Merchant Center suspension (coming-soon pages in the feed): all shopping feeds now list only buyable items (empty until orders open); 40 feed links checked as Googlebot (all 200); owner steps for the review on launch day
- [x] 3 Dec (141): glossy photo option (specular highlight) built and previewed, off until gloss labels are confirmed; TODO: ask Supliful/ODF about lamination.
- [x] 4 Dec (142): owner added 9 products in Supliful (custom SKU IDs NV-*); SKU SQL filled incl. Creatine for Men (+ sets it active); all-in-one SQL ticked; margins checked against Supliful's delivered costs.
- [x] 4 Dec (143): Choose Health email (API, price, states, packaging, clinician); TODO: IndexNow + Vapi ticked, Supliful gloss questions dropped (regular labels), Microsoft/Meta/ODF/UK-samples notes.
- [x] 4 Dec (144): owner ran the SKU SQL; Creatine for Men live in the shop ($34, coming soon until orders open), checked on noovit.com.
- [x] 4 Dec (145): admin sidebar navy with white text (owner); products-page SKU warning counts only products on sale.
- [x] 4 Dec (146): Strength Stack for Men switched to Creatine for Men + Magnesium Sleep+ and set active (seed + SQL for the live DB), shown in the Men's Health strength section.
- [x] 4 Dec (147): Admin → Products: search (name/slug/SKU), filters (type, status, singles/bundles, SKU), click-to-sort column headers (name, type, status, price, as low as, SKU), all in the URL; checked in a browser.
- [x] 4 Dec (148): search + click-to-sort on every admin list (orders, customers, subscriptions, subscribers, reviews, discounts, affiliates, abandoned, fulfilment, collections, blog) via shared components/admin/list.tsx; filter pills keep search/sort; browser smoke test of all 13 pages.
- [x] 4 Dec (149): Choose Health reply: kits ship to NJ now (only NY/RI excluded: kit form, policies, FAQ, advisor, Vapi knowledge, test); box drafts resized to their 7" × 4.2" × 1.5" white-label box; reply email + call sheet.
- [x] 4 Dec (150): My Labs Direct partner enquiry + Spot call script (white label without upfront cost).
- [x] 4 Dec (151): Ash replied: $50K annual minimum, not a fit; My Labs Direct partner form sent by owner.
- [x] 4 Dec (151): Pets removed from Noovit completely (separate brand Pawsvit in its own repo, Humasci/noovet): `/pets` + pet test pages redirect; Pets nav/button/homepage teaser/footer link, shop type, pet products, pet kits and category, pet FAQs/images/vets/reviews, `species`, pets waitlist source (Admin stat, email, analytics), feed category, Stripe tax code removed; `--color-pets*` renamed `--color-warm*`; pet research docs moved to `docs/` in the Pawsvit repo (Humasci/noovet).
- [x] 4 Dec (152): Gemini site audit checked claim by claim (`docs/research/GEMINI_SITE_AUDIT_2026-12-04.md`): stale "choosing a lab partner" copy replaced (homepage, tests page, waitlist email), trust bar uses "90-Day First-Bottle Guarantee"; price/guarantee conflicts were Google-cache staleness; owner decisions added to the TODO.
- [x] 4 Dec (152): merged the pets removal (Pawsvit moved to Humasci/noovet); phase1 counts updated to 40 products / 400 prices; all suites pass (48, 60, 55, 81, 50).
- [x] 4 Dec (151): Pets removed from Noovit completely (separate brand Noovet in its own repo, Humasci/noovet): `/pets` + pet test pages redirect; Pets nav/button/homepage teaser/footer link, shop type, pet products, pet kits and category, pet FAQs/images/vets/reviews, `species`, pets waitlist source (Admin stat, email, analytics), feed category, Stripe tax code removed; `--color-pets*` renamed `--color-warm*`; pet research docs moved to `docs/` in the Noovet repo (Humasci/noovet).
- [x] 4 Dec (152): Gemini site audit checked claim by claim (`docs/research/GEMINI_SITE_AUDIT_2026-12-04.md`): stale "choosing a lab partner" copy replaced (homepage, tests page, waitlist email), trust bar uses "90-Day First-Bottle Guarantee"; price/guarantee conflicts were Google-cache staleness; owner decisions added to the TODO.
- [x] 4 Dec (153): Gemini audit decisions applied: first-bottle guarantee wording, new `/shop` and `/at-home-tests` titles, 5 kits live at launch (9 more hidden + redirected), homepage tests row uses Perimenopause, Thyroid, Heart & Metabolic, Stress. Pet brand renamed Noovet.
- [x] 4 Dec (153): merged the Gemini audit changes (first-bottle wording, titles, 5 launch kits); tests moved off hidden kits; all suites pass (48, 60, 55, 81, 50).
- [x] 5 Dec (154): guide sidebar: current section as a navy pill (white text), thicker navy progress bar (owner: navy accents rather than a solid navy sidebar on public pages).
- [x] 5 Dec (155): 9 Journal feature images (owner, Gemini still lifes; no text or numbers) in public/images/journal/, wired via JOURNAL_COVERS in lib/blog.ts (no SQL; an Admin-uploaded cover still takes priority).
- [x] 5 Dec (156): Journal image SEO: descriptive alt text per cover (title as fallback), width/height (no layout shift), cover loaded first on the article, share tags and BlogPosting structured data carry the image size and description.
- [x] 5 Dec (157): anatomy images batch 2 on product pages (lib/lifestyle.ts): Creatine Hydration+ (doses), and caption-only (no doses, products hidden) Collagen + skin close-up, Biotin + follicle close-up (lab-test note), Glucosamine, Probiotic, Vitamin D3 & K2; zip file names were mixed up, images placed by content.
- [x] 5 Dec (158): anatomy image SEO (topic-led alt text for all 14, async decoding, product pages list them in the sitemap); standing rule in CLAUDE.md: every image the owner sends gets SEO treatment.
- [x] 5 Dec (159): web-optimised images: blog covers (article + Journal list) and product anatomy images go through next/image via components/ui/SiteImage.tsx (AVIF/WebP, responsive sizes; e.g. 174 KB JPG → 21 KB AVIF); remote Admin uploads fall back to <img>.
- [x] 5 Dec (160): ORDERS_OPEN=true set in Vercel and redeployed (owner: end-to-end test); live check: Add to cart, Google feed 15 items in stock, kit checkout still closed.
- [x] 5 Dec (161): white Supplement Facts are now the default for every print label (design/labels re-rendered); 10+ row panels slightly denser so Turmeric also fits 6" × 2.25"; Supliful pack refreshed (Turmeric in both sizes).
- [x] 7 Dec (162): owner's Supliful Turmeric mockup showed guide lines (preview PNG uploaded); preview PNGs renamed (*.guides.png in design/labels, *-PREVIEW-do-not-upload.png in the pack) + warning in the pack's PRODUCTS.md.
- [x] 7 Dec (163): owner replaced the Turmeric label in Supliful; mockup clean.
- [x] 7 Dec (164): exclude what isn't for sale: goal pages with no active product → 404 + out of menu/footer/goal tabs/sitemap (liveGoalSlugs); test kits out of the sitemap + noindex until KITS_OPEN and orders open; feed links checked as Googlebot (15/15 OK).
- [x] 7 Dec (165): Merchant 'misleading health claims' (CoQ10, Focus Stack): product page shows a neutral research teaser instead of the guide summary (guide keeps the full research); CoQ10 site copy leads with cellular energy (seed + SQL for live DB); anatomy caption without heart wording.
- [x] 7 Dec (166): CoQ10 SQL run by owner; CoQ10 and Focus Stack pages checked live: no heart claims left (only the safety note and the anatomy image's description).
- [x] 7 Dec (167): shopping feed enriched (facts-only descriptions, highlights, product details, MPN, price band) + /feeds/products.xml alias for Microsoft.
- [x] 7 Dec (168): failed deploy fixed (products.xml re-exported route config, which Next.js forbids); live: products.xml 200, 15 items, 9 with MPN, product details. Lesson: run a full next build before pushing new routes.
- [x] 7 Dec (169): feed audit applied: hand-written titles (brand + ingredient + dose + count, ≤70 chars, no nicknames like Sleep+), product_type 3 levels (Supplements > goal > ingredient / Bundles; stacks take their first bottle's goal). Build + batch3 81/81 + kits 50/50.
- [x] 8 Dec (170): Choose Health call notes saved (API without minimum, manual ordering now, results toggle off, critical-results contact).
- [x] 8 Dec (171): Choose Health API made sandbox-ready: Admin → Fulfilment → Choose Health connection page (status, webhook address, kit → product mapping with cost and margin, sandbox-only test order), looser product-name matching (exact, else one unique contains-match), existing-customer reuse on duplicate email, "plain packaging" removed from kit copy (their box is branded). kits e2e 54/54.
- [x] 8 Dec (172): Merchant Center 'destination URL down' re-check: every feed link/image 200 for Google's crawlers, no product-page errors; newsletter pop-up switched off on product pages (Shopping landing pages); owner steps for the next review in the TODO.
- [x] 9 Dec (173): Merchant Center 'landing page not working' (review of 7 Dec): live checkout tested (cart → Stripe live checkout opens), every internal link crawled: one broken link fixed (guides linked to empty goal pages, e.g. Biotin → /goals/hair-skin-nails 404; guides now link only goals with an active product); homepage Energy tile no longer says 'heart'.
- [x] 9 Dec (174): Supliful compliance (order SPL1283385 on hold): FDA disclaimer now black bold on a white box on every label (bottles and tubs, one shared info panel); labels re-rendered; Supliful pack zip refreshed.
- [x] 9 Dec (175): hidden product pages now redirect to /shop instead of a 404 (Google's 'site inaccessible' lists 404s on product URLs; covers stale Shopping items, old feeds, emails). phase1 48/48.

- [x] 9 Dec (176): IHD Lab draft quote reviewed and saved (docs/research/ihdlab/); compared with Choose Health; reply drafted.
- [x] 9 Dec (177): Ash test menu read (Notion, rendered in a headless browser) and mapped to our kits.
- [x] 9 Dec (178): no 'Coming soon' on the shopping pages: test-kit teasers (homepage, shop, product pages, menus, hub links) show only when kits are on sale (kitsLive). phase1 48/48, batch3 81/81, kits 53/54 (known cold-start flake on the add-on check).
- [x] 11 Dec (179): image sweep (stacks: group shot only; CoQ10 'Cellular · Energy'; no circular fade; cross instead of scattered tiles; no Magnesium for Men photos on Men's Health; store loading = mosaic cross). phase1 48/48, phase2 60/60, batch3 81/81.
- [x] 11 Dec (180): no round glow behind the bottle in the info and dose-comparison images (photo placed on each image's own background); cross dropped where the bottle sits.

- [x] 12 Dec (181): full audit of 66 pages and 95 images: new bottles-only homepage hero, CoQ10 heart images out, unsold-product photos out, CBD-logo photo out, cross on share cards, alt text on community photos, line-ups re-rendered, hero line without tests until kits open; unused images deleted. All suites: 48/60/55/81/54 passed.

- [x] 12 Dec (182): all sitemap URLs pinged to Bing (IndexNow, 200); non-Google feeds validated (15 rows each, no missing fields); setup guide docs/FEEDS_SETUP.md.
- [x] 12 Dec (183): Women's Health Creatine for Her photo cropped to keep the whole tub label (sections can set imagePosition).

- [x] 12 Dec (184): Pinterest website-claim meta tag on every page.

- [x] 12 Dec (185): Meta feed checked against Meta's catalog template (all required columns present); added shipping (free, for the free-delivery overlay), age_group adult, gender for the For Her / For Men products, custom_label_2 price band.

- [x] 12 Dec (186): Meta pixel 1634952247909080 checked live: PageView + AddToCart arrive; ViewContent (and early TikTok/Lead events) were lost because pixels load a few seconds after the page. Events now queue until the pixel loads, then replay. phase1 48/48, phase2 60/60.

- [x] 12 Dec (187): Microsoft Merchant Center store disapproved for the privacy policy: policy now names Noovit LLC in the first lines, lists Microsoft Advertising (UET) and Pinterest, links opt-outs (Microsoft, Google, Meta, aboutads.info); URLs in policies are clickable. Creatine $34 SQL written.
- [x] 13 Dec (188): compliance pass vs Google/Microsoft/Meta/TikTok/Pinterest rules (docs/COMPLIANCE_CHECK_2026-12-12.md): phone +1 (307) 368-1165 on Contact, footer, policies, Organization data; returns policy adds 30-day unopened returns, how to ask, subscriptions; product-page research blurbs neutral (Mg, turmeric, ashwagandha, lion's mane); MPN = feed SKU; feeds drop text graphics. phase1 48/48, phase2 60/60.
- [x] 13 Dec (189): Vercel bot checkpoint (403 challenge) found on some requests incl. Google crawler UAs; owner added firewall Bypass rules for crawler user agents and /feeds/; verified 200 for Googlebot, Storebot-Google, bingbot, facebookexternalhit and all feeds.
- [x] 13 Dec (190): email/signature logo under a new file name (Gmail cached the checkpoint-blocked image); /brand/ to be added to the firewall bypass.
- [x] 13 Dec (191): email logo embedded in every email as an inline attachment (cid:noovit-logo, lib/email-logo.ts), so Gmail shows it without fetching from noovit.com. phase1 48/48, phase2 60/60.

- [x] 13 Dec (192): Microsoft support confirmed the suspension cause: 403 (Vercel checkpoint) on the homepage. Re-checked 35 requests across 7 visitor types: all 200.
- [x] 13 Dec (193): real cause of the Google and Microsoft suspensions found: a Vercel firewall rule allowing only US/UK/CA traffic (403 for reviewers abroad); removed by owner. Compliance checklist updated (no geo blocking; US-based checks can't detect it).
- [x] 14 Dec (194): shop hero framed by two soft orange mosaic crosses (MosaicCross component; one small cross on phones).

- [x] 14 Dec (195): shop hero accents changed to the orange corner mosaic (top corners, mirrored on the left; one on phones) instead of crosses (owner).

- [x] 14 Dec (196): orange corner mosaics (HeaderCorners) on every shaded page header: shop, Journal, Reviews, Contact, FAQ, Supplement guides, Shop-by-goal pages.

- [x] 14 Dec (197): shaded header band + corner mosaics on Stacks and all policy pages.

- [x] 14 Dec (198): launch email rewritten: bottle banner, the range with dose and live price, perks, quiz link, reply invitation; facts only; UTM-tagged links. batch3 81/81.

- [x] 14 Dec (199): left corner mosaic removed on left-aligned headers (Contact, Guides, Goals, Stacks, Policies); centered headers keep both.

- [x] 17 Dec (200): IHD Lab answers recorded in `docs/research/ihdlab/QUOTE_REVIEW_2026-12-09.md` (provider fee, critical results and onboarding spread still open); follow-up drafted.
- [x] 18 Dec (201): product JSON-LD return policy gets returnMethod ReturnByMail + refundType FullRefund (Search Console warning).
- [x] 19 Dec (202): Search Console review; content hubs (`lib/topics.ts`, `/answers`, related-reading blocks); Magnesium for Women product (hidden until the Supliful label is uploaded); article queue in `docs/research/SEARCH_CONSOLE_2026-12-19.md`.
