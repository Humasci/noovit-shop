# Factcore on Noovit: how to plug it in (3 Dec 2026)

Factcore (`Humasci/factcore`, the facts system shared by the SIX3 sites) checks every number a page states against a
verbatim quote on a saved copy of an official page, and blocks or flags pages whose numbers it can't back. Noovit's
guides are a good fit: 13 guides, every claim already carries a `[n]` citation, and the sources are mostly official or
peer-reviewed (102 PubMed, 81 PMC, NIH ODS, NCCIH, FDA links).

## Recommendation
Plug it in **report-only first, on the guides only, in session mode** (no API spend). Don't let it block deploys
until the first report is clean. Products and kit pages come later: their numbers are our own label facts, not
quotes from an official page.

## What factcore needs from us (and what's missing)
| Piece | State | What to do |
|---|---|---|
| Package | v0.1.0, **not published yet** (no release tag) | Tag `v0.1.0` in factcore (its Publish workflow builds it), then a read-only `NPM_TOKEN` in Noovit's Vercel + `.npmrc`. Until then, run it from a checkout of factcore. |
| Shared store | `fc_*` tables live in the **dui.guide** Supabase project, one store for every site | Rows carry `project: "noovit"`. Noovit needs the dui.guide URL + keys as `FACTS_SUPABASE_*` env vars (separate from Noovit's own Supabase). |
| Config | — | `factcore.config.ts` at the repo root: `project: "noovit"`, `site: "noovit.com"`, `domain: "medical"` (so corrections are only **proposed**, never applied), `models: { mode: "session" }`. |
| Content adapter | — | Reads `GUIDES` (`lib/guides.ts`): one page per guide (`/guides/<slug>`), sentences from summary, quick facts, benefits, dosage, side effects, interactions, avoid-if, FAQs and answer blocks; `sources` = the guide's sources; `jurisdiction: null` (nationwide). `[n]` markers let it tie each sentence to its cited URL. No `apply()` (medical: propose only). |
| Source allowlist | Medical projects use **only** the allowlist | `ods.od.nih.gov`, `nccih.nih.gov`, `fda.gov`, `accessdata.fda.gov`, `pubmed.ncbi.nlm.nih.gov`, `pmc.ncbi.nlm.nih.gov`, `ncbi.nlm.nih.gov`, `nationalacademies.org`, `efsa.europa.eu`. Leave out news, vendors and MSKCC's herb pages until reviewed. |
| Facts register | — | `facts/us/_state.json` (nationwide): one fact per number a guide states (e.g. "magnesium supplement UL 350 mg", with the verbatim ODS sentence). |

## Two gaps in factcore to fix first (small changes in the factcore repo)
1. **Number finder is tuned for legal pages.** It only picks sentences with a "legal word" next to a number. For
   Noovit pass `extraWords` (mg, mcg, g, IU, %, dose, daily, weeks, participants, trial) or `requireWord: false`;
   today there's no config field for it, so add `check.figureWords` to `ProjectConfig`.
2. **"Official" means an authority speaking for itself.** That rejects study results on PubMed/PMC, which is where most
   of our numbers come from (trial doses, durations, effect sizes). Add a medical rule: a peer-reviewed paper on
   PubMed/PMC is evidence **for what that study found**, never for a general rule (an upper limit or a Daily Value must
   come from ODS/FDA/National Academies).

Also expected: NIH and FDA pages often refuse automated readers. Factcore's last capture step (Gemini URL Context, about
$0.02 a page, $2 a run cap) covers that; the Gemini key we already have works.

## Steps (in order)
1. Factcore: add `check.figureWords` and the medical paper rule, with tests; tag `v0.1.0` (publishes the package).
2. Noovit: `factcore.config.ts` + the guides adapter + allowlist; `facts/us/_state.json` seeded from the guides' own
   sources (factcore `intake` can turn a research batch into facts for review).
3. Run `factcore capture` then `factcore check` and `factcore lint --pages` locally; read the report (how many guide
   numbers have a verified fact behind them).
4. A weekly GitHub Action runs capture + check + verify in session mode; a scheduled Claude Code session answers the
   review queue (`docs/SESSION_MODE.md` in factcore). Flags arrive as proposed fixes, never auto-applied.
5. Only when the report is clean: add `factcore gate --offline` before `next build`, for the guides only.

## Owner decisions needed
- OK to keep Noovit's fact rows in the shared dui.guide store (factcore's design; no customer data goes there).
- OK for me to make the two factcore changes and tag the first release.
