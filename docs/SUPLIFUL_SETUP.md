# Supliful setup pack (29 Nov 2026; bottle size fixed 3 Dec)

Everything you need to add our 8 branded products to Supliful. Do them in order, one at a time.
Send me a screenshot whenever Supliful shows a warning or asks a question you're not sure about.

## Before you start (re-checked 3 Dec)
- All 8 label files re-rendered 3 Dec: **no overflow, all text ≥ 5 pt, nothing outside the safe zone**.
  (The 29 Nov note that the bottles matched Supliful was wrong: they matched the old CoQ10 template only.)
- **Bottles (fixed 3 Dec):** the Magnesium Glycinate editor asks for **6" × 2.5" trim = 6.25" × 2.75" with bleed**, so
  every `<slug>.label.pdf` is now that size. Supliful's editors can differ by product (their older CoQ10 template was
  6" × 2.25"), so **check the size each editor shows**: 6" × 2.5" → upload `<slug>.label.pdf`; 6" × 2.25" → upload
  `<slug>.label-6x2.25.pdf`. Anything else → screenshot to me.
- **Tubs (confirmed 3 Dec in the Creatine editor):** `<slug>.tub.pdf` is **11" × 3" trim = 11.25" × 3.25" with bleed**,
  exactly what Supliful asks. All files are RGB, under 0.5 MB (limit 10 MB), and carry Noovit LLC + the Sheridan, WY address.
- No "organic", "Made in USA", GMP or "third-party tested" on any label.
- Files are in `design/labels/` (I'm also sending them to you again).

## The same 6 steps for every product
1. Supliful → **Catalog** → find the product in the table below → **Start designing** / **Customize**.
2. Check the **trim size** the editor shows and pick the file that matches (see above). **Upload** our PDF as the whole label (one file, no extra text or logos from the editor).
3. Check the preview. If you see a **warning** (safe zone, text size, resolution, bleed) → screenshot to me, don't fix it in their editor.
4. If it asks about **lot number / best-by date** → screenshot to me (our label has no space reserved; Supliful usually stamps or stickers it).
5. Name it as in the table (column "Name in Supliful") and **save**.
6. Write down the **SKU** and the **Pro price for 1 unit** in the tracker below, and send them to me.

## The 8 products
| # | Supliful catalog product | Upload this file | Name in Supliful | Store slug |
|---|---|---|---|---|
| 1 | Magnesium Glycinate (90 caps) | `magnesium-complex.label.pdf` | Noovit Magnesium Glycinate | `magnesium-complex` |
| 2 | Ashwagandha **Plus** (KSM-66), *not* plain "Ashwagandha" | `ashwagandha.label.pdf` | Noovit Ashwagandha KSM-66 | `ashwagandha` |
| 3 | Lion's Mane | `lions-mane.label.pdf` | Noovit Lion's Mane | `lions-mane` |
| 4 | CoQ10 | `coq10.label.pdf` | Noovit CoQ10 | `coq10` |
| 5 | Platinum Turmeric | `turmeric-complex.label.pdf` | Noovit Turmeric Complex | `turmeric-complex` |
| 6 | Creatine Monohydrate (tub) | `creatine.tub.pdf` | Noovit Creatine | `creatine` |
| 7 | Creatine Monohydrate **again**, as a second product | `creatine-for-women.tub.pdf` (berry label) | Noovit Creatine for Her | `creatine-for-women` |
| 8 | Creatine Hydration Powder (optional now) | `creatine-hydration.tub.pdf` | Noovit Creatine Hydration+ | `creatine-hydration` |

Watch-outs:
- **#2:** pick "Ashwagandha Plus". The plain one is root powder with no KSM-66, and our label says KSM-66 600 mg.
- **#5:** the label says "Contains: shellfish" (glucosamine). That's correct; leave it.
- **#7:** Supliful confirmed (26 Nov) two listings of the same powder are fine, at no extra charge.

## Tracker (fill in as you go)
"Max Pro price" = the highest Supliful product price that still leaves about $15 on a first one-time order
(after the product, $1.99 fulfilment, 2.99% processing, shipping ~$5.30 bottle / ~$6 tub, and the ~3% + $0.30 card fee).
If Supliful's price is above it, tell me and I'll flag it.

| # | Product | Our price | Max Pro price | Last known | SKU | Pro tier-1 price |
|---|---|---|---|---|---|---|
| 1 | Magnesium | $32 | $8.20 | ~$5.30 | | |
| 2 | Ashwagandha | $29 | $5.38 | ~$2.85 | | |
| 3 | Lion's Mane | $35 | $11.03 | ~$6.25 | | |
| 4 | CoQ10 | $32 | $8.20 | ~$4.50 | | |
| 5 | Turmeric | $29 | $5.38 | ~$3.65 | | |
| 6 | Creatine | $34 | $9.41 | $7.14 | | |
| 7 | Creatine for Her | $34 | $9.41 | $7.14 | | |
| 8 | Creatine Hydration+ | $36 | $11.29 | $9.85 | | |

"Last known" = the product price behind the 31 Oct / 26 Nov margin notes (`docs/research/SUPLIFUL_ANSWERS_2026-11-26.md`).
With those, each product leaves $16.50–19.90 on a first order. Subscriptions (−$5) leave $11.60–15.

## When you have the SKUs (pick one)
- **Easiest:** send them to me. I fill in `supabase/manual/2026-11-28-supliful-skus.sql`, you paste it into the
  Supabase SQL editor (project **glwfsyjqyduqiddfugpv**, never CCUSA), press Run, then Admin → Products → open any
  product → **Save** (refreshes the cache).
- **Or by hand:** Admin → Products → each product → **Supplier SKU** → Save.

Stacks (Sleep & Calm, Strength, Focus, Calm & Focus) need **no** SKU: the order export splits each stack into its
bottles and uses their SKUs.

## Don't
- Don't place an order in Supliful yet (another session is running the test order).
- Don't add text, logos or claims in Supliful's editor.
