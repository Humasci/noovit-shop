# End-to-end tests

Browser and API tests that run against a **production build** of the store, with a local Postgres (PGlite),
PostgREST in front of it (the Supabase API shape), a fake Stripe server and fake Klaviyo (in cloud sessions run with
`CHROMIUM_PATH=/opt/pw-browsers/chromium`).

**Status (4 Dec 2026): the suites are not carried over.** `phase1`, `phase2`, `aff`, `batch3` and `kits` were written for
the human Noovit catalog (human product slugs, prices, guides, feeds, test kits and the Choose Health API), so they were
deleted from Pawsvit along with their CSV and image fixtures. What stays is the infrastructure: `db-server.mjs`,
`start.sh` / `startdb.sh` / `stop.sh`, `fake-stripe.mjs` (still holds the old fake price ids and line items, rename them when
you write new suites) and `fake-gemini.mjs`. Write new suites against the pet catalog in `data/products.ts` (products are
`hidden` until a supplier is confirmed, so set a status through Admin or SQL first), then list them in a table here.

## One-time setup
1. `cd tests/e2e && npm install`, and point `CHROMIUM_PATH` at a Chromium binary if Playwright can't find one.
2. Put a [PostgREST](https://postgrest.org) binary at `tests/e2e/bin/postgrest`.
3. Copy `postgrest.conf.example` to `postgrest.conf` and set a local `jwt-secret` (32+ characters).
4. Make a service-role key signed with that secret and save it as the first line of `keys.txt`:
   `node -e "console.log(require('jsonwebtoken').sign({ role: 'service_role' }, '<secret>'))" > keys.txt`
5. Copy `test.env.example` to `test.env` and fill it in. Local-only values:
   - `STRIPE_SECRET_KEY=sk_test_123`, `STRIPE_WEBHOOK_SECRET=whsec_test_secret`, `STRIPE_MOCK_PORT=` (fake-stripe's port, see `fake-stripe.mjs`)
   - `SUPABASE_URL=http://127.0.0.1:54321`, `SUPABASE_SERVICE_ROLE_KEY=` (the key from step 4)
   - `ADMIN_PASSWORD=test-admin-pass` (the suites sign in with it), `SITE_LIVE=true`, `ORDERS_OPEN=true`, `NEXT_PUBLIC_SITE_URL=http://localhost:3100`
   - `RATE_LIMIT_OFF=1` (the suites submit many forms from one address; never set it in production)
   - any random strings for `APP_SECRET` and `CRON_SECRET`; `KLAVIYO_PRIVATE_KEY` any value, `KLAVIYO_API_BASE` = the fake server URL.

## AI advisor
The advisor (`/api/advisor`, Gemini) is tested against `fake-gemini.mjs` (fake streaming `streamGenerateContent` on
port 4611, with grounding metadata): add `GEMINI_API_KEY=test-key` and `GEMINI_BASE_URL=http://127.0.0.1:4611` to
`test.env`, start it with `node tests/e2e/fake-gemini.mjs &`, then
`curl -N -X POST localhost:3100/api/advisor -d '{"messages":[{"role":"user","content":"hi"}]}'`. The request it received
is saved next to it as `gemini-last.json` (check the retrieved `<sources>` there).

## Running
Each suite needs a fresh database, so start and stop around every run:
```
bash tests/e2e/startdb.sh                     # database only, for the build
(set -a; . tests/e2e/test.env; set +a; npx next build)
bash tests/e2e/stop.sh
for s in <your suites>; do bash tests/e2e/start.sh; node tests/e2e/$s.mjs; bash tests/e2e/stop.sh; done
```
Clear `.next/cache` before building if prices or catalog data look stale (the catalog is cached between builds).
