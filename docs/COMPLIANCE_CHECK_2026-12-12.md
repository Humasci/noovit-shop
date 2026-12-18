# Ads and shopping compliance check (12 Dec 2026)

Checked noovit.com, the feeds and structured data against the official rules of Google Merchant Center, Microsoft
Merchant Center / Product Ads, Meta, TikTok and Pinterest (policy pages read 12 Dec). Re-run this list before every
review request and after any change to policies, prices, images or product copy.

## Store basics (all platforms)
| Requirement | Status |
|---|---|
| Company name, address, email and phone visible before checkout | Fixed 12 Dec: phone +1 (307) 368-1165 added to Contact, footer (every page), every policy and the Organization structured data. Name + address in footer, Contact and policies. |
| Privacy policy: company named up front, purposes, third-party ad tracking (Google, Microsoft UET, Meta, TikTok, Pinterest), opt-out, Microsoft Privacy Statement link | Fixed 12 Dec (Microsoft store disapproval). Footer link on every page. |
| Return/refund policy: conditions, windows, how to ask, contact; footer link on every page | Fixed 12 Dec: 90-day first-bottle guarantee + 30-day returns on unopened bottles (free return label) + damaged items + "How to ask for a refund" (email/phone, order number, refund timing). |
| Shipping policy: cost, handling and transit times, where it ships | OK: free US shipping, ships in 2–5 business days, arrives 2–4 days later, US only. Same in feeds and product structured data. |
| Terms of service | OK (/policies/terms). |
| Subscription terms shown before sign-up, opt-in checkbox, easy cancellation, linked from the return policy | OK: required checkbox in the cart, renewal text on Stripe Checkout, cancel in My Account; now also a Subscriptions section in Delivery & Returns. |
| Secure checkout, products buyable, no store gate, no "coming soon" on shopping pages | OK: Stripe Checkout; ORDERS_OPEN; kit teasers hidden until kits are on sale; hidden products redirect to /shop. |
| **No country blocking or bot checkpoint in front of the site** (13 Dec: the real cause of both suspensions: a Vercel firewall rule allowing only US/UK/CA traffic returned 403 to Microsoft's and Google's reviewers abroad; also Vercel's automatic checkpoint). Keep: no geo rules, Bot Protection off, System Bypass 0.0.0.0/0 + ::/0 for noovit.com and www. Checks from a US server can't see geo blocks: ask a reviewer/support agent abroad. | Fixed 13 Dec (geo rule removed by owner). |
| No broken links or error pages | OK: full crawl 12 Dec, 0 errors. |
| No intrusive pop-ups on landing pages | OK: newsletter pop-up off on product pages. |

## Prices, feed and structured data
| Requirement | Status |
|---|---|
| Feed price = page HTML price = schema.org Offer price | OK (checked live; creatine now $34 everywhere). |
| Only in-stock, buyable items in feeds | OK (15 items; kits and hidden products excluded). |
| Titles: no promotional text, no all caps | OK. |
| Descriptions: facts only | OK (since 29 Nov). |
| Identifiers: no made-up GTIN; brand + MPN or identifier_exists=no | OK; product structured data MPN now matches the feed (NV-… SKU). |
| Main image: product only, no added text/badges/watermarks | OK (studio bottle photo; label text is part of the product). |
| Extra images: no added marketing text | Fixed 12 Dec: "In every serving" and dose-comparison graphics removed from all feeds (they stay on the site). |
| Return policy in structured data matches the site | 18 Dec: `returnMethod` ReturnByMail + FreeReturn + FullRefund (Search Console asked for returnMethod; unopened bottles go back by mail with a free label). |
| Subscriptions in Google feed need subscription_cost and weekly/monthly/yearly billing | Not used: feeds list one-time prices only. Don't add subscription prices to feeds. |

## Health claims (all platforms)
| Requirement | Status |
|---|---|
| No treat/cure/prevent or disease claims; no "as effective as prescription" | OK on product pages and feeds. Fixed 12 Dec: product-page research blurbs for Magnesium, Turmeric, Ashwagandha, Lion's Mane no longer mention blood pressure, osteoarthritis pain, liver injury, cortisol or mood (same fix as CoQ10 on 7 Dec). Guides keep the full evidence. |
| No heart wording on CoQ10 | Fixed 11–12 Dec (label "Cellular · Energy", heart images removed). |
| FDA disclaimer, shellfish warning (Turmeric), 18+ (creatine) on landing pages | OK. |
| No banned ingredients (Google, Microsoft, Meta unsafe-supplement lists) | OK: none of ours are listed. |
| No unsold products or unavailable kits in imagery | Fixed 12 Dec (hero, women's and men's photos). |

## Rules for running ads (owner)
- Target **18+** on every supplement ad, on every platform (Meta, Microsoft, Pinterest require it; TikTok for muscle claims).
- No questions or copy that imply the viewer has a condition ("Can't sleep?", "Do you have anxiety?", "Struggling with joint pain?"). Write "Magnesium glycinate for evening routines", not "Fix your insomnia".
- No before/after images, no body shaming, no "#1" or "best" without a named, dated study, no guaranteed results.
- Creatine: never imply muscle without training ("with resistance training").
- Meta: catalog for ads only, no Shop. Meta may restrict events for health sites (check Events Manager → Settings → Data restrictions).
- TikTok: ads only (TikTok Shop needs invite + documents; see chat 12 Dec). "Mental wellness" supplements are banned in TikTok Shop: avoid stress/focus framing for Ashwagandha and Lion's Mane on TikTok.
- Pinterest: submit the catalog and watch for "healthcare products" rejections.

## Owner actions
- Google Merchant Center: Business information → add the phone number; Shipping and returns → return policy = 90-day first-bottle guarantee + 30 days unopened, free returns, link https://noovit.com/policies/delivery-returns.
- Microsoft Merchant Center: appeal the store disapproval (privacy policy fixed); re-upload products.xml after price changes.
- Microsoft: business details page → phone and address to match the site.
