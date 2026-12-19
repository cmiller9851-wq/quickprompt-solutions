# Stripe Connect second webhook secret — Dec 19, 2026

Cory approved the second-secret code change. Implemented, tested, deployed
live, verified. No secret values read, printed, or stored; no money moved;
no Stripe settings changed.

## Problem

One Worker variable served two Stripe accounts: `STRIPE_WEBHOOK_SECRET`
holds the main account's (direct links, suffix OGHh) reporting-webhook
signing secret, while Connect readiness required that same variable.
Adding the Connect platform account's (QuickPrompt Atlas) secret key alone
would have flipped Connect "ready" while its connected-accounts webhooks
failed HMAC against the main secret; overwriting the variable with the
Connect secret would have broken main-account payment reporting.

## Change (`~/workspace/production/atlas-worker/worker.js`)

- New binding name: `STRIPE_CONNECT_WEBHOOK_SECRET` — the Connect platform
  account's connected-accounts webhook signing secret. Set via secure entry
  as a Worker `secret_text` binding, outside `deploy.py`; persists across
  deploys like the other secrets. **Not yet set** — masked entry is the
  remaining step, together with `STRIPE_SECRET_KEY`.
- `stripeConnectReady(env)` now requires `STRIPE_SECRET_KEY &&
  STRIPE_CONNECT_WEBHOOK_SECRET` specifically. The main account's
  `STRIPE_WEBHOOK_SECRET` never satisfies Connect readiness. This gates
  connect onboard/checkout/tip/subscribe sessions and the integrations /
  monetization-catalog / stack status reporting that derives from it.
- Webhook handler (`POST /api/stripe/webhook`, alias `/api/webhooks/stripe`)
  verifies against **both** configured secrets (main first, then connect;
  identical values deduped). Fail closed 503 when neither is configured;
  400 when a signature matches neither. Signature parsing now collects all
  `v1` values (Stripe rotation sends several) instead of keeping only the
  last. 300s replay window and timing-safe comparison unchanged.
- Matched source recorded as a label only (`webhook_source: "main" |
  "connect"`) in the outcome-evidence verification and the
  `webhook.received` audit line. Never the secret.
- Health: `stripe_connect_split_enabled` follows the new readiness rule;
  admin detail adds `stripe_webhook_configured` /
  `stripe_connect_webhook_configured` booleans. Public health shape
  unchanged apart from the corrected split flag.
- `GET /api/connect/status` `configured` now means actually ready
  (secret key + connect webhook secret), not secret key alone.
- `INTEGRATIONS.md` updated with the two-secret model.

## Tests

- `test-connect.mjs` 25/25 (was 18): main-secret-only env keeps onboard 503
  and health split disabled; connect secret enables split; webhook accepted
  signed with connect secret and with main secret; wrong secret 400;
  connect signature rejected 400 when only main secret configured; neither
  configured 503.
- `test-sensitive-data.mjs` mock env updated to the two-secret shape, 41/41.
- Full Atlas suite: **35/35 suites green** before deploy; worker.js sha256
  stable across the run.

## Deploy + live verification (Dec 19, 2026)

- Atlas Worker 575,216 bytes, sha256
  `b20eeca5aa76fb9ecb41fc411a57cc7ab65c61616c0283d30c898f708591393f`,
  KV-chunked deploy, cron true, final secret args deleted.
- `GET /health` 200: `stripe_enabled:false`,
  `stripe_connect_split_enabled:false` (truthful — neither Connect secret
  is set yet).
- Unsigned/bogus-signature webhook probe: **400 invalid signature**, not
  503 — proves the main account's `STRIPE_WEBHOOK_SECRET` is still present
  and main reporting verification is intact after the change. No side
  effects (rejected before parsing).
- `GET /api/integrations`: stripe_connect `configured-pending-secret`.
- `GET /api/monetization/catalog`: connect split not operational,
  fail-closed pending secret and webhook; direct links operational, 31.
- Site 200, API `/nope` 404.

## Remaining gates (unchanged, Cory decisions)

1. Masked secure entry of the Connect platform account's live
   `STRIPE_SECRET_KEY` and its connected-accounts webhook signing secret
   into `STRIPE_CONNECT_WEBHOOK_SECRET` — **never** into
   `STRIPE_WEBHOOK_SECRET`. Do not collect the Atlas whsec into the
   existing name.
2. Confirm canonical Connect webhook URL (Atlas destinations have used
   workers.dev; main uses api.quickprompt.solutions) and that the Atlas
   destination is a connected-accounts endpoint — currently UNKNOWN.
3. Express-vs-recorded-defaults mismatch before first creator onboarding.
4. First real checkout remains the live delivery/persistence proof; zero
   sales stands.
