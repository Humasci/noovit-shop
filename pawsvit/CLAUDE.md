# Pawsvit: project memory

Read this first. It is the standing context for any session working on this repo. Open items live in `docs/TODO.md`
(the single source of truth for what's left); history lives in `docs/PROGRESS.md`.

## What this is
- **Pawsvit** (working name, will change): a US direct-to-consumer **pet wellness** store: supplements for dogs and
  cats, dosed by weight, every ingredient and amount listed. Subscribe & save, free US shipping, 90-day first-jar guarantee.
- **Origin (4 Dec 2026):** pets were removed from Noovit (human supplement brand, separate repo `Humasci/noovit-shop`)
  and cloned into this app. This repo started as a copy of the Noovit platform: catalog, cart, checkout, Stripe,
  subscriptions, customer account, Admin, feeds, emails, quiz, AI advisor, blog, reviews, affiliates, coming-soon gate.
  All human-only content (guides, programs, at-home tests, labels pipeline, women's/men's hubs) was removed.
- **Owner:** UK resident, bootstrapping, budget-constrained. Owner also has Barbill LLC: never trade under it.
- **Legal entity: undecided.** `LEGAL_NAME` in `lib/site.ts` is still "Noovit LLC" as a placeholder. Decide (new LLC or
  Noovit LLC with a DBA) before launch; policies, emails and the footer read the constant.
- **Status:** pre-launch draft. `SITE_LIVE` off: the public sees `/coming-soon`, every response is `noindex`.
  All six products in `data/products.ts` are `hidden` drafts with placeholder formulas, doses and prices.
- **Domain:** `pawsvit.com` is NOT verified as owned or available. Check it (and trademark) before anything public.
- **Supplier:** none chosen. Supliful (Noovit's supplier) has no pet line we know of; research needed (TODO).

## Rules (binding)
- **Pet compliance:** pet supplements sit under FDA CVM and state feed law (AAFCO model), not the human DSHEA
  regime. Before launch: confirm each ingredient is allowed in pet food/supplements, label format (AAFCO), state feed
  registrations, and whether NASC (National Animal Supplement Council) membership is wanted. **Never xylitol.**
  Species-specific: never give a cat a dog product. Dose by body weight, always with "check with your vet".
- **Claims:** structure/function only ("supports joint comfort"), never treats/cures/prevents/mitigates. No unverified
  trust claims: no "vet formulated", "vet reviewed", "third-party tested", "GMP", "made in USA" until proof exists.
  Real vet review (named, with consent and FTC-style disclosure of any relationship) comes before any vet wording.
- No fake "was" prices; "launch price" only if really raised later. US spelling, plain short sentences.
- Guides: none yet. Every guide needs species-correct evidence (dogs, cats, or lab animals, say which) and a vet reviewer.
- Never commit secrets; never ask the owner to paste keys in chat.
- The owner prefers a clear recommendation over a menu, and plain explanations.

## Product decisions (placeholders until a supplier and a vet confirm)
- Range: Hip & Joint Chews (dogs), Calming Chews (dogs), Probiotic Chews (dogs), Skin & Coat Chews (dogs, salmon oil),
  Probiotic Powder (cats), Hairball & Digestive Chews (cats). Colours, prices and formulas are drafts (`data/products.ts`).
- Concern pages (`lib/goals.ts`): Hips & Joints, Digestion & Gut, Calm, Skin & Coat, Hairballs. Quiz: `lib/quiz.ts`
  (species, size, life stage, signs, diet; recommends up to 3, routes vet-worthy answers to "talk to your vet").
- Product images are generated jar art (`lib/product-art.ts`, `lib/product-art-png.ts`) until real photos are
  uploaded in Admin. Brand mark: paw (`components/brand/PawMark.tsx`). Palette: pine `#1b3a34`, burnt orange accent.
- Photos in `public/images/pets` came from Noovit Pets (owner-supplied / Pexels / Unsplash licences).

## Tech (inherited from the Noovit platform, same behavior)
- Next.js 16 (App Router), React 19, Tailwind v4, Supabase (Postgres + PostgREST), Stripe (Checkout + subscriptions),
  Resend, Vercel. Fonts self-hosted. **Read `node_modules/next/dist/docs/` before using Next APIs** (see AGENTS.md).
- Pre-launch gate: `proxy.ts` + `lib/launch.ts` (`SITE_LIVE`, `ORDERS_OPEN`, preview link). Settings: `lib/settings.ts`
  (Admin values > env > defaults). Catalog: seed `data/products.ts`; live catalog is the `products` table (jsonb `data`).
- URLs: `lib/urls.ts` (`productPath(slug)`; always link products with it). Feeds in `lib/feeds`. Advisor: `lib/advisor.ts`
  (Gemini, vet-referral rules) and `lib/advisor-rag.ts` (BM25 over products, FAQs, Journal).
- Customer account (passwordless email link), subscriptions via Stripe, Admin (`/admin`, secret `ADMIN_PATH`), affiliates, reviews.
- DB changes: migrations in `supabase/migrations`, **run by the owner** in the Supabase SQL editor. This is a NEW
  Supabase project (never reuse Noovit's). Own Stripe account/keys, own Resend domain, own Vercel project.
- Commands: `npm run build`, `npm run lint`, `npx tsc --noEmit`, `npm run stripe:sync`, `npm run catalog:seed`.

## Working conventions
- Develop on the branch the session names; no PRs unless asked. Keep `docs/TODO.md` current after every batch and add
  a line to `docs/PROGRESS.md`. Never name AI models in code, docs or commit messages beyond the commit trailers.
- Portable brand brief for other AI tools: `docs/PAWSVIT_CONTEXT.md` (keep in step with this file).
