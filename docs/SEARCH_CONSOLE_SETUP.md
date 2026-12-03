# Google Search Console setup (21 Nov 2026; updated 3 Dec)

**3 Dec: the whole site is live and indexable.** The sitemap (https://noovit.com/sitemap.xml) now lists 79 pages
(home, shop, products, stacks, at-home tests, guides, goals, blog, policies); all return 200 with a self canonical.
Search Console was added on 21 Nov (step 1 done). Do steps 2, 3 and 5 again now.

## 1. Add and verify the site (10 minutes)
1. Go to https://search.google.com/search-console and sign in with the Google account you'll use for the business.
2. Click **Add property** and choose **Domain**. Type `noovit.com`.
3. Google shows a **TXT record** (it starts with `google-site-verification=`). Copy it.
4. Send me that TXT value (it is not a secret) and I add it to the noovit.com DNS in Vercel, or add it yourself:
   Vercel → Domains → noovit.com → DNS Records → Add → Type TXT, Name `@`, Value = the text Google gave you.
5. Back in Search Console click **Verify**. DNS can take a few minutes; if it fails, wait 10 minutes and try again.

Alternative (if you prefer the URL-prefix property): choose **URL prefix** `https://noovit.com`, pick **HTML tag**,
copy only the code inside `content="…"`, paste it in Admin → Settings → "Google verification code", save, then Verify.

## 2. Submit the sitemap
Search Console → **Sitemaps** → enter `sitemap.xml` → Submit. Press Submit again even though it is already listed: status should read "Success" with **79** URLs discovered.

## 3. Ask Google to crawl the key pages now
Search Console → **URL Inspection** → paste each address → **Request indexing** (Google allows about 10 a day; the
guides were done on 21 Nov, so start with the shop):
- https://noovit.com/
- https://noovit.com/shop
- https://noovit.com/at-home-tests
- https://noovit.com/products/magnesium-glycinate
- https://noovit.com/products/lions-mane-mushroom
- https://noovit.com/stacks
- https://noovit.com/womens-health

The guides (done 21 Nov):
- https://noovit.com/guides
- https://noovit.com/guides/magnesium
- https://noovit.com/guides/magnesium-glycinate
- https://noovit.com/guides/creatine
- https://noovit.com/guides/lions-mane
- https://noovit.com/guides/coq10
- https://noovit.com/guides/ashwagandha
- https://noovit.com/guides/turmeric

## 4. What to expect
- Indexing usually takes days to a couple of weeks for a new domain. Ranking takes longer; links help.
- "Excluded by noindex" reports for other pages are expected until launch. They are not errors.
- Also add the site to **Bing Webmaster Tools** (it can import from Search Console in one click): Bing feeds ChatGPT
  search and Copilot.

## 5. Bing, Copilot and ChatGPT search (3 Dec)
- **Bing Webmaster Tools** (5 minutes): https://www.bing.com/webmasters → sign in → **Import from Google Search
  Console** → pick noovit.com. It verifies the site and imports the sitemap in one step. Then Sitemaps should show 79 URLs.
- **IndexNow** (built 3 Dec): tells Bing the moment a product or Journal post changes. Turn it on: Vercel → Settings →
  Environment Variables → add `INDEX_NOW_KEY` (Production) with any 32 letters/digits (it is public, not a secret;
  e.g. `beb1ff9d139fcdff3923ce5a852e0635`) → Redeploy. Check https://noovit.com/indexnow-key.txt shows it, then
  Admin → Overview → Store status → **Send all pages to Bing** once.
