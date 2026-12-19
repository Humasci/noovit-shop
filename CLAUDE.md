# Noovit — project memory

Read this first. It is the standing context for any session working on this repo. Open items live in `docs/TODO.md`
(the single source of truth for what's left); history lives in `docs/PROGRESS.md`.

## What this is
- **Noovit** (noovit.com): a US direct-to-consumer supplement store. Evidence-led, minimal "nootropic" look,
  doses printed on the front of every bottle (site wording since 24 Nov: "Every dose clearly labeled"; the owner found "dose on the front" unclear). Subscribe & save, free US shipping, 90-day guarantee.
- **Owner:** UK resident, bootstrapping, budget-constrained (no accountant budget). Company: **Noovit LLC (Wyoming)**,
  being formed via Wyoming Agents (late Oct 2026). Owner also has Barbill LLC (media/legal projects): never trade under it.
- **Status:** pre-launch. `SITE_LIVE` is off in production: the public sees `/coming-soon` (waitlist), every response is
  `noindex`. Staff signed in to Admin, and preview-link holders, see the full store.
  **Exception (20 Nov):** finished guides in `lib/public-early.ts` are public and indexable now (proxy, noindex header,
  sitemap, llms.txt and the guides index all read it); they hide product blocks for public visitors.
- **Fulfilment:** Supliful print-on-demand dropship (white HDPE bottles only for now). **Manual orders work without
  Shopify** (Supliful, 30 Nov: draft products in My Products, Orders → Manual order; Pro needed); no CSV, no public API
  (ask live chat for API access once on Pro); Supliful sends no shipping email on manual orders (we copy tracking into
  Admin → Fulfilment); claims within 30 days; brand holders are additional insureds on Supliful's policy. COAs/GMP in
  their Notion folder are internal only (never publish). **Second supplier (owner, 1 Dec): On Demand Fulfillment (ODF)**
  for new products, better packaging and claims we may publish; Elite package $997 with 6 months tier 4 + no subscription
  if paid by 31 Dec (then $150/mo), +3.5% card fee, B+ unlaminated labels; decide ~20 Dec (`docs/research/odf/`).
  **Pets (4 Dec, owner): removed from Noovit completely; now a separate brand, Noovet (sister pet brand), in its own repo, Humasci/noovet** (own app, own docs and TODO; copy of this platform with a pet catalog). Nothing about pets belongs on Noovit: `/pets` and the old pet test pages redirect (`URL_REDIRECTS`); old `pets-waitlist` subscribers stay in the DB for hand-over, never deleted.
- **At-home test lab (status 3 Dec):** **Choose Health approved us as a retailer** (dropship store; costs e.g. Female
  Hormone without testosterone $100, Adrenal/cortisol $80, Thyroid $95, Cardiovascular $90; no iron/ferritin test).
  Kit prices (owner, 3 Dec: at least $15 net per kit after the $10 shipping and Stripe fee): Perimenopause $130,
  Stress $109, Thyroid $125, Heart & Metabolic $119 (ApoB, Lp(a), hs-CRP), Men's Health $135 (includes PSA), Women's
  Wellness $179, Kidney $99, Liver $99, Egg Reserve (AMH) $150. Iron & Nutrient waits for another lab (custom panels need 50 kits). To confirm: marker lists, what the cost includes, white-label, states,
  API. Spot missed the 2 Dec call (email sent); IHD silent (deadline 5 Dec); SiPhox Provider Program not suitable
  ($150–170/kit, we'd report results, $1M insurances). Kits never interpret or store results.
  **Kit sales (built 3 Dec, off until `KITS_OPEN=true`):** `lib/tests.ts` kits carry `price`, `chooseHealth` (their dropship
  kit name) and `sex`; `kitForSale()`. Buy box `components/tests/KitOrder.tsx` (DOB, sex, state, consent) →
  `/api/kits/checkout` (kit_orders row, migration 0011; inline Stripe price; metadata kind=kit, never DOB) → webhook ingest
  (`lib/orders/ingest.ts`) → `lib/kits/orders.ts` (`placeKitOrder` via `lib/kits/choose-health.ts`, DOB cleared after
  hand-over; manual mode in Admin → Fulfilment) → `/api/choose-health/webhook` (x-api-key; shipping only, lab results
  dropped). Kits excluded from the Supliful CSV and from Klaviyo. Kits are in the Google + ChatGPT shopping feeds (`lib/feeds/kits.ts`), never Meta/TikTok. Kit + supplement orders tell the buyer it's two packages. Kit box: horizontal (discreet, no markers outside; owner's pick) sized to Choose Health's white-label box 7" × 4.2" × 1.5" (100-unit minimum to start), `scripts/kit-packaging.ts`. Choose Health (4 Dec, Matthew McDermott): $10 shipping per order, everything else included (requisition, testing, return shipping, clinician sign-off); finger-prick kits not NY/RI (`KIT_EXCLUDED_STATES` default `NY,RI`); API after a call. Placeholder Choose Health env values are ignored (`realKey`). Connection check + sandbox test order: Admin → Fulfilment → Choose Health (`app/admin/(panel)/fulfilment/choose-health`, 8 Dec); kits ship in Choose Health's branded box (no "plain packaging" claims) until we buy white-label stock. IndexNow: `lib/indexnow.ts`, key `INDEX_NOW_KEY`. Hidden kits redirect (`HIDDEN_KITS` in `lib/urls.ts`). **Launch set (4 Dec, owner): 5 kits visible** (Perimenopause, Thyroid, Heart & Metabolic, Stress & Cortisol, Men's Health); the other nine are `hidden: true` until later.
  Tests: `tests/e2e/kits.mjs` (fake Choose Health in fake-stripe.mjs). Bundle add-on (`lib/kits/bundle.ts`): the kit's first
  active paired supplement, 1 bottle, $5 off, as a second inline line; ships as its own Supliful fulfilment (`shipLines`
  skips kit items). Kit purchases never reach analytics/ads (success page skips PurchaseTracker and Google Customer
  Reviews), Klaviyo or the Supliful export. Policies (delivery, privacy, health data, terms) and FAQs cover kits:
  cancel for a refund until shipped; no return once shipped; replacement if the lab can't analyze the sample.
  FDA structure/function notification draft: `docs/FDA_STRUCTURE_FUNCTION_NOTIFICATION.md` (file within 30 days of first sale).

## Product decisions (keep consistent everywhere)
- **Core range:** Magnesium Sleep+ (275 mg elemental as glycinate, 90 caps), Ashwagandha Calm+ (KSM-66 600 mg),
  Lion's Mane (**hero**; Supliful's 1,000 mg fruiting body + mycelium; **never say "organic"** (19 Nov: Supliful says the brand must hold the certificate), a normal mainstream spec — copy says
  "1,000 mg", never that it matches the trial doses of 1.8–3.2 g; a beta-glucan COA is a nice-to-have), Creatine (5 g per 5.6 g scoop, 50 servings, 281 g tub, 18+ only; Supliful $14.69 delivered, i.e. product + shipping + fulfilment; **Creatine for Her** `creatine-for-women` = the same powder, own berry label `#A8467A`, women's copy, same $32, copy says openly it's the same powder; the quiz shows it to women instead of regular creatine; **Creatine Hydration+** `creatine-hydration` = Supliful Creatine Hydration Powder, lemon, 5 g creatine + 1,000 mg sodium + 200 mg K + 60 mg Mg, 300 g, hidden until price known, lime `#8FB339`), CoQ10 (200 mg). Plus Turmeric Complex (= Supliful Platinum Turmeric: 800 mg root + 100 mg 95% curcuminoids + glucosamine/chondroitin, **contains shellfish**, $29). Ashwagandha: Supliful's "Plus" sold as is, every
  ingredient listed (KSM-66 600 mg + D3, B6, B12, L-arginine, maca, ginseng, shatavari; $10.25 delivered). Wider range unlocked 31 Oct
  (probiotic, joint, collagen, D3/K2, sleep, omega-3, colostrum, menopause, NMN; see `SUPLIFUL_PRODUCT_SCREEN.md`).
  Competitor teardown: `docs/research/COMPETITORS_CORE5.md`. **24 Nov: only products matched to a real Supliful product are active** (core six + Creatine for Her + stacks of them); Iron, Biotin (not on Supliful), Glucosamine Joint+ (= Supliful "Joint Support", vegan glucosamine), Collagen Glow+ (= collagen peptides powder), Menopause Balance+ (= "Women's Vitality"), D3 & K2 (= "Bone & Heart Support"), Probiotic Gut+, Mushroom Clarity+ are hidden until rewritten from the real facts panel.
- **Prices (26 Nov 2026, owner):** Mg $32, Ashwa $29, Lion's Mane $35, Creatine $34 (and Creatine for Her), CoQ10 $32, Turmeric $29, Creatine Hydration+ $36; subscribe/3-pack −$5,
  6-pack −$10; Sleep & Calm Stack $52, Strength stacks $56, Focus $57, Calm & Focus $55. Supliful's real cost = Pro product price + $1.99 fulfilment + 2.99% + shipping (~$5.29; `docs/research/SUPLIFUL_ANSWERS_2026-11-26.md`). Never above the Vitasy twins (Cortex/Compass/Fernwood/Kinetic) on identical
  Supliful formulas. No fake "was" prices. Free shipping on everything. Supliful price ranges read "product –
  delivered cost" (e.g. creatine $7.14–$14.69); aim for ≥ ~$15 left per first order after the delivered cost and card fee.
  `docs/PRICE_LIST.md`.
- **Label ("A3", 29 Oct):** colour block with category, name, benefit* and vertical "noovit" wordmark; white band with
  the dose per serving (single-ingredient products; blends show key ingredients) on the left and the net quantity at
  legal size on the right; "Dietary supplement" + servings below. Supliful tub template = 11" × 3" trim + 0.125" bleed
  (`tubLabelSvg`, `npm run labels` → `design/labels/<slug>.tub.png`/`.tub.pdf`). Bottle = 6.0" × 2.5" trim + 0.125" bleed (3 Dec: Supliful's Magnesium editor; `DEFAULT_BOTTLE_TRIM_H`; the 2.25" design sits centred, colour fills the rest; `<slug>.label-6x2.25.pdf` for editors that ask 6" × 2.25", like the old CoQ10 template),
  panels Info | Front | Facts (`LABEL`, template in `design/supliful-templates/bottle`); upload file `design/labels/<slug>.label.pdf`
  (text outlined). All label text ≥ 5 pt (Supliful's minimum; 1 unit = 0.72 pt); `npm run labels` warns on overflow;
  long ingredient names can take a shorter `label` for the printed panel. Origin claim on the info panel. Distributor line:
  **"Distributed by Noovit LLC" + Wyoming Agents suite address** (address pending). Creatine colour: emerald `#2E8B57`. Every label colour block is a gradient (`labelGradient`: product colour → deeper tone; picks in `LABEL_GRADIENTS`): Ashwagandha coral → berry (site `#B6575E`), Lion's Mane teal → petrol (`#27798A`), CoQ10 ruby → wine (`#9B2B46`). No brown. No website on the bottle label.
- **Label V2 (3 Nov, the owner's restart point):** "M2" = clinical white, product-colour band with the quantity, and the
  product's key molecule in fine glossy beads dissolving at one end (`frontPanelClinical(..., { form: 'molecule-spectrum' })`,
  `lib/labels/molecule.ts`, data `data/molecules.json`). Three products use symbolic particle shapes instead
  (`lib/labels/shapes.ts`): Lion's Mane = brain, Magnesium = wave-shaped mineral ore, Creatine = triple spiral (strength); Turmeric = curcumin as a flat bead ball-and-stick (`ballStickArt`, PubChem 2D in
  `data/skeletons.json`), because its 3D model reads as a blob. Used for the website product photos and, since 14 Nov, every print label (`fullLabelSvg`, `tubLabelSvg`; `v2: false` gives the old A3 front). Products without molecule/shape art get a bead sphere (`particleShape(..., { fallback: true })`). "Made in the USA" is off the labels (`ORIGIN_CLAIM = null`) until Supliful confirms. Core colours: Mg `#4A6B94`, Ashwa `#AE5559`, Lion's Mane
  `#2B7C82`, Creatine `#2F6F4E`, CoQ10 `#7B3F86` (plum, 14 Nov), Turmeric `#C98F14` (saffron, 14 Nov). Website graphics in the same style: `/art/molecule-<slug>.svg`,
  `/art/drift-<slug>.svg` (`lib/labels/web-art.ts`).
