# Choose Health (CYH Medical Group) — integration report for Noovit

Compiled 2026-12-03 from the Choose Health Retailers Portal (https://retailers.choosehealth.io), logged in as the Noovit retailer account, via the built-in browser. No API key, password or personal details were copied. Nothing was ordered or changed. Updated 2026-12-03 with the kit mapping and pricing plan (section "Kit mapping and pricing plan").

## TL;DR
- Choose Health = lab-test kit supplier + clinician approval network (CYH Medical Group) with a REST API, webhooks, a dropship store and a white-label results portal.
- **Blocker: API access is NOT enabled on the account.** Admin > Developers and every Admin > Webhooks page show "API access not available — contact sales (512-806-1603)". Until sales enables it there is no API key and no webhook configuration.
- Context from project/memory: Noovit is a wellness brand, custom Next.js + Stripe store, launch range via Supliful, ODF as second supplier, first program "Perimenopause, Decoded".
- Site kit range (17 kits) has been mapped to Choose Health kits; 9 map cleanly, 5 stay "coming soon" pending another lab or decision, 3 are to be removed. Prices are set so each kit leaves **at least $20** after the $10 shipping and Stripe fees. See "Kit mapping and pricing plan".
- Perimenopause kit caveat: Choose Health labels "Female Hormone Test (with Testosterone)" ($165) "for perimenopause or menopause symptoms" and the "without Testosterone" version ($100) "for irregular periods or mood swings". The plan uses the $100 kit for "Perimenopause Check" but its 6 markers (esp. FSH, estradiol) are **unconfirmed** — verify with sales before selling it as perimenopause testing.

## Portal map (left menu)
Overview; Lab results; Test kits (list + register); Kit tracking; Marker ranges; Dropship store; Orders; Customers; Support tickets (create); White-label Preview; Learning Center (video tutorials, blog, pricing calculator, arm-collection calculator, collection-accuracy pages); Settings; Developers; Webhooks (kit orders, outbound tracking, return tracking, new lab results, kit requisitions, customer created, customer updated); API docs.
- Orders, Lab results, Customers and Test kits are all empty (account is new).
- Settings: General (retailer ID, email, personal info, license info: provider/clinic name, license state Wyoming, HCP license field, notifications) and Security (change password only).

## API (from /admin/api-docs, OpenAPI 3.1, v1.2)
- Dev/integration base URL: `https://dev-api-int.choosehealth.io/external` (production URL not shown; ask sales).
- Auth: `x-api-key` header. Content-Type `application/json`. Errors: HTTP 400 `{ "message": "failure", "error": "<string>" }`; 401 for missing/invalid key.
- Webhook calls carry the same `x-api-key` so the receiver can verify them.

### Endpoints
| Method | Path | Purpose |
|---|---|---|
| POST | /customers | Create customer, returns `data.userId` (uuid) |
| PUT | /customers | Update customer (`userId` required) |
| GET | /customers/list | List customers |
| GET | /store/products | Dropship products with `productId`, `name`, `cost` (USD string), `includedMarkers` |
| POST | /store/order | Dropship a kit to a customer; returns `orderId`, `status: NEW` |
| GET | /store/order-status/{orderId} | Order status |
| GET | /store/orders-statuses | All order statuses |
| GET | /store/outbound-kit-tracking-status/{barcodeId} | Outbound tracking |
| POST | /register-kit | Register kit barcode to a customer |
| GET | /kit-tracking-status/{barcodeId} | Inbound tracking (tracking number + USPS link; statuses e.g. TO_LAB) |
| GET | /test-kit-type/{barcodeId} | Kit type for a barcode |
| GET | /lab-results/list | Paginated results (`page`, `limit` max 100, default 10, optional `userId`) |
| GET | /marker-ranges | Reference ranges (not read in detail) |

### Request fields
- **POST /customers** (all required unless noted): `email`, `firstName`, `lastName`, `dob` (YYYY-MM-DD), `gender` (**"male" or "female" only**), `streetAddress`, `city`, `state` (e.g. "TX"), `zip`, `phoneNumber`; optional/nullable: `heightFeet`, `heightInches`, `waistInches`, `weightPounds`.
- **POST /store/order**: `productId` (uuid from /store/products), `shipToFirstName`, `shipToLastName`, `shipToEmail`, `shipToPhoneNumber`, `shipToAddress`, `shipToCity`, `shipToState`, `shipToZip` (all required).
- **POST /register-kit**: required `barcodeId`, `userId`; optional `collectionDate` (YYYY-MM-DD), `consentFormPdfBase64` (<10MB); only for custom kits: `labResultOnly`, `testTypeCode`, `testLabCode`.
- **GET /lab-results/list** response: `data[]` each with `markers[]` (`markerId`, `name`, `clinicalName`, `unit`, `value`, `status`, `optimalRange`), `isTnp`, `barcodeId`, `date`, `userId`, `email`, names, `collectionDate`, `receiptDate`, `testingDate`, `reportDate`, `approvedByClinician` (`firstName`, `lastName`, `npi`, `approvalDate`); plus `total`, `page`.

### Webhooks (7)
Outbound Tracking Status Update (status TRANSIT / DELIVERED / RETURNED / FAILURE, with orderId, barcodeId, trackingNumber, trackingLink); Order Status Update (orderId, orderDate, status e.g. PROCESSING, productId, name, shipTo* fields, barcodeId and trackingNumber null until shipped); New Kit Order Approval; Inbound Tracking Status Update; **New Lab Result**; Customer Created; Customer Updated. Only the first two payloads were read in full.

## Order flow (as documented; untested)
1. Customer pays in the Noovit Next.js + Stripe checkout (checkout must collect the customer fields above, incl. dob and male/female gender).
2. Server: `POST /customers` (skip if the customer already exists) then `POST /store/order` with the chosen `productId`. Choose Health ships the kit; Order Status and Outbound Tracking webhooks report progress.
3. Kit arrives; customer registers the barcode (`POST /register-kit`, or the portal's manual Register Kit form). Barcode is validated and assigned to a clinician.
4. Clinician approves the order within 24 hours, requisition/e-order goes to the lab.
5. Customer collects the sample and mails it back (dashboard references dried-blood finger-stick cards; pages also cover microtainer and arm collection).
6. Lab results are typically 3-5 business days; the lab notifies CYH, a clinician approves, then the **New Lab Result** webhook fires or poll `GET /lab-results/list`.
7. Portal kit stages shown to customers: Kit scheduled, Kit in transit, At your house, Shipped to lab, Lab analysis, Results ready.

## Dropship store pricing (wholesale, USD, per kit)
Shipping $10 per kit (shown as "Prices shown per kit · shipping $10"; return shipping cost/payer not found). Bulk discount applied to the invoice automatically: 5+ kits 5% off, 10+ kits 10% off, 20+ kits 20% off. Also a bulk-order path (kits shipped to your own address; contact their team).

| Kit | Biomarkers | Price |
|---|---|---|
| Core Metabolic Test | 6 | $65 |
| Metabolic Wellness Test | 14 | $100 |
| Methylation Test | 3 | $100 |
| Metabolic & Vitamin D Test | 7 | $90 |
| Metabolic & Testosterone Test | 7 | $75 |
| Metabolic & TSH Test | 7 | $75 |
| Comprehensive GLP-1 Test | 18 | $140 |
| Advanced GLP-1 Test | 8 | $90 |
| Comprehensive Metabolic Test | 4 | $95 |
| Cardiovascular Test | 9 | $90 |
| Liver Function Test | 6 | $70 |
| Comprehensive Liver Function Test | 17 | $115 |
| Male Hormone Test | 7 | $105 |
| Male Wellness Test | 12 | $130 |
| Total Testosterone Panel | 1 | $90 |
| Standard TRT Test | n/a | $125 |
| Comprehensive TRT Test | n/a | $145 |
| Baseline TRT Test | n/a | $100 |
| Female Fertility Test | 7 | $120 |
| Female Hormone Test (without Testosterone) — "for irregular periods or mood swings" | 6 | $100 |
| Female Hormone Test (with Testosterone) — "for perimenopause or menopause symptoms" | 6 | $165 |
| 3-in-1 Female Hormone Test (with Testosterone) | 3 | $125 |
| Thyroid Test | 4 | $95 |
| Adrenal Function Test | 4 | $80 |
| Kidney Function Test | 7 | $70 |
| Pancreatic Function Test | 2 | $85 |
| Female Wellness Test (without Testosterone) | 10 | $145 |

Exact marker lists per kit were not opened (the store UI does not expose them); `GET /store/products` returns `includedMarkers` once the API is enabled.

## Kit mapping and pricing plan

### Rule used
Net per kit = sale price − Choose Health wholesale − $10 shipping − Stripe fee. Stripe fee assumed 2.9% + $0.30 (US card; confirm own rate; international/non-US cards cost more). Target: **at least $20 net per kit** with no bulk discount, so the price is `(wholesale + 10 + 20 + 0.30) / 0.971`, rounded up to a clean number. Not included: return shipping (unknown), clinician/support costs, refunds, ad spend.

### Rationale
- The earlier draft plan (prices $99-$189) ignored the $10 dropship shipping, which cut real net per kit to roughly $14-$28 and under $20 for most kits.
- Prices below are the lowest round prices that clear $20; going higher is a positioning choice, going lower only makes sense with bulk discounts.
- At 5+ kits per order, the 5% discount returns about $4-7 per kit (10+ about $7-14, 20+ about $14-29), so margin improves with volume; do not price below the table until bulk ordering is real.
- Each Noovit kit is matched to the closest Choose Health dropship kit by purpose and marker count, not by name.

### Launch (3 kits)
| Noovit kit | Choose Health kit (markers) | Wholesale | Price for $20+ | Net per kit | Earlier draft price |
|---|---|---|---|---|---|
| Perimenopause Check | Female Hormone Test, without testosterone (6) | $100 | **$135** | ~$21 | $129 |
| Stress Check | Adrenal Function Test (4) | $80 | **$115** | ~$21 | $109 |
| Thyroid Check | Thyroid Test (4) | $95 | **$130** | ~$21 | $129 |

If the perimenopause kit has to be the with-testosterone version ($165), price at about **$205** (net ~$24; $202 nets ~$21).

### Second wave, January (3 kits)
| Noovit kit | Choose Health kit (markers) | Wholesale | Price for $20+ | Net per kit | Earlier draft price |
|---|---|---|---|---|---|
| Men's Health Check | Male Hormone Test (7) | $105 | **$140** | ~$21 | $139 |
| Heart & Metabolic Check | Cardiovascular Test (9) | $90 | **$125** | ~$21 | $119-129 |
| Women's Wellness Panel | Female Wellness Test, without testosterone (10) | $145 | **$185** | ~$24 | $189 |

Heart & Metabolic only goes ahead if the Cardiovascular Test's 9 markers include ApoB or hs-CRP (unconfirmed; ask sales), otherwise a competitor's cheaper test is the better deal. Competitor prices quoted in the earlier draft (Everlywell $99 and $249) were not verified.

### Third wave, after first kits sell (3 kits)
| Noovit kit | Choose Health kit (markers) | Wholesale | Price for $20+ | Net per kit | Earlier draft price |
|---|---|---|---|---|---|
| Kidney Check | Kidney Function Test (7) | $70 | **$105** | ~$22 | $99 |
| Liver Check | Liver Function Test (6) | $70 | **$105** | ~$22 | $99 |
| Egg Reserve Test (AMH) | Female Fertility Test (7) | $120 | **$155** | ~$20 | $149 |

### Not in the Choose Health dropship catalog (8 kits)
| Noovit kit | Issue | Action |
|---|---|---|
| Iron & Nutrient Check | No ferritin/iron kit in the dropship store | Keep waiting list; look at another lab, or a custom panel (50-kit minimum; ferritin, iron, TIBC, UIBC, TSAT, B12, vitamin D are supported markers) |
| Vitamin D Test | Only inside the $90 Metabolic & Vitamin D panel | Hold |
| Vitamin B12 Test | Only the $100 Methylation Test (3 markers) | Hold |
| A1c Test | Only inside panels (e.g. Core Metabolic $65) | Hold |
| Inflammation Test (hs-CRP) | No standalone kit | Remove (or via custom panel later) |
| Prostate Check (PSA) | No standalone kit in dropship catalog (PSA is a supported marker, so a custom panel is possible) | Remove for now |
| Omega-3 Index | Not a Choose Health test (not a supported marker) | Link to an outside provider for commission |
| STI Test | Needs clinician follow-up for positives and strict privacy | Remove for now |

### Site impact
- 9 kits stay: 3 launching, 6 marked "coming soon".
- 5 kits stay "coming soon" with waiting lists while another lab or decision is pending: Iron & Nutrient, Vitamin D, B12, A1c, Omega-3.
- 3 kit pages removed: hs-CRP, PSA, STI. Range goes from 17 to 14 kits.

### To confirm with sales before locking prices
Return shipping (who pays), whether the wholesale price already includes clinician approval and lab fees, exact marker lists for the Female Hormone (without), Female Hormone (with), Adrenal, Thyroid and Cardiovascular kits, and bulk-order terms.

## Custom panels
Pricing calculator (Learning Center): build a panel from 50+ biomarkers with live pricing and a downloadable branded quote. **Minimum order 50 kits**; volume discounts 100-249 5%, 250-499 10%, 500-999 20%, 1000+ call sales. Quick-start panels include Female Hormone Panel 1 $100, Female Hormone Panel 2 $125, Female Wellness $145, Female Fertility $120, Thyroid $95, Adrenal $80. Claimed: CAP accredited, CLIA certified (48 U.S. states), HIPAA compliant, shipped nationwide.

## Supported markers relevant to perimenopause
estradiol (`ds_estradiol` / `tasso_estradiol`), FSH, LH, progesterone, AMH (`tasso_amh`), cortisol, DHEA-S, DHEA-S:cortisol ratio, total/free testosterone, SHBG, free androgen index, TSH/FT3/FT4/TPO-Ab, vitamin D, B12, ferritin, A1c, fasting insulin, HOMA-IR, lipids (ApoB, Lp(a)), IGF-1. Post-menopausal estradiol and LH variants exist. Marker IDs use prefixes `ds_` (venous/standard) and `tasso_` (finger-stick/dried blood), plus `ratio_*`. Which markers each kit includes is not confirmed.

## White-label results portal
`/white-label/preview` shows a branded customer dashboard (demo brand "Labwell Healthcare"): latest results with optimal / suboptimal / out-of-range counts, markers needing attention with ranges and last-test trend, "schedule a call" with the brand's team, kit tracking timeline, footer "Lab testing powered by Choose Health · CLIA-certified, CAP-accredited labs". Whether it can be branded for Noovit and what it costs was not found; ask sales.

## Accuracy data
Collection-accuracy page (AdvanceDx finger-stick vs venipuncture, 42 markers): average R 0.975; 13 markers R ≥ 0.99; 37/42 R ≥ 0.95. Relevant: AMH 0.999, FSH 0.999, LH 0.992, SHBG 0.993, estradiol 0.982, progesterone 0.978, testosterone 0.985, cortisol 0.962, vitamin D 0.976, TSH 0.997, free T3 0.948, free T4 0.857 (weakest), albumin 0.903.

## Marker ranges
Portal table at `/dashboards/markers-ranges` lists ranges by marker, gender, age band and status (Optimal, Normal Low, Normal High, High, Very High, Low). Usable as the reference for displaying results; also available at `GET /marker-ranges`.

## Support and learning
Support ticket form (subject + description). Video tutorials: Dropship a Single Kit; Bulk Order Multiple Kits; Using the Pricing Calculator. Blog list exists.

## Open questions for Choose Health sales
1. Enable API access and issue sandbox + production keys and the production base URL.
2. Is the account dropship-only until approved? Does the Settings "provider/clinic name, HCP license" mean Noovit needs its own licensed clinician, or does the CYH clinician network cover approvals and consults?
3. Who handles consumer support and result explanations (the demo portal shows a "book a call" option)?
4. Payment terms for dropship orders (card on file, invoice, prepay) and any minimums.
5. Can the white-label results portal be branded for Noovit, and at what cost; or use the results API in the custom store only.
6. Exact marker lists for the female hormone kits (do the 6 markers include FSH, estradiol, progesterone?), which one suits perimenopause, and whether a custom female kit is possible below the 50-kit minimum. Also the Cardiovascular Test markers (ApoB / hs-CRP?).
7. Limits on states served for kits and clinician approval (portal says 48 U.S. states for CLIA/labs) and compliance expectations for supplement + lab-testing marketing claims.
8. Return shipping: who pays, and is it included in the wholesale price?

## Suggested build outline for the Next.js + Stripe store (not started)
- Stripe `checkout.session.completed` webhook -> server route creates the Choose Health customer and places the dropship order; store `userId`, `orderId`, `barcodeId` in the database (e.g. Supabase).
- Public webhook routes for Order Status, Tracking and New Lab Result that verify `x-api-key`; keep the API key in Vercel environment variables, never in code.
- Results page rendering `markers[]` with `optimalRange`, `status`, and clinician approval details.
- Treat results as health data: access control, encryption, minimal logging, privacy policy and HIPAA/consent review before launch.

## Added 3 Dec (Claude, from Choose Health's public product pages)
Marker lists and Choose Health's own consumer prices for the matching kits (choosehealth.io/product/...):
| Public test | Markers | Their consumer price | Likely dropship kit (wholesale) |
|---|---|---|---|
| Female Hormone Test | progesterone, estradiol, FSH, LH, TSH, visceral fat (estimate) | $125 | Female Hormone, without testosterone, 6 markers ($100) |
| Cortisol Test | cortisol, DHEA-S, DHEA-S:cortisol ratio, visceral fat | $110 | Adrenal Function Test, 4 ($80) |
| Thyroid Test | TSH, free T3, free T4, TPO antibodies | $120 | Thyroid Test, 4 ($95) |
| Cardiovascular Test | ApoB, ApoA1, Lp(a), HDL, LDL, triglycerides, cholesterol, VLDL, hs-CRP | $125 | Cardiovascular Test, 9 ($90) |
| Male Hormone Test | total and free testosterone, **PSA**, estradiol, SHBG, LH, visceral fat | $125 | Male Hormone Test, 7 ($105) |
| Kidney Function Test | creatinine, eGFR, fasting glucose, HbA1c, hs-CRP, visceral fat | $90 | Kidney Function Test, 7 ($70) |
Consequences: the perimenopause markers are confirmed on the 6-marker kit (match by marker count still to confirm with sales);
Heart & Metabolic has ApoB and hs-CRP (go ahead; it has no HbA1c, so our page must change); PSA is covered inside the
Men's Health Check; our Kidney Check page lists BUN/electrolytes that this kit doesn't have (rewrite). Choose Health
sells the same tests to consumers, often for less than the "$20 net" prices above: see the pricing note in chat / TODO.
