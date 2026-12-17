# IHD Lab draft quote (Paul Aguirre, 9 Dec 2026): review

Quote PDF: `IHDLab-Noovit-Quote-DRAFT-2026-12-09.pdf` (draft, pending IHD approval, not a contract).

## What they offer
- Tasso+ upper-arm collection (serum, 1 SST tube), not finger-prick. Ships to all 50 states (USPS out, Priority Mail back).
- Per kit = lab + kit + round-trip shipping + fulfilment: **Iron & Nutrient $84** (ferritin, iron, vitamin D, B12,
  magnesium), **Perimenopause $100** (FSH, LH, sensitive estradiol, progesterone, TSH), **Stress $61** (cortisol, DHEA-S;
  morning collection).
- **Not included: physician ordering and review** (fee and excluded states to follow).
- One-time onboarding: A $1,750 (portal + API through LabFlow), B $2,500 (+ Noovit sleeve, instructions, registration
  card, branded portal). Refunded after 1,000 kits. No minimum order. Folate not possible at home.
- CLIA 05D2040304; licensed in CA, NY, MD.

## Compared with Choose Health (left per kit after cost and card fee, before IHD's physician fee)
| Kit (our price) | Choose Health | IHD Lab |
|---|---|---|
| Perimenopause ($130) | $15.93 | $25.93 − physician fee |
| Stress ($109) | $15.54 | $44.54 − physician fee |
| Iron & Nutrient ($109–119) | not available | $21.54–31.25 − physician fee |

Choose Health: no upfront cost, clinician included, Choose Health-branded box, finger-prick (not NY/RI), API being set up.
IHD: better margins, ferritin (our missing Iron & Nutrient kit), Noovit-branded sleeve, but $1,750–2,500 upfront and a
physician fee still unknown.

## Recommendation
Launch kits with Choose Health (no upfront cost, already built). Keep IHD as the second lab for **Iron & Nutrient** (only
ferritin option) and **Stress**; decide when the physician fee is known and if the onboarding fee can be spread over
the first kits instead of paid up front.

## Questions sent back (see reply draft in chat, 9 Dec)
Physician fee and excluded states; Package A box branding; onboarding paid per kit; turnaround; critical results;
failed samples; payment terms; LabFlow API for orders and shipping updates; NY coverage; gel pack/cold chain.

## Paul's answers (received 17 Dec)
The email still had two internal notes in it ("[PAUL: confirm …]"), so those two points are **not confirmed yet**.

| Question | Answer | Verdict |
|---|---|---|
| Physician ordering | They connect us to a provider network. "No per-kit fee, all-inclusive in our per-kit charge", but the referring provider "may" charge; fee and states set with that network. | **Still open**: the real cost and states are unknown until we talk to the network. |
| Onboarding | A $1,750 / B $2,500, refunded after 1,000 kits, no minimum. Spreading it over first kits: unconfirmed. | Still open. |
| Package A box | IHDLab-branded box. Noovit sleeve, instructions, card and portal = Package B only. | Clear. |
| API | LabFlow v4: kit and lab orders, signed webhooks (`order.shipment.updated`, receipt, rejection, results), replay of missed events. | Good. We would subscribe to shipment events only; results events must be ignored (we never store results). |
| Turnaround | Most within 72 business hours of arrival; 95% released within 5 business days of check-in. | Fine. |
| Critical results | Handled by the provider network that orders the test. Who calls the customer: unconfirmed. | **Must be answered in writing before we sell.** |
| Failed samples | Free replacement (only the items needed), no testing fee. | Matches our kit policy. |
| Payment | Invoiced monthly in arrears, Net 30. | Very good for cash flow: the customer pays us first. |
| Homocysteine | Possible with Tasso+; checking if it fits on the Iron & Nutrient tube, price to follow. | Nice-to-have. |
| NY coverage, cold chain | Not answered. | Ask again. |

**Decision unchanged:** launch kits with Choose Health. IHD stays the planned second lab for Iron & Nutrient and Stress,
once the provider network's fee/states and the critical-results process are confirmed in writing.
