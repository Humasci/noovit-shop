# Pawsvit: TODO (single source of truth)

## Owner decisions and steps
- [ ] **Name and domain:** confirm "Pawsvit" is free (trademark search on USPTO, domain `pawsvit.com`, social handles) or pick the final name. The code uses "Pawsvit" in many places; renaming is a search-and-replace plus `lib/site.ts`.
- [ ] **Legal entity:** new LLC, or Noovit LLC with a DBA? Update `LEGAL_NAME` in `lib/site.ts`, policies, emails, footer. Sales-tax, insurance (product liability for pet products) and the FDA/state registrations hang off this.
- [ ] **Supplier:** find a pet supplement manufacturer/dropshipper (Supliful has no confirmed pet line). Ask for: NASC membership, GMP/COAs, label compliance help, private label, dropship or low MOQ, product liability insurance naming us as additional insured.
- [ ] **Vet:** find a licensed veterinarian to review every formula and the dose-by-weight tables. Only after a real review may copy say "vet reviewed" (and disclose any paid relationship). Brief in the Noovit repo's `docs/hiring/` format.
- [ ] **Regulatory:** confirm with a pet-regulatory lawyer or the supplier: ingredient allowability (FDA CVM / AAFCO), label format, state feed registrations/licenses (many states), any structure/function wording limits for animal products. Never xylitol.
- [ ] **New accounts (do not reuse Noovit's):** Supabase project (run `supabase/migrations` in order), Stripe account or a separate Stripe account for this entity, Resend domain + DNS, Vercel project, Google Merchant/GA4/GTM, Klaviyo (optional).
- [ ] **Env vars:** copy `.env.example`; set `ADMIN_PASSWORD`, `APP_SECRET`, `ADMIN_PATH`. Keep `SITE_LIVE` and `ORDERS_OPEN` unset until launch.
- [ ] **Old Noovit pets waitlist:** export `source = 'pets-waitlist'` subscribers from the Noovit Supabase (Admin → Subscribers) and import them here (they asked about pet products on Noovit). Do not delete them from Noovit until handed over.
- [ ] **Hand-over of old pet URLs:** Noovit now 301-redirects `/pets` and the old pet kit pages. If Pawsvit gets its own domain, consider pointing `/pets` there.

## Build (open)
- [ ] Real brand: logo (paw mark is a placeholder), `app/icon.svg`, `app/opengraph-image.png` (still the Noovit one), `public/brand/pawsvit-logo-email.png` (emails reference it), favicon, social banners.
- [ ] Real product photos and label art once the supplier exists; upload in Admin (generated jar art is the fallback).
- [ ] Rewrite product drafts from the supplier's real facts panels (`data/products.ts`), set real prices, `supplierSku`, then switch status from `hidden` to `active`.
- [ ] Review wording of `TRUST_BAR`, homepage, FAQs and policies once facts are known; keep claims within the rules in CLAUDE.md.
- [ ] Guides/Journal: write species-correct, vet-reviewed content. `lib/guides.ts` is empty on purpose.
- [ ] Pet quiz and advisor: have the vet review the referral rules (`lib/quiz.ts`, `lib/advisor.ts`).
- [ ] `tests/e2e`: the human test suites were deleted (they asserted human slugs and prices); write new ones against the pet catalog (README there explains; `fake-stripe.mjs` still has old fixture names).
- [ ] Analytics: Noovit's GTM and Bing IDs were removed from the defaults. Set Pawsvit's own in Admin → Settings.
- [ ] Rename the photo files in `public/images/pets` that still carry human-test names (`pet-health-at-home-test-kits.jpg`, `dog-health-test.jpg`, `pets-at-home-health-tests.jpg`, `pets-urine-test-strips.jpg`) and update `data/content.ts`.
- [ ] Email logo: `lib/email.ts` uses a text wordmark until `public/brand/pawsvit-logo-email.png` exists.
- [ ] Merchant feeds (`/feeds/*`): confirm Google/Meta policies for pet supplements before submitting.
