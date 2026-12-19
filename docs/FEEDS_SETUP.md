# Product feeds outside Google (12 Dec 2026)

All feeds are built live from the catalog on every request (`lib/feeds`), list only what can be bought now (15 items on
12 Dec: 9 products + 6 stacks), and carry facts-only descriptions. Checked 12 Dec: every row has the required fields,
images are PNG ≥ 1000 px, prices "32.00 USD", all "in stock".

| Channel | Feed URL | Where to add it | Notes |
|---|---|---|---|
| Microsoft (Bing Shopping, Copilot) | https://noovit.com/feeds/noovit-catalog.xml | Microsoft Merchant Center → Catalog → Feeds → the US feed → switch the input from manual upload to **scheduled download** from this URL, daily | Was set up 7 Dec with a manual upload; a schedule keeps prices and stock current. |
| Meta (Facebook, Instagram) | https://noovit.com/feeds/meta.csv | Commerce Manager → Catalog → Data sources → Add items → **Data feed → Use a URL**, schedule daily, USD | Catalog for **ads only** (Advantage+ catalog ads to noovit.com). Don't open a Facebook/Instagram Shop: Meta's commerce policy doesn't allow ingestible supplements in Shops. Supplement ads: no weight-loss claims; creatine is 18+. |
| TikTok | https://noovit.com/feeds/tiktok.csv | TikTok Ads Manager → Assets → Catalogs → Create (E-commerce, US, USD) → Add products → **Data feed** → URL, daily | Catalog for ads only, not TikTok Shop. Supplement ads must target 18+. |
| ChatGPT shopping | https://noovit.com/feeds/openai.jsonl | Apply at chatgpt.com/merchants; give this URL once accepted | `is_eligible_checkout: false` (search listings only, checkout stays on noovit.com). |
| Pinterest (optional, free) | https://noovit.com/feeds/noovit-catalog.xml | Pinterest Business → Catalogs → Add data source → URL, daily | Needs the claimed website. Same Google-format feed. |

Never put test kits in Meta or TikTok catalogs (health-data rules); the feeds already leave them out.
Tracking pixels for catalog ads (Meta Pixel ID, TikTok Pixel ID) go in Admin → Settings; health pages never load them.
