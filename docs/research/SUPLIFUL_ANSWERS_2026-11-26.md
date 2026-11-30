# Supliful's answers (Victor Bautista, 26 Nov 2026)

Reply to our 7 questions (`docs/outreach/2026-11-26-supliful-reply.md`). Points he marked "confirm with the team" are still open.

## What it means for us
| Topic | Answer | What we do |
|---|---|---|
| Orders from our site | Manual orders in the dashboard (paid plan) work now. API exists for non-Shopify stores (help article 6127131), "weeks to build". No known CSV upload. | Launch with manual orders (Admin → Fulfilment → copy address → Supliful manual order). Build the API link after launch, once Pro gives us an API key. |
| Tracking | Shows under Orders; Supliful emails both us and the customer when it ships. Automatic tracking back via API: being confirmed. | We still enter tracking in Admin (our branded shipping email + My Account tracking). Check whether Supliful's customer email is Supliful-branded; if so, ask to turn it off. |
| Cost per order | **Pro tier price = product only.** Plus fulfilment $1.99 first unit of each product (+$1.29 each extra unit of the same product), 2.99% processing on the subtotal, shipping by weight (US from ~$5.29 up to 0.5 lb). | This matches the "delivered cost" we used on 31 Oct (e.g. creatine $7.14 + $1.99 + $0.21 + ~$5.30 ≈ $14.69), so the 31 Oct margin table stands. The owner's 24 Nov note "Pro price includes delivery" was wrong. Pro tier-1 product prices (still to send) only make it a bit better. |
| Carriers / timing | USPS in the US: 2–4 business days regular, 1–3 express. Fulfilment 2–5 business days after acceptance. | Site copy should say ships in 2–5 business days, arrives 2–4 days after. |
| Two creatine labels | Two listings, no extra charge known; each counts as its own product for the $1.99 fee. | Fine. |
| Documents | Supliful's records list all 7 products as third-party tested, made in the USA, GMP (NSF: Magnesium, CoQ10, Platinum Turmeric, Creatine; UL: Ashwagandha Plus, Lion's Mane, Creatine Hydration). He'll send GMP certificates + sample COAs. His own cautions: COAs may not name the independent lab (ask help@supliful.com for original lab reports before saying "third-party tested"); "Made in USA" has a stricter legal standard (FTC "all or virtually all"). | When the certificates arrive: "Made in a GMP-registered facility (NSF/UL)" is supportable per product. "Third-party tested" only with the original independent lab reports. "Made in the USA" stays off until the regulatory reviewer checks it. |
| Packaging | Standard packaging only on Pro; inserts/branded boxes are Enterprise. | Plain parcels at launch; the bottle label carries the brand. |
| Samples | Sample price + fulfilment + processing + shipping; up to 3 per product; discount on a first sample order with 3+ different products, 10% off 3 units of one product. 24–48 h label check, 2–5 days fulfilment, 2–4 days delivery. No fulfilment on holidays. | **Order samples now** (one of each of the 7, with our labels): checks the print, gives photos, and is the real end-to-end supplier test. |
| Lost/damaged parcels | Return, refund and replacement policy (help article 5415148); claim window being confirmed. | Our 90-day guarantee stays; we replace/refund the customer, then claim from Supliful. |

## Margins, re-checked with this formula (per bottle, one-time price, after a ~3% + $0.30 card fee)
Delivered cost = product + $1.99 + 2.99% of product + ~$5.30 shipping (one bottle under 0.5 lb).
- Ashwagandha $29 → ~$17.6 · Magnesium $29 → ~$15.1 · CoQ10 $28 → ~$15.0 · Lion's Mane $35 → ~$19.9 · Turmeric $29 → ~$16.8 · Creatine $32 → ~$16.3 (31 Oct figures).
- **Creatine Hydration+ $36:** owner's Pro product price $9.85 + $1.99 + $0.29 + ~$6 shipping (300 g tub, likely over 0.5 lb) ≈ $18.1 delivered → ~$16.8 left; subscribed $31 → ~$12. Still fine.
- **Stacks:** two products in one parcel = two $1.99 fees but one shipping charge, so stacks keep their margin (Sleep & Calm $49 → ~$29 left).

## Customer Service answers (Karl, human agent, 30 Nov 2026)
- **Manual orders work without Shopify** and without publishing: products saved in My Products (draft is fine) can be
  ordered from Orders → Order products → Manual order. Active Pro membership needed for customer orders.
  Help: https://help.supliful.com/en/articles/5907587-how-to-place-a-manual-order. Decision: stay with Supliful; ODF stays a backup.
- **No CSV upload.** No public order API (Karl). Their help article "API Access" (18630091) says API access is available
  on request on Pro/Enterprise via live chat: ask once on Pro, before building the hidden-Shopify route.
- **Tracking:** shown in the Supliful dashboard once shipped. **Supliful sends no shipping email for manual orders**:
  we copy the tracking number into Admin → Fulfilment, which sends our own shipped email.
- **Claims:** damaged/defective/wrong items within 30 days of delivery; lost parcels within 30 days of the estimated
  delivery date (https://help.supliful.com/en/articles/5415148-return-refund-replacement-policy).
- **Holiday schedule:** none confirmed yet.
- **Prices:** see the catalog (Explore product pricing). Samples are charged at tier 1.
- **COAs / GMP:** in Supliful's Product Compliance Documents (Notion). Internal due diligence only: never publish them or use
  them as marketing (so still no "GMP" / "tested" claims on the site).
- **Insurance:** all brand holders selling Supliful products are already covered as additional insureds under Supliful's
  policy; a specifically named additional insured comes at higher order volume. They still recommend our own policy.
