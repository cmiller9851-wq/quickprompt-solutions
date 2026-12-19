# Secure gateway wired into Atlas — 2026-12-19

Cory: "Build it." Secure gateway built into Atlas production stack,
tested, deployed, live-verified. No card numbers stored or used;
no secret values read, printed, or stored.

## Live endpoints
- `POST https://api.quickprompt.solutions/api/gateway/listen`
- `GET https://api.quickprompt.solutions/api/gateway/status`

## Wiring
- Auth: HMAC-SHA256, header `x-qps-signature: t=<unix>,v1=<hex>` over
  `<t>.<rawBody>`, 300s replay window, timing-safe compare, multiple
  v1 values accepted for rotation.
- Env only: `GATEWAY_HMAC_SECRET` (>=32 chars, Worker secret),
  `STRIPE_SECRET_KEY` (Worker secret), `STRIPE_ACCOUNT_ID` pinned
  plain binding via deploy.py (env override
  `QP_GATEWAY_STRIPE_ACCOUNT_ID`, default Connect platform account;
  identifier only). Caller cannot redirect the key; Stripe response
  account id must match the pin or 502.
- Fail closed: unconfigured 503; bad/stale/missing signature 401;
  Stripe lookup failure/mismatch 502 with nothing committed.
- Secret-shaped fields/values and card-number-shaped material
  (field names + Luhn-valid digit sequences) in payload -> 400
  refused, field path only, never stored or used.
- Storage: D1 `gateway_manifests`, allowlist-redacted manifest
  (protocol, architect, timestamp, reconciliation_value, nodes_total,
  vault_id, nonce) + payload SHA-256 UNIQUE; exact-body replay -> 409.
  Typed field validation; unknown fields dropped.
- Rate limit 30/min bucket `gateway`; body cap 64KB; CSRF-exempt
  (HMAC-authenticated, not ambient cookie auth); CORS allows
  `X-QPS-Signature`.
- Health exposes `gateway_configured` boolean; `/api/integrations`
  lists `secure_gateway` truthfully; architecture registry lists both
  endpoints. Audit entry per committed/held manifest (hash prefix
  only, no amounts/vault).
- Client: `secure-gateway-2026-12-19/client_sign.py` (Pythonista,
  HMAC secret from local keychain, sends no Stripe key/card data).

## Tests
- New `atlas-worker/test-gateway.mjs`: 21/21 (unconfigured 503,
  status/health truth, valid commit + redacted storage, pinned Stripe
  lookup, replay 409, bad/stale/missing/tampered signature 401,
  secret-in-payload 400, card-shaped 400 never stored, typed
  validation, Stripe failure/mismatch 502 no commit, hold HELD,
  integrations).
- Full Atlas suite: 36/36 suites green (test-connect contract updated:
  6 payment platforms + secure gateway; fee rule scoped to payment
  platforms).
- Standalone gateway core tests still pass.

## Deploy + live verification (2026-12-19 ~13:0x EST)
- Worker 585,934 B, sha256 `3a5a579e…2cc1`, KV-chunked deploy,
  cron true, final secret-bearing args deleted.
- `GET /health` 200 ok, `gateway_configured:false` (truthful).
- `GET /api/gateway/status` 200 configured:false.
- `POST /api/gateway/listen` 503 NOT_CONFIGURED (fail-closed).
- Stripe webhook bogus signature -> 400 invalid signature (main
  reporting secret intact, not 503).
- Integrations: secure_gateway configured-pending-secret.
- Site 200, API /nope 404.
- This deploy also carried the previously approval-timed-out
  provenance seal sync live: registry 344 files, seal `540dc77c…`,
  attestation VERIFIED.

## Remaining gate
Masked secure entry of `GATEWAY_HMAC_SECRET` (shared with Cory's
Pythonista keychain) + Atlas `STRIPE_SECRET_KEY`. Until then the
gateway is live-wired and fail-closed; no manifest can commit.
First signed manifest = live proof.
