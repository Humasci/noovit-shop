# Search Console, 19 Dec 2026: what people search, and how to structure the content hubs

Source: `noovit.com-Performance-on-Search-2026-12-19` (last 3 months, web search; 742 queries, 69 pages).
Owner's brief (19 Dec): hubs by **substance**, **symptoms** and **testing**; categories for **women / men and ages**
(example query: "what blood tests should a woman over 40 get and how can I order them myself"); add **Magnesium for Women**.

## 1. What the data says

| | |
|---|---|
| Impressions / clicks | 2,211 / 4 (CTR 0.2%). Impressions start 25 Nov, when the first Journal posts and guides went public. |
| Average position | About 55 (page 5–6). Mobile ranks better (47) than desktop (58). |
| Where | US 841 (38%), Canada 179, France 141, UK 112, India 120, Germany 89. Fewer than half are US searchers. |
| What ranks | **Journal posts and guides, not shop pages.** Home page: 43 impressions, position 8, 4 clicks. |
| Trend | 40–130 impressions a day, a dip around 8–10 Dec, and average position improved to 25–30 on 16–17 Dec (Google is testing us). |

Honest reading: the site is five weeks old with no backlinks, so almost everything sits on pages 4–7. The long, specific
questions are the ones we can win first. Head terms ("magnesium", "creatine") are not realistic yet.

### Demand by cluster (impressions, 3 months)

| Cluster | Impr. | Best page today | Position | Verdict |
|---|---|---|---|---|
| **Magnesium** (sleep, dose, timing, forms, women) | 532 | `/blog/when-to-take-magnesium-for-sleep` (427) | 61 | **Our biggest topic.** Dose and timing questions alone: about 390 impressions across 168 phrasings. |
| **Ferritin / iron** | 334 | `/blog/low-ferritin-symptoms` (338) | 40 | One post earns 20% of all impressions. Best symptom-hub seed. |
| **Biotin** (guide; product hidden) | 185 | `/guides/biotin` (317 incl. variants) | 62 | Demand with no product. Keep the guide, do not push. |
| **CoQ10** (ubiquinol vs ubiquinone) | 150 | `/blog/ubiquinol-vs-ubiquinone` (176) | 57 | Matches a product we sell. |
| **Nattokinase** (guide; not sold) | 133 | `/guides/nattokinase` (194) | 67 | Not our range. Do not build around it (blood-thinner safety). |
| **At-home tests** | about 140 | `/at-home-tests/amh-test` (49, hidden kit, redirects), cortisol 21, iron 8 | 60–73 | People want AMH and cortisol kits; AMH is a hidden kit. |
| Ashwagandha | 58 | guide / posts | 53 | Small. |
| Creatine | 52 | `/blog/creatine-for-women` (39) | **18** | Closest to page 1. |
| "supplement quiz" | 35 | `/quiz` | 66 | Brand-adjacent. |

### Women, men and age
- **Women-modified queries already rank on page 1:** "magnesium for women" (position 4.5), "magnesium glycinate supplements
  for women" (8.75), "creatine for women most natural" (6.75). People add "for women" and Google already rewards us. That
  is the evidence for the Magnesium for Women product.
- Men's queries are almost absent (8 impressions, mostly "creatine for females"). Women are the early audience.
- **Age and life-stage queries: nothing yet.** "Blood tests for a woman over 40" has zero visibility, because we have no page
  that answers it. That is a content gap, not a ranking problem.
- Testing queries we do get: at-home AMH (about 20 across variants, incl. German "amh testen"), at-home cortisol (8),
  "magnesium test" (7+4+3), "perimenopause test kit" (2), "online womens health test" (2).

## 2. The hub structure (decision)

**Principle: every page belongs to one hub, links up to it and across to its siblings.** Today guides and posts did not link to each
other at all; the home, hubs and footer were the only connections.

| Hub | What it is | Pillar page | Cluster |
|---|---|---|---|
| **Substance** | One ingredient | The evidence guide `/guides/<x>` (already exists, so no new URL) | Journal posts: dose, timing, forms, vs, for women, safety |
| **Symptom** | What someone searches before they know the cause | One Journal article per symptom, listed on `/answers#<symptom>` | Substance posts, test posts |
| **Testing** | What can be measured, how, what a result means | `/at-home-tests` (kits) + `/answers#testing` | Test explainers, "blood tests by life stage" |
| **Audience** | Women, men, life stage | `/womens-health`, `/mens-health` (already exist) | Posts written for that audience |

**Built today (19 Dec):**
- `lib/topics.ts`: the map of which guide and post belongs to which topic. This is the one file to edit when we publish something.
- `/answers`: a crawlable index of every hub (in the footer and sitemap).
- A **"More on <topic>"** block at the bottom of every guide and Journal post (siblings + a link back to its hub).
- Nothing was renamed, so no redirects and no ranking risk.

