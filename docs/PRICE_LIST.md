# Price list (updated 26 Nov 2026)

## 26 Nov 2026: launch price rise (owner approved)
Supliful confirmed the real cost per order = Pro product price + $1.99 fulfilment (+$1.29 per extra unit of the same product) + 2.99% processing + shipping (~$5.29 under 0.5 lb). Single-bottle subscriptions were left with ~$10, so three products with room under their identical-formula competitors went up (SQL: `supabase/manual/2026-11-26-price-rise.sql`):

| Product | Was | **Now** | Left one-time / subscribed (after Supliful + card fee) |
|---|---|---|---|
| Magnesium Sleep+ (+ Magnesium for Men) | $29 | **$32** | ~$18.00 / ~$13.15 (Fernwood same formula $39.99) |
| CoQ10 | $28 | **$32** | ~$18.90 / ~$14.05 (Cortex $39.99) |
| Creatine, Creatine for Her (+ for Men) | $32 | **$34** | ~$18.00 / ~$13.15 (Kinetic $44.99) |
| Sleep & Calm Stack | $49 | **$52** | parts $61 |
| Strength / Strength for Her / for Men | $52 | **$56** | parts $66 |
| Focus Stack | $54 | **$57** | parts $67 |

Unchanged: Ashwagandha Calm+ $29 (Cortex $29.99), Lion's Mane $35, Turmeric Complex $29, Creatine Hydration+ $36, Calm & Focus $55.
Margins for everything at the new prices: `docs/research/SUPLIFUL_ANSWERS_2026-11-26.md`. The tables below are history.


_How prices work: the **one-time price** is per bottle. **Subscribe** and the **3-pack** are $5 less per bottle, the **6-pack** and **subscribe ×3** are $10 less ("From $x" on cards). Bundles have one price, with $5 off on subscription. Shipping is free on everything._

