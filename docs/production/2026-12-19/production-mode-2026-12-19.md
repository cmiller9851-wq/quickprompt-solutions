# Production mode pass — Dec 19, 2026

Live GitHub/Stripe infrastructure. No sandbox/rebuild, no money moved,
no Stripe price/link changes, no secrets printed or stored.

## Fixed + deployed live
- Atlas Turnstile fail-closed in production: missing secret + APP_ENV=production
  (or unset) now refuses register/intake 403; only explicit non-production
  test/dev skips. Regression test added (security-mediums 17/17).
- All 35 Atlas test suites green; test envs now declare APP_ENV=test explicitly
  (27 files) instead of relying on fail-open defaults.
- Atlas deploy.py: dynamic env/path discovery (QP_CF_ACCOUNT_ID,
  QP_CF_KV_NAMESPACE_ID, QP_ATLAS_D1_ID, QP_ATLAS_WORKER_NAME,
  QP_CLOUDFLARE_BIN; live defaults), fail-closed on missing worker/CLI/IDs,
  missing VAPID or mesh/Supreme bindings abort instead of silently dropping
  Web Push / dual-signature wiring, cron-schedule failure fails the deploy.
  Deployed: worker 572,410 bytes sha256 cc11fe27…49a8, cron true,
  health/stack/site 200, /nope 404.
- Site deploy_qp_worker.py rewritten: paths relative to script (env overrides),
  SHA-256 + byte-length verified in sandbox before PUT, argv-budget assert
  (args 119,062 / 120,000 — headroom thin; chunk transport is next step),
  atomic 0600 args write, --run with success verification.
  Deployed: 325,556 bytes sha256 5e2ef763…027a; /, /feed, /plans, /proof 200.
- build_qp_worker_kv.py: dynamic paths (QP_ARTIFACT_HTML/QP_KV_CHUNK_DIR/
  QP_SITE_WORKER), fail-closed missing export/worker, manifest now carries
  html_sha256.
- Stale unused atlas-worker/stripe-prices.json (Dec 12, 13 entries, no checkout
  URLs, referenced by no code) archived to backups/production-mode-2026-12-19/.
  Checkout source of truth remains the 31 live links in the catalog.

## Exact commands
- Tests: `cd ~/workspace/production/atlas-worker && for t in test*.mjs; do node "$t" || exit 1; done`
- Atlas deploy: `cd ~/workspace/production/atlas-worker && python3 deploy.py --run`
- Site deploy: `cd ~/workspace/production && python3 deploy_qp_worker.py --run`
- Verify: `curl -s https://api.quickprompt.solutions/health`
  `curl -s -o /dev/null -w '%{http_code}\n' https://quickprompt.solutions/ https://api.quickprompt.solutions/api/stack/status`

## Remaining gates (not stubs to invent around)
- stripe_enabled:false — STRIPE_SECRET_KEY / webhook secret not in Worker env;
  direct buy.stripe.com links live (31). Connect 90/10 split stays fail-closed
  until rotated secret + webhook signing secret are in Worker secrets via
  secure entry. First checkout remains live proof; zero sales stands.
- x402 gated off per Cory's seven activation requirements.
- /governance stale copy (eleven links/nine routes) lives in the KV page blob;
  fix via artifact edit + re-export + KV chunk rebuild, never hand-edit blob.
- Site deploy args headroom ~938 bytes: move site transport to KV-chunked
  like Atlas before next page growth.
- Investor email-ownership HIGH finding still needs Cory's decision.
- Backups: production/backups/production-mode-2026-12-19/

## P0 audit fixes (second deploy, same day)
- Assistant model lane BYOK-only: service provider key fallback removed;
  no unmetered inference on Cory's key. Model default = provider model_hint.
- Investor intake: unauthenticated intake never revokes/reissues over an
  existing active passkey — goes to human review, existing key unchanged.
  (Email-ownership proof for first issuance still Cory's decision.)
- Outcome gate: verification.verifier_id required and must differ from
  initiator/authority; internal verifiers named (stripe-hmac-ledger,
  supreme-dual-signature, graph-postconditions); recordOutcome default
  mode unknown, internal real operations declare production explicitly.
- Stripe Connect: sessions/tips/subscriptions/status require BOTH
  STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET (stripeConnectReady).
- Atlas deploy success check strict: parsed success:true required per step.
- Site deploy pins compatibility_date 2026-12-01 (env override).
- Redeployed: Atlas 573,735 B sha256 3db7b0cd…ef4, 35/35 suites, cron true;
  site sha256 5e2ef763…027a. Live health/stack/site verified.

## Audit remainder (ranked, not yet fixed)
Site: per-request HTML reprocessing/CSP-hash/ETag (precompute), 906KB landing
injectMeta per request, cold KV assembly + 62-get MP3 in memory (R2/Cache API),
non-content-addressed page/media chunks + unbounded stale fallback, media ETag
type+length, checkout callback trusts ?status=paid title, CSP string-exact
rewrite + style unsafe-inline + img-src https:, unescaped innerHTML fields,
malformed Atlas 200 -> 500, WebFinger reflect, hardcoded origins/links/counts,
dead routes, actor inbox 404, MONETIZE_STYLE empty.
Builder: manual KV writes (add --run content-addressed), input validation,
atomic writes. Site deploy argv ~1.4KB headroom -> KV-chunked transport.
Atlas: OAuth email-link/Apple JWT before enabling, audit-chain race + silent
catch{}, isolate-local rate limits, creatorControl fail-open on DB error,
media hash/MIME, push SSRF shape, WS token in query, TOTP step-up, webhook
raw payload retention + v1 rotation, Supreme reject signature + timeout,
hardcoded sales/counts/catalog, binding manifest, schema drift, social2.js.