**Not built on purpose:** one URL per age band (`/womens-health/40s`). Pages with one or two articles are thin and
dilute the site. Add them only once a band has 4+ articles. Until then the age is in the article title and listed under the audience hub.

**Rules for new content**
1. One query, one page. Check `lib/topics.ts` and this file before writing, so two posts do not fight for the same phrase.
2. Title and first heading use the searcher's words ("how much magnesium glycinate for sleep"), the answer comes in the first 2 sentences.
3. Every claim sourced and graded, null results included (`docs/research/GUIDE_RESEARCH_BRIEF.md`). No "you should get these tests": we describe what guidelines and
   doctors commonly check and say it is a question for their clinician.
4. Product and kit links only where one really fits, and never on a page that makes a disease claim (Google's health-claims check).
5. Kit links only while `kitsLive()`; otherwise the page still works without them.

### 2b. Structure agreed 19 Dec (owner + brainstorm; replaces the hub table above where they differ)

**Public name: Answers** (`/answers`). No clinical labels on the site ("concerns", "conditions", "symptom checker").
Three layers, in the reader's order:

1. **What are you noticing?** Topic pages named after the thing itself (Sleep, Tired all the time, Perimenopause, Muscle and strength, Stress ...).
   Each follows one journey: *what it can mean* (several causes, including ones for a doctor) → *what you can check* → *what the
   research says about supplements* → *when to see a doctor*. Product links only on the ingredient step, never next to a symptom claim.
2. **Answers** to the question types people actually use (table below). Short pages (about 500 words), one question each, attached to a topic or an ingredient.
3. **Evidence**: the ingredient guides (exist) plus **marker explainers** (ferritin, TSH, cortisol, ApoB ...), which connect topics, tests and supplements.

**People are a lens, not a silo:** women / men / over 40 / over 50 run through all three layers (an "in your 40s and 50s" section on each topic page).
"Blood tests for a woman over 40" is one curated path page linking the topics and markers.

**Question types** (impressions in our own data, Ahrefs volume where we are invisible):

| Type | Our data | Example | Format |
|---|---|---|---|
| How much | 297 | how much magnesium glycinate for sleep | Dose table, number in the first line |
| When to take | 192 | when to take magnesium glycinate | Timing table by goal |
| X vs Y | 145 (CoQ10) | ubiquinol vs ubiquinone | Side-by-side table |
| Pros and cons | 87 / 86 | nattokinase side effects | Graded list + "who should avoid" |
| Signs of low X | 346 (ferritin) | low ferritin symptoms | Signs, cut-offs, when to see a doctor |
| Test it at home | 157 | at home amh test | What it measures and what it cannot tell you |
| For women / men | 78 / about 0 | magnesium glycinate for women | Same science, written for her or him |
| Over 40 / 50 | about 0 (no pages yet) | creatine for women over 40 | Ahrefs: 1,400/month (KD 12); best supplements for perimenopause 1,600 (KD 15); supplements for women over 40 300 |

**Coverage grid** (✓ exists, partly, – missing; only cells where the question makes sense):

| | How much | When | Vs | Pros/cons | Signs of low | Test | Women | Over 40 |
|---|---|---|---|---|---|---|---|---|
| Magnesium | partly | ✓ | ✓ | guide | – | ✓ | ✓ | – |
| Creatine | partly | – | – | ✓ | n/a | n/a | ✓ | – |
| Ashwagandha | – | partly | ✓ | guide | n/a | – | ✓ | – |
| CoQ10 | – | – | ✓ | – | – | n/a | – | – |
| Iron / ferritin | n/a | n/a | n/a | – | ✓ | – | – | – |

**Rules against thin pages:** write a cell only if it has real demand or a real evidence answer; small questions become FAQ sections on the
main page. Dose and timing use the verified numbers in our guides but are written by hand (no mass-generated pages).

**Research first:** each topic gets one sourced brief (`docs/research/ANSWERS_BRIEF_TEMPLATE.md`) before any answer is written, so pages agree
with each other and with the FDA rules. **Pilots:** Sleep (biggest demand, we sell magnesium and ashwagandha) and Perimenopause
(Ahrefs 1,600/month; program, kit, women's range); "Tired all the time" next (honest "see your doctor and test ferritin" until the Iron & Nutrient kit exists).

## 3. Article queue (highest value first)

"Effort" is mostly research time: every source must be opened and checked.

| # | Article (working title) | Target queries (impr.) | Hub | Effort |
|---|---|---|---|---|
| 1 | **Rework `when-to-take-magnesium-for-sleep`**: add a dose table and a dedicated "how much" answer in the first lines | how much magnesium glycinate for sleep (44), dosage for sleep (27+13), how much magnesium for sleep (17), when to take (35) | Substance + Symptom: sleep | Small |
| 2 | **Blood tests for women over 40: what doctors commonly check and how to order your own** (the owner's example) | the query in the brief; plus perimenopause, thyroid, ferritin, lipids, glucose | Testing × women × 40s | Large (guideline sources: USPSTF, ACOG, ADA) |
| 3 | **How to order your own blood tests in the US** (direct-to-consumer rules by state, who reviews results, what is not allowed in NY, NJ, RI) | "how can i order them myself" family | Testing | Medium |
| 4 | **Expand `low-ferritin-symptoms`**: ferritin in women, "under 50", by age; FAQ block | ferritin under 50 symptoms (5), signs of low ferritin in females (1), low ferritin means (2) | Symptom + Women | Small |
| 5 | **Symptoms of low magnesium, and why a blood test can miss it** | how to test for magnesium deficiency at home (4), magnesium test (7) | Symptom + Testing | Medium |
| 6 | **Magnesium for women over 40 / in perimenopause** (links the new product, the program and the guide) | magnesium for women (position 4.5), benefits for women (4) | Substance + Women | Medium |
| 7 | **Perimenopause blood tests: are FSH and estradiol useful?** | perimenopause test kit (2), online women's health test (2) | Testing + Women | Medium (links the Perimenopause kit and program) |
| 8 | **At-home cortisol test: what it measures, what it cannot tell you** | at home cortisol test kits (8) | Testing + Symptom: stress | Medium (kit: Stress & Cortisol) |
| 9 | **At-home AMH test: how accurate, and what it does not predict** | at home amh test (7+5+3), amh testen (4), ovarian reserve (2) | Testing + Women | Medium (kit hidden; decide below) |
| 10 | **Creatine for women over 40 / after menopause** | creatine for women (blog post at position 18, the query itself at 25) | Substance + Women | Medium |
| 11 | **Ubiquinol vs ubiquinone: add a dose table and an FAQ** | the CoQ10 variants (about 150) | Substance | Small |
| 12 | **Blood tests for men over 40: what to ask for** | (no data yet; mirrors #2) | Testing × men | Large |
| 13 | **Heart markers worth asking about: ApoB, Lp(a), hs-CRP** | (kit: Heart & Metabolic) | Testing | Medium |
| 14 | **Thyroid symptoms in women: when to test** | (kit: Thyroid) | Symptom + Testing | Medium |
| 15 | **Biotin: add a "biotin can skew lab results" box and a dose table** | biotin dosage (11), how much per day (14) | Substance | Small |

Order of work: **1, 4, 11, 15** (small edits that lift pages already ranking), then **2 and 3** (the owner's example; they
anchor the testing hub), then **6, 5, 7, 8**.

**Reviewer:** testing and symptom articles carry more risk than ingredient posts. They should go to the medical reviewer
(`docs/hiring/01`) once hired; launch does not wait, but "Reviewed by" shows only after a real review.

## 4. Magnesium for Women (built, hidden)

- **Product:** `magnesium-for-women`, public address `/products/magnesium-glycinate-for-women`. Same Supliful capsules as
  Magnesium Sleep+ (275 mg elemental as glycinate, 90 caps), own label and copy, $32, and the copy says openly that it is the
  same capsule (same approach as Creatine for Her). Colour periwinkle `#7468B5` (not used by any product; Magnesium is navy, CoQ10 plum, Creatine for Her berry), label category "Sleep · Calm".
- **Claims:** RDA 310 mg (19–30) and 320 mg (31+), upper limit for supplements 350 mg a day, 44% of US women below the requirement. All from
  the existing Journal post (NIH ODS, NHANES). No PMS or menstrual claim: the research is small and mixed.
- **Wired in:** catalog seed, feed title and gender, labels (category, dose lines, gallery), quiz (women see this instead of the
  regular one once it is active), pairings, Women's Health hub and homepage (these show the regular Magnesium until the women's
  version is active, like the men's versions).
- **Status `hidden`**: nothing is public, in the feed or in the sitemap until the owner steps below are done.

**Owner steps**
1. Supliful: add a new product from the Magnesium Glycinate template named "Magnesium for Women", upload the label (I
   generate the file on request with `npm run labels`), Pro price as for Magnesium, order one sample.
2. After the next deploy: Admin → Products → **Import launch catalog** (adds the new product, hidden).
3. When the sample looks right: set it **Active** in Admin → Products, save, run **Stripe sync**. Then the feed and sitemap pick it up.
4. Google Merchant Center and Microsoft: re-upload/refresh the feed (Microsoft is a manual upload).

## 5. Decisions for the owner
- **AMH kit:** about 20 searches a quarter for an at-home AMH test land on a page that redirects (the kit is hidden for launch).
  Worth showing it again after launch if Choose Health's Egg Reserve kit ($150) stays in the plan.
- **Language:** France, Germany and India are 25% of impressions. English only for now; not worth translating yet.

## 6. How we measure
Export Search Console again on **16 Jan 2027** and compare: impressions on the Magnesium, ferritin and testing clusters; number of
queries at position ≤ 20; clicks. A good result for the first month of hubs is more queries at positions 10–30, not clicks yet.