- **Label E2 dark (14 Nov, the label in use; supersedes V2/M2 for print and product photos):** `frontLabel` =
  `frontPanelElegant(p, mode, bleed, { align: 'left', tone: 'dark' })` in `lib/labels/svg.ts`. Whole wrap in a deep shade of
  the product colour (`labelPaper`: `elegantPaper(color)`, or `ELEGANT_PAPER` overrides; Turmeric = ochre `#8C6410` since 3 Dec (was charcoal); Creatine for Men = charcoal `#232327`),
  7-unit bright colour edge, wordmark 24 leading, name max 17.5, one hero number (`ELEGANT_HERO` for blends; Turmeric
  900 mg), vertical rhythm from cap heights (gap 12). Since 29 Nov (owner): the information panel sits on the product
  colour with white type (no card); the Supplement Facts are white type on the label colour inside a white hairline box (default since
  5 Dec, owner; `facts: 'card'` gives the older white card; 10+ row panels use denser rows so Turmeric fits 6" × 2.25"); the FDA disclaimer is always black bold type in a white box with a black outline (Supliful compliance, 8 Dec); the distributor lines (3 lines) sit right of the bottom-left corner where Supliful
  prints its lot/QR code. Label PDFs carry TrimBox/BleedBox/ArtBox (Supliful's upload check). Tubs follow the same rules.
  `fullLabelSvg`/`tubLabelSvg` take `style: 'elegant' | 'v2' | 'a3'` (default elegant). Colours changed: CoQ10 plum
  `#7B3F86`, Turmeric saffron `#C98F14`. Mockups `design/label-v3-2026-11/`. **Spare palettes for future products**
  (owner, 14 Nov): G gold `#D9A21B` on navy `#1E2A3A`, H gold `#E0A526` on deep teal `#173A3A` (`SPARE_LABEL_PALETTES`;
  preview `spare-palettes-G-H.png`). Check a new product's colour doesn't sit too close to Magnesium (navy) or Lion's Mane (teal).
- **Website look (17 Nov):** particle/cell/helix art retired from the site (generators remain for social). Site imagery = studio
  bottle photos + line-ups (`scripts/site-images.ts` → `public/images/lineup-*.png`, backdrop cream `--studio` #EFE9DF, sage `--sage` #D9E0D2, lilac `--lilac` #E8E2F2 (23 Nov; pastels alternate by section on program pages); `BACKDROP`/`SAGE` in `lib/labels/studio.ts`, bottles
  placed by mask so any backdrop works) and Unsplash-License sports photos (`IMAGES.*`, women and men). Best Sellers section/nav show only when real.
  Homepage order (24 Nov, owner): hero · shop by goal · subscribe & save · Women's Health · at-home tests · Men's Health ·
  quiz ("Built around your goals") · community · the dose on the front · FAQ · newsletter. Hubs `/womens-health`, `/mens-health` (old `/women`, `/men` redirect) share `components/hub/HealthHub.tsx` (fading hero photo, sections, `MasonryGallery`); data `lib/women.ts`, `lib/men.ts`.
- **Science palette (3 Nov, website art and accents only):** night `#141A4D`, indigo `#26307E`, cobalt `#3E5BD6`, violet
  `#7A5CE0`, lavender `#B9A9F2`, teal `#2DB6A8`, magenta `#C4458F`, haze `#D9DFF5` (CSS `--sci-*`). Microscopy-style cell
  art: `/art/cells-dark[-seed].svg`, `/art/cells-light[-seed].svg` (evidence band, advisor card, guides index + every guide
  header, quiz); `/art/helix-dark[-seed].svg` bead DNA helix (About header); `/art/protein-<slug>.svg`. Social post
  templates: `npm run social` → `design/social/` (evidence, dose, meet-the-molecule posts; Ask-AI and evidence stories).
  Infographics: `npm run infographic` (CoQ10, magnesium, creatine, ashwagandha). **Accuracy rule:** molecules are PubChem structures
  (`ballStick`, atoms as rounded tiles, CPK colours O red / N blue / P orange), only rotated or scaled, never redrawn;
  facts from NIH ODS or peer-reviewed reviews; schematic biology marked "not to scale". Test-kit figures (21 Nov): 3D ball-and-stick from
  PubChem 3D conformers (`data/molecules3d.json`, `scripts/build-molecules3d.py`; shared renderer `lib/labels/molecule3d.ts`, used by test-art, infographic and social scripts; CoQ10 has no PubChem 3D, so it is computed with RDKit and labelled as computed), hydrogens shown, CPK colours (C grey, I violet). **Owner approved (21 Nov): this 3D style is the standard for new molecule art**; the flat 2D
  tiles stay only where already printed or posted.
- **Content hubs (19 Dec, owner, from Search Console):** four hub kinds: substance (the evidence guide is the pillar), symptom, testing, audience (women/men/life stage). The map is `lib/topics.ts` (edit it whenever a guide or Journal post is published); `/answers` lists every hub; guides and posts end with a "More on <topic>" block (`components/content/RelatedReading.tsx`). Plan and article queue: `docs/research/SEARCH_CONSOLE_2026-12-19.md`. One query, one page. **Magnesium for Women** (`magnesium-for-women`, same Supliful capsule as Magnesium Sleep+, periwinkle `#7468B5`) is seeded hidden until its label is on Supliful.
- **Brand line (25 Nov, owner):** Noovit is an **evidence-led wellness** brand, not only supplements: supplements + at-home health tests (IHD Lab, launch target mid-December) + guides/programs, with wearables and wellness tools "on the way" (never described as available). Homepage hero default "Know your numbers. Choose what helps."; pillars strip under the hero (`PILLARS` in the homepage). Footer, emails, signature (`public/brand/signature.html`), share image, social banners and bios use it.
- **At-home test service-line colours (25 Nov):** `TEST_CATEGORIES[].color` in `lib/tests.ts` (nutrients saffron `#C98F14`, women's berry `#A8467A`, thyroid teal `#2B7C82`, heart ruby `#9B2B46`, kidney & liver blue `#4A6B94`, stress plum `#7B3F86`, men's emerald `#2F6F4E`, sexual health slate `#5B6472`); one fixed corner shape (`components/brand/MosaicCorner.tsx`, owner 25 Nov: "only this shape, different colours", on packaging too; references in `design/brand/mosaic-corner/`) on kit cards (`components/tests/KitCard.tsx`: tests index, homepage, shop) and the kit-page panel; panel tab and category headers use the colour.
- **The cross:** only the five-tile mosaic cross, everywhere (logo, favicon, loader, brand name in text, emails, advisor icon).
- **Product images (16 Nov): photoreal studio shot** `assets/mockups/studio-bottle.jpg` (owner-supplied render, 2000 × 1493, grey studio,
  ribbed cap, soft natural shadow; the portrait one had a hard streak shadow) with our label mapped on by `lib/labels/studio.ts` (cylinder unwrap; the template's light is measured from its
  label background and applied to ours, `HIGHLIGHT` 0.6, `SHADOW` 0.7). Used for the front, the label close-up and inside the gallery
  images (`lib/labels/png.ts`). Group shots: `studioGroupPng` (each bottle = its difference from the empty backdrop, added onto one shared
  backdrop, so shadows overlap and no tiles show). Older Supliful-photo path (`lib/labels/photo.ts`) is legacy. **Powder tubs (21 Nov):** creatine products use the owner's tub renders (`assets/mockups/tub-*.jpg`, `lib/labels/tub.ts`), placed by studioPhotoPng/studioGroupPng. Framed tight (~85% height). Gallery: front, "In every serving" fact image,
  dose comparison (Mg, CoQ10), label close-up, Supplement Facts. Bump `MOCKUP_VERSION` when images change.
- **Analytics:** GTM `GTM-5LKW5HGS` built in; Microsoft Ads UET tag `97296488` (27 Nov, setting `bing_uet_id`, same consent/health-page rules); GA4 lives inside GTM (leave the site GA4 field empty). Consent is
  opt-out (banner; Decline = denied). GA4 ecommerce events + `generate_lead` with `lead_source`.
- **Trend drafts (31 Oct, hidden until facts/costs confirmed):** NMN 500 mg ($39), NAD+ Complex (NAD+ 500 mg + quercetin +
  resveratrol, $38, delivered cost $12.99; never claim "DNA repair"), Colostrum+ powder 2,300 mg ($35, contains milk),
  Deep Sleep Complex (melatonin 2 mg + herbs, $27, 18+).
- **Not selling (for now):** berberine (Supliful dose too low), methylene blue (legal status, SSRI/G6PD risks; guide only),
  Supliful's "GLP-1 Support". Draft bundle "Light Appetite Essentials" is hidden pending approval.

## Rules for content and claims
- **FDA structure/function language only:** never "treats/cures/prevents". Benefit claims carry * → disclaimer.
- **Guides:** every source opened and verified, evidence graded (Moderate / Limited / Early / Insufficient), null
  results included, no Noovit mention in the body. Brief: `docs/research/GUIDE_RESEARCH_BRIEF.md`. All guides need a
  medical reviewer, but launch does not wait for one (owner, 19 Nov); "Reviewed by" shows only after a real review. Guides stay neutral on product formats we sell (no "avoid X" for our own spec).
- **No unverified trust claims** (GMP, third-party tested, Made in USA wording) until Supliful provides proof (TODO).
- US spelling on the site. Plain, short sentences.
- **Guarantee (27 Nov):** "90-day first-bottle guarantee": refund on the first bottle of any product within 90 days of
  delivery, opened or not, no return needed, once per product per customer; damaged/missing/wrong items replaced free; unopened bottles returnable within 30 days for a full refund with a free return label (owner, 12 Dec). Phone +1 (307) 368-1165 (Vapi line; `SUPPORT_PHONE` in `lib/site.ts`) on Contact, footer, policies and Organization data.
- **Social (2–3 Dec):** playbook (Claude Doc "Noovit social media playbook") + "Social posts: week 1"; Search Atlas
  only schedules; captions from Claude, lifestyle images from Gemini with our real photo as reference, and any slide
  with doses or numbers from our own templates (Gemini wrote 276 mg / 800 mg on the homepage photo: always check labels).
- **Portable brand brief for other AI tools (Gemini, Search Atlas, ChatGPT):** `docs/NOOVIT_CONTEXT.md`. Keep it in
  step with this file when products, prices or rules change.

## Tech
- **URLs (20 Nov, owner):** descriptive public addresses in `lib/urls.ts`. Products keep their internal slug as the ID (DB, Stripe, orders, labels, image routes); the web path comes from `productPath(slug)` (e.g. `magnesium-complex` → `/products/magnesium-glycinate`). Tests live at `/at-home-tests/<keyword>-test`. Every old address 301-redirects (`URL_REDIRECTS` in next.config.ts). Always link products with `productPath`, never `/products/${slug}`.
- Next.js 16 (App Router), React 19, Supabase (Postgres + PostgREST), Stripe (Checkout + subscriptions), Resend,
  Vercel. Fonts self-hosted (Inter, Manrope, Funnel Display for the wordmark).
- **AI wellness advisor (3 Nov, Gemini):** model `gemini-3.1-flash-lite` (`ADVISOR_MODEL`), key `GEMINI_API_KEY`, via
  `@google/genai`; minimal thinking. **RAG** (`lib/advisor-rag.ts`, BM25 in memory): guides, products, FAQs, published
  Journal posts, and snapshots of outside pages (`data/advisor-sources.json` → `npm run advisor:snapshot` →
  `data/advisor-snapshots.json`, commit it). **Google Search grounding** for questions those don't cover
  (`ADVISOR_SEARCH=off` disables); Google's Search Suggestions chip must be shown unmodified under grounded answers
  (done in the widget). Rules + compliance in `lib/advisor.ts`; route `app/api/advisor/route.ts`; widget
  `components/advisor/Advisor.tsx`; shown only when the key is set. Tests: `tests/e2e/fake-gemini.mjs`.
- Site look: Thorne-like (white, pill buttons, black announcement bar, shop-by-goal tiles).
- **Guide layout (21 Nov):** `layout: 'file'` = evidence-file prototype (sticky TOC `components/guides/GuideToc.tsx`, `components/ui/Reveal.tsx`); magnesium glycinate only until approved. Motion: CSS + IntersectionObserver, no GSAP.
- **Customer account (25 Nov):** `/account` + sub-pages `orders`, `orders/[number]` (+ `/receipt`), `subscriptions`, `tests`, `profile`, `settings`, `data` (JSON export); menu in `app/(store)/account/layout.tsx` (`components/account/AccountNav.tsx`: side menu on desktop, fixed bottom bar below `lg`, owner 25 Nov); all noindex, no tags (`isSensitivePath`). Passwordless: `POST /api/account/sign-in` emails a 30-min link → `/api/account/session` sets the httpOnly `noovit_account` cookie (30 days; `lib/account/session.ts`) + the empty `noovit_acct` hint cookie the header reads. Reads in `lib/account/data.ts` (always scoped to the signed-in email; `requireAccount()` first), live Stripe reads in `lib/account/stripe.ts`, server actions in `app/(store)/account/actions.ts` (skip = `pause_collection` with `resumes_at` after the next renewal; pause/resume; cancel at period end; address on the Stripe customer; results as `?ok=`/`?err=` codes → `FLASH` in `lib/account/format.ts`). Google sign-in (26 Nov): `lib/account/google.ts`, `/api/account/google` + `/callback`, shown only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set; same session cookie. After checkout (26 Nov): `/api/checkout` sets the `noovit_checkout` cookie (session id); Stripe's success_url is `/api/account/after-checkout`, which signs the buyer in only when that cookie matches, then shows `/checkout/success`. Signed-in checkouts pass `customer` (or `customer_email`). Order confirmation emails carry a 7-day sign-in link (`ORDER_LINK_TTL`, `next=` limited to `/account…` by `safeAccountPath`). Notify me list: table `notify_requests` (migration 0009, `lib/marketing/notify.ts`), written by `/api/newsletter`, shown on the account overview, counted in Admin → People waiting; "now open" emails `lib/marketing/launch.ts` (button there once `ordersOpen()`; marks `notified_at`, moves the launch list to source newsletter). Card/invoices via Stripe's portal (`/api/account/portal`). Lab results are never shown or stored.
- **Stripe (26 Nov):** live account `acct_1UfReSQEiw9b4AjV` (Noovit LLC); sandbox `acct_1UfNGG7pPscR8EXQ`. Webhook secret: `STRIPE_WEBHOOK_SECRET_LIVE` is used when `STRIPE_SECRET_KEY` is a live key, else `STRIPE_WEBHOOK_SECRET` (test). Never use the CourtSure account.
- **Reviewer programme (26 Nov, dormant: owner decided no free-sample reviews; admin form removed):** Admin → Reviews → "Send free samples for review" (`app/admin/review-actions.ts`) emails a signed link (`lib/reviews-invite.ts`, 120 days) to `/review`; `/api/reviews` accepts `token`, sets `free_product` (migration 0010) and refuses invite reviews without that column. Reviews show "Free sample" (FTC disclosure; can't be removed). Approve all honest ratings.
- **Tests ↔ supplements:** `lib/test-pairings.ts` (no pairing for thyroid, kidney, liver, A1c, AMH, PSA, STI).
- Key paths: catalog seed `data/products.ts` (live catalog is the `products` table, jsonb `data`; `status` is a column);
  labels `lib/labels/{svg,photo,png,gallery,gallery-data}.ts`; guides `lib/guides.ts`; quiz `lib/quiz.ts`;
  settings `lib/settings.ts` (admin values > env > defaults); pre-launch gate `proxy.ts` + `lib/launch.ts`;
  feeds `lib/feeds` (`/feeds/google.xml`, `meta.csv`, `tiktok.csv`, `openai.jsonl`; built per request; availability follows `ordersOpen()`; descriptions are facts only and there are no product highlights, since 29 Nov, because Google's health-claims check flagged benefit lines); company name `LEGAL_NAME` in `lib/site.ts`.
  Product SEO titles/descriptions: `lib/seo.ts` (Admin SEO fields > that map > name + tagline). Default share image:
  `app/opengraph-image.png` (`npx tsx scripts/og-default.ts`). Launch content plan: `docs/CONTENT_PLAN.md`.
- Live DB changes: migrations in `supabase/migrations` and one-off SQL in `supabase/manual` are **run by the owner**
  in the Supabase SQL editor (list the step in the TODO). After catalog SQL: save any product (cache) / Stripe sync.
- Commands: `npm run build`, `npm run lint`, `npm run labels` (print label drafts → `design/labels`),
  `npm run stripe:sync`, `npm run catalog:seed`. E2E tests: `tests/e2e/README.md`.

## Working conventions
- Branch: `claude/noovit-ecommerce-build-01AgHwmMXyw3TzvCrzNnVa8R`; push there; no PRs unless asked.
- Commit trailers: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and the session link. No model names in
  code, docs or commits beyond that.
- Never commit secrets (Stripe keys, service-role keys, `vercel-secrets`); never ask the owner to paste keys in chat.
- Keep `docs/TODO.md` current after every batch (tick, add owner steps); add a line to `docs/PROGRESS.md`.
- The owner prefers a clear recommendation over a menu of options, and plain explanations.
- **Every image the owner sends gets SEO treatment (owner, 5 Dec), without being asked:** check what it shows (zip file
  names can be wrong) and that any text or doses on it are correct; save as an optimised JPG (≈40–120 KB) with a
  descriptive file name (topic words, hyphens); descriptive alt text that names the topic and describes the scene (no
  claims, no keyword stuffing; "not to scale" for schematic biology); width/height on the `<img>`; `loading="lazy"`
  below the fold, `fetchPriority="high"` for a page's main image; `decoding="async"`; add it to the sitemap's image list
  for its page, and to share tags / structured data where it is the page's main image (blog covers: `lib/blog.ts`;
  product anatomy images: `lib/lifestyle.ts`).
  Render site images with `components/ui/SiteImage.tsx` (next/image: AVIF/WebP at each screen's size, ~80–90% smaller
  than the JPG; give a real `sizes`); plain `<img>` only for remote files outside next/image's allowed hosts.
- **Advisors (17 Nov):** real dietitian(s) in `ADVISORS` (`data/content.ts`, first with a slug = lead reviewer); `REVIEW_LOG`
  lists only pages they actually reviewed (+ date). Show their real title (EU titles are never shown as "RDN"). Their quotes are about evidence-led nutrition, never
  endorsements of our products (an endorsement would need a paid-relationship disclosure under FTC rules).
- **Hiring (14 Nov):** an agent posts jobs on Upwork. When the project needs outside help (reviewer, lawyer, photographer,
  creators…), write a brief in `docs/hiring/` (format in its README), add it to the README table and tell the owner.
  The agent only shortlists; the owner hires and pays. Never put secrets, customer data or the owner's personal details in a brief.
- **Brand ambition (3 Nov):** become a premium, Thorne-level brand over time. Today's prices are **launch prices**;
  raise them as proof builds (reviews, COAs/third-party testing, own formulas). Never show a fake "was"/"regular" price
  that wasn't really charged (FTC 16 CFR 233): say "launch price" and raise prices for real. Label system: clinical white,
  dark type, product-colour band, particle illustration in a square top-right block (`frontPanelField`, F2; brief in
  `docs/ILLUSTRATION_BRIEF.md`). Branding is the owner's focus while the EIN is pending.
- Positioning: a **mainstream** evidence-led brand, not a clinical lab. Be honest, but don't hold products to a stricter
  bar than the market (e.g. a normal 1,000 mg lion's mane is fine); avoid self-defeating copy.

## Artifact index
**Strategy & research (docs/)**
- `research/COMPETITORS_CORE5.md` — core-5 competitors, prices, label patterns, Shopping screenshots, decisions.
- `research/deep-research-*.md` — the owner's deep-research results, reviewed (what's usable, what isn't, decisions).
- `seo/NOOVIT_SEO_MASTER.xlsx` — SEO master (keywords, clusters, Q&A answers, related terms); built by `scripts/seo-master.py` from `docs/seo/ahrefs/*` + `data/seo-questions.json`. `seo/KEYWORD_PLAN.md` — tiered plan.
- `SHOPPING_ANALYSIS_*.md` (ashwagandha, berberine, lion's mane, methylene blue, NAD+, turmeric) — Google Shopping teardowns.
- `SUPLIFUL_PRODUCT_SCREEN.md` — every checked Supliful product with verdicts (recap at top).
- `SUPPLIER_RESEARCH.md` — dropship/private-label suppliers (pet sections are history; pets moved to Noovet). `pricing/noovit-pricing.xlsx`, `PRICING_NOTES.md`, `PRICE_LIST.md`.
- `RESEARCH_PROMPTS.md` — deep-research prompts for the owner. `research/GUIDE_RESEARCH_BRIEF.md` — guide brief.
- `hiring/` — Upwork briefs for the hiring agent (01 RD/RDN reviewer, 02 regulatory review, 03 photographer).
- `COMPANY_SETUP.md`, `ACCOUNTING_BRIEF.md` — Wyoming LLC plan, UK tax questions, deadlines (Barbill annual report ~1 Jan 2027).
- `ANALYTICS_SETUP.md`, `SEO_PLAN.md`, `SOCIAL_PLAN.md`, `CONTENT_GUIDELINES.md`, `DESIGN_DIRECTION.md`,
  `LABEL_DESIGN_BRIEF.md`, `LABEL_READINESS.md` (print checklist), `DAILY_PACK_CONCEPT.md`, `APP_IDEAS.md` (parked), `LAUNCH_AUDIT.md`, `USER_GUIDE.md`. **Audit:** `research/GEMINI_SITE_AUDIT_2026-12-04.md` (outside AI's read of the site, checked claim by claim).

**Design (design/)**
- `briefs/ANATOMY_VISUALS.md` — see-through-anatomy image + video briefs per product (accuracy notes, safe captions, prompts).
- `briefs/PROGRAM_PHOTOS.md` — lifestyle photo brief for the Perimenopause, Decoded program (no products, pastel palette).
- `label-rework-2026-10/` — label exploration A–G, Shopping-tile tests, chosen A3, final renders, creatine colours,
  gallery images, original supplier photo.
- `labels/` — print drafts of every wrap-around label (SVG + guides PNG), regenerated by `npm run labels`.
- `label-options/` — earlier label directions (28 Oct). `reference/` — competitor screenshots (Google Shopping rows,
  FourFive, Innerbody, Absorption Co.). `screens-2026-10-30/` — site screenshots after the 30 Oct batch.

**Tests** — `tests/e2e/` (phase1, phase2, aff, batch3) with setup README.
