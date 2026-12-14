# Conversion tracking: Google Ads + Microsoft Ads (14 Dec 2026)

## What the site already sends (no code changes needed)
On the order-confirmation page (`/checkout/success`, `components/analytics/PurchaseTracker.tsx` → `lib/analytics.ts`), once per order:
- **Google Tag Manager `GTM-5LKW5HGS`:** `dataLayer` event `purchase` with `ecommerce.transaction_id` (Stripe session id),
  `ecommerce.value` (order total, USD), `ecommerce.currency` = `USD`, `ecommerce.items[]` (item_id = product slug).
- **Microsoft UET `97296488`:** `uetq.push('event', 'purchase', { revenue_value, currency: 'USD', ecomm_prodid, ecomm_pagetype: 'purchase' })`.
- Also: `begin_checkout` / InitiateCheckout, `add_to_cart`, `view_item`, `generate_lead` (sign-ups).
- Tags load at once on `/checkout*` pages (others after 3.5 s or first interaction), only if the visitor didn't Decline
  cookies, and never on health/test/account pages. Kit purchases are never sent (success page skips the tracker).

## Google Ads (direct conversion tag in GTM: most accurate, no import delay)
1. Google Ads → **Goals → Conversions → Summary → + New conversion action → Website**, enter `noovit.com`, Scan.
2. **+ Add a conversion action manually**: Category **Purchase**; name `Purchase`; Value **Use different values for each
   conversion**, default `32` USD; Count **Every**; click-through window 30 days; attribution Data-driven. **Done → Save and continue**.
3. Choose **Use Google Tag Manager**. Copy the **Conversion ID** and **Conversion label**.
4. GTM (tagmanager.google.com → container GTM-5LKW5HGS):
   - **Variables → New → Data Layer Variable**: `ecommerce.value` → save as `DLV – value`; `ecommerce.transaction_id` → `DLV – transaction_id`.
     (Skip if they already exist from the GA4 setup.)
   - **Triggers → New → Custom Event**: event name `purchase` → save as `Purchase`.
   - **Tags → New → Conversion Linker**, trigger **All Pages** → save.
   - **Tags → New → Google Ads Conversion Tracking**: Conversion ID + label from step 3; Conversion value `{{DLV – value}}`;
     Transaction ID `{{DLV – transaction_id}}`; Currency code `USD`; trigger `Purchase` → save as `Google Ads – Purchase`.
   - **Submit → Publish**.
5. Optional, also useful: link GA4 to Google Ads (GA4 Admin → Product links → Google Ads) for audiences. Don't also import
   GA4 `purchase` as a primary conversion, or purchases count twice.

## Microsoft Ads (UET event goal)
1. Microsoft Ads → **Conversions → Conversion goals → Create**.
2. Goal category **Purchase**; type **Website**.
3. Goal type **Event**; **Action** *equals* `purchase` (leave Category/Label/Value conditions empty).
4. Revenue: **Conversion value may vary** (dynamic), default `32`, currency **USD**. Count **All**. Window 30 days.
5. UET tag: select **97296488**. Save.
6. Auto-tagging (msclkid) stays on (default).

## Testing (after setup)
- Google: GTM **Preview** → place a real order on noovit.com (refund it after in Stripe) → on the success page
  `Google Ads – Purchase` fires with the value. Google Ads shows "Recording conversions" within ~24 h.
- Microsoft: install **UET Tag Helper** (Edge/Chrome) → same test order → the `purchase` event with `revenue_value`.
  The goal shows "Recording conversions" within ~24 h.
- Accept cookies in the test browser first (Decline switches all tags off).