_Rule of thumb from the Google Shopping analyses (`docs/SHOPPING_ANALYSIS_*.md`, `docs/pricing/noovit-pricing.xlsx`): sit in the premium-DTC band, but **never above a competitor selling the identical Supliful formula** (Vitasy's Cortex/Compass/Fernwood brands), and win on evidence, content and bundles._

## Price strategy (3 Nov): launch prices now, premium later
The owner's goal is a premium, Thorne-level brand. The prices below are **launch prices**.
- **Honest framing only:** "Launch price" or "Founding customer price" is fine. A struck-through "regular" price is only
  allowed if that price was really charged for a meaningful period (FTC 16 CFR 233.1). So: launch at these prices, then
  raise them for real; existing subscribers can keep theirs ("founding member pricing"), which is also a good retention hook.
- **What earns the premium (in this order):** reviews and repeat buyers; published COAs / third-party testing; the brand
  and packaging; own formulas that differ from the identical Supliful products Vitasy sells at $29.99 (with identical
  formulas next to each other on Google Shopping, a big premium won't hold).
- **Target step-up:** about +$5–10 per product once there are 50+ reviews and COAs on the pages (e.g. magnesium $29 → $36,
  lion's mane $35 → $42). Thorne sits around $25–60 per bottle.

## Launch products (Supliful formulas confirmed)
Core-5 prices cut on 30 Oct after the competitor teardown (`docs/research/COMPETITORS_CORE5.md`): under the Vitasy twins
(Fernwood/Cortex/Kinetic) on identical bottles, and closer to the premium median per day.

| Product | 28 Oct | **Now (30 Oct)** | Subscribe / 3-pack | 6-pack | Why |
|---|---|---|---|---|---|
| Magnesium Sleep+ (275 mg glycinate, 90 caps) | $32 | **$29** | $24 | $19 | Fernwood (same formula) $39.99 / $31.99; our 275 mg is ~1.4× Momentous |
| Ashwagandha Calm+ (KSM-66 600 mg) | $32 | **$29** (31 Oct; was $27) | $24 | $19 | Cortex (same formula) $29.99; value brands sell 600 mg KSM-66 for $0.28–0.33/day |
| Lion's Mane (1,000 mg organic) | $40 | **$35** | $30 | $25 | Cortex $44.99, Host Defense $33.95; median $0.57/day |
| Turmeric Complex (Platinum Turmeric) | $36 | **$29** (1 Nov; was $36) | $24 | $19 | Supliful suggests $25.90; formula is mostly root powder + glucosamine (shellfish) |
| Creatine (281 g, 50 servings) | $34 | **$32** (31 Oct; was $29) | $27 | $22 | Kinetic $44.99; Momentous/Thorne ~$0.48/day with NSF Sport |
| CoQ10 200 mg (draft, hidden) | $32 | **$28** | $23 | $18 | Cortex $39.99; 2× Thorne's dose |

## Pending a second supplier (prices set to the market tier)
| Product | Was | **Now** |
|---|---|---|
| Probiotic Gut+ | $40 | **$38** |
| Glucosamine Joint+ | $40 | **$36** |
| Collagen Glow+ | $40 | **$34** |
| Menopause Balance+ | $40 | **$38** |
| Zinc | $30 | **$22** (commodity; Thorne ~$15) |
| Iron Complex | $30 | **$24** |
| Vitamin D3 & K2 | $30 | **$26** |
| Daily Multi+ | $35 | $35 (unchanged) |
| Biotin Complex | $40 | **$28** |
| Niacinamide Complex | $40 | **$32** |
| Mushroom Clarity+ (powder) | $45 | **$42** |
| L-Theanine Calm Focus (hidden) | $30 | **$26** |
| NAC (draft) | $30 | **$28** |
| Focus Complex (hidden) | $45 | $45 (unchanged) |
| Berberine Complex (hidden) | $40 | **$36** (only if a 500 mg source is found) |
| Odorless Garlic (hidden) | $30 | **$26** |

## Bundles (about 14–16% off the parts)
| Bundle | Parts at new prices | Was | **Now** |
|---|---|---|---|
| Sleep & Calm Stack (Magnesium + Ashwagandha) | $56 | $55 | **$49** (30 Oct) |
| Gut & Immunity Reset (Probiotic + D3&K2 + Zinc) | $86 | $79 | **$74** |
| Joint Support Trio (Glucosamine + Turmeric + Collagen) | $106 | $95 | **$89** |

Pet products moved to the separate Pawsvit brand (4 Dec 2026); see `docs/` in the Pawsvit repo (Humasci/noovet).

## Margin check (Supliful all-in ≈ $10–11 per bottle)
- At **$29** (assuming $11 all-in): ~$17 profit (≈59%) one-time; ~$12 on subscription.
- At **$27** (ashwagandha): ~$15 one-time, ~$10 subscribed. Still fine, but watch Supliful's real cost.
- At **$22** (zinc): ~$10 one-time, ~$5.20 subscribed. That's thin, so zinc works best inside the Gut & Immunity bundle.
- Replace the placeholder costs in the workbook once Supliful prices arrive, and re-check.

## Applying on the live store
1. Run `supabase/manual/2026-10-28-catalog-update.sql` (Part 4), then `supabase/manual/2026-10-30-core5-prices.sql` (the core-5 cut and the Sleep & Calm Stack).
2. **Admin → Products → Sync to Stripe** (or `npm run stripe:sync`) so Stripe Checkout charges the new prices.

## Margin check with Supliful's delivered costs (31 Oct)
Supliful shows a range per product: **product cost – delivered cost** (product + shipping + fulfilment + processing).
Creatine: $7.14 – $14.69; turmeric: $4.05 – $11.05. Left per order after the delivered cost and a ~3% + $0.30 card fee:
- Creatine $32 → ~$16.30; subscribed $27 → ~$11.50 (at $29/$24 it was ~$13.20/~$8.30, too thin with marketing).
- Ashwagandha $29 → **$17.58** ($10.25 delivered, confirmed 1 Nov); subscribed $24 → $12.73.
- Magnesium $29 → **$15.08** ($12.75 delivered, confirmed 1 Nov); subscribed $24 → $10.23. Right at the target: don't discount it further; it earns its keep in the Sleep & Calm Stack.
- CoQ10 $28 → **$15.01** ($11.85 delivered, confirmed 1 Nov); subscribed $23 → $10.16. At the target: no extra discounts.
- Lion's Mane $35 → **$19.86** ($13.79 delivered); subscribed $30 → $15.01.
- Turmeric Complex **$29** (cut from $36: Supliful's Platinum Turmeric is mostly root powder; suggested $25.90) → **$16.78** ($11.05 delivered).
- Colostrum+ $35 → **$21.00** ($12.65 delivered; Supliful suggests $39.95).
- Extra items in the same order cost about the product price plus a little shipping, so packs and bundles earn most.
All core delivered costs confirmed 1 Nov (magnesium, ashwagandha, lion's mane, creatine, CoQ10, turmeric) plus colostrum and NAD+.

## Trend products (31 Oct, hidden drafts until Supliful facts + costs are confirmed)
| Product | Price | Subscribe | Delivered cost | Left per first order |
|---|---|---|---|---|
| NAD+ Complex (NAD+ 500 mg + quercetin 250 mg + resveratrol 150 mg, 60 caps) | **$38** | $33 | $12.99 | ~$23.60 (Cortex sells the same at $39.99; Supliful suggests $60) |
| NMN 500 mg (30 caps) | **$39** | $34 | ? | send the range |
| Colostrum+ powder (2,300 mg, 25% IgG, 69 g) | **$35** | $30 | ? | send the range |
| Deep Sleep Complex (melatonin 2 mg + herbs, 60 caps) | **$27** | $22 | ? | send the range |

