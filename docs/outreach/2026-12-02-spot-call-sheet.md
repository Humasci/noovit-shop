# Spot call sheet (2 Dec 2026)

**Goal:** a signed lab partner for 3 launch kits, with a real per-kit price. IHD Lab hasn't replied since 25 Nov.
**Opening (30 seconds):** "Noovit is a US evidence-led wellness brand: supplements plus at-home tests, sold on our own site
(Next.js + Stripe). Supplements launch in December. We want to add 3 branded at-home kits as soon as possible, starting
small (under 100 kits a month), then grow to more panels."
Don't sign or pay on the call. Ask for everything in writing.

## What we already know about Spot (their public docs, read 19 Nov)
- White-label kits and packaging, branded results portal (hosted by Spot or on our site), fulfilment and shipping.
- **Own physician network "licensed in all 50 states"**; customer phone/SMS support; free reshipping and recollection help.
- Custom panels ("If you want to test it, we'll build it"); blood-spot cards or Microtainer; one kit can combine formats.
- REST API v2 + webhooks (OpenAPI spec): a Stripe-paid order on our site can create a Spot order automatically.
- "No upfront costs", "usage-based pricing". No prices or test menu published (checked again 2 Dec).
- **New from their docs (2 Dec):**
  - The customer **registers the kit on our branded portal** (Spot collects the registration data, not us).
  - An automatic **exclusion check** (age, sex, location) approves or denies each patient.
  - **Retail kits:** we can buy kits in bulk and stock them ourselves; **multi-purpose kits** let the customer pick the test at
    registration. This could let ODF store kits and ship them with supplement orders (Francisco offered this).
  - Failed collections are tracked (`collection_exception`); results arrive by webhook or in the portal.

## The 3 launch kits (ask about these first)
1. **Iron & Nutrient Check:** ferritin, serum iron, vitamin D (25-OH), vitamin B12, folate, magnesium
2. **Perimenopause Check:** FSH, LH, estradiol, progesterone, TSH
3. **Stress Check:** cortisol and DHEA-S
Later (just ask "possible?"): Thyroid (TSH, free T4, free T3, TPO), Heart & Metabolic (lipids, ApoB, HbA1c, hs-CRP),
Men's (total/free testosterone, SHBG, estradiol), Women's Wellness, Vitamin D alone, B12 alone, A1c alone.

## Questions, in order
**1. Menu and collection**
- Can you run the 3 kits above? Blood-spot card or Microtainer? One collection per kit?
- Magnesium: serum, whole blood or RBC? (On a blood spot it's usually whole blood: that's fine, we just say so.)
- Cortisol: blood or saliva? Morning collection?
- Can you send your ready-made panel list?

**2. Price (the decision)**
- All-in price per kit: kit, shipping both ways, lab, physician review, results portal, support.
- Any setup fee, monthly fee or minimum volume? Price breaks by volume?
- Target: about $50 or less per kit for the Iron & Nutrient Check, so it can sell at $79–99.

**3. Doctors, states, rules**
- Your physicians order and review every test? What happens with a critical result (who calls the customer)?
- Which states are excluded (NY, NJ, RI, MD)? Does the API reject those, or do we block them at checkout?
- Age limits (we sell 18+).
- Which labs run the tests? CLIA and CAP? Who is the kit manufacturer for FDA purposes?

**4. Failed samples and support**
- Failure rate for finger-prick blood spots? Is recollection free?
- Who answers customer questions about results (your support or ours)? We never interpret results ourselves.

**5. Branding and packaging**
- Can the kit box carry our own design (we have drafts in our card style, one color per category)? Minimums and cost?
- Can the results portal and emails show only the Noovit brand?
- Discreet outer packaging?

**6. Tech and data**
- API v2 for new partners? Sandbox access before signing? Time to go live?
- Can results stay in your hosted portal at first (we store order status only, never results)?
- Will you sign a BAA? How do you handle consent for Washington's My Health My Data Act?

**7. Retail and multi-purpose kits (new)**
- Price per retail kit bought in bulk, minimum order, shelf life? Could our supplement fulfiller (ODF) store and ship them?
- Multi-purpose kits: which panels can share one kit? Does the price differ by the test chosen?
- Can we embed registration in our site with your registration token, so customers never leave noovit.com?

**8. Timing**
- How fast can 3 kits go live? Holiday closures?
- Can we get a sample kit and a sample results report?

## After the call
Ask them to email: price sheet, panel list, sample results report, API/sandbox details, agreement, and a sample kit.
Send them to me and I'll run the margins against our kit model (docs/pricing/test-kit-margins.xlsx).
Don't share yet: revenue figures, customer data, bank details.
