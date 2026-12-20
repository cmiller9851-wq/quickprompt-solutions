# QuickPrompt Solutions — Zero-Exposure Secrets, Capability Tokens & Webhook Rotation Runbook

**Policy Owner:** Cory Miller  
**Scope:** `quickprompt-solutions` (Atlas Worker, Standalone Stripe Webhook Worker, Supreme Worker), `settlement-reconciliation-monitor` (SRM FastAPI), `CRAprotocol` (x402 Stripe Webhook Processor), GitHub Actions workflows.  
**Enforcement Standard:** Zero-exposure, vault/OIDC/runtime-binding storage only, per-endpoint HTTPS signature verification with overlap rotation, fail-closed authentication, zero secret logging.

---

## 1. Storage & Zero-Exposure Policy

| Secret Class | Approved Storage | Forbidden Storage |
|---|---|---|
| Cloudflare Worker secrets (`API_TOKEN`, `ADMIN_TOKEN`, `STRIPE_WEBHOOK_SECRET`, `CAP_TOKEN_SECRET`, `PULL_TOKEN_SHA256`, etc.) | Cloudflare Worker encrypted secrets (`wrangler secret put`) sourced from Vault / 1Password | `wrangler.toml`, repo files, `.env`, shell history, console logs, D1/KV plaintext |
| SRM FastAPI runtime secrets | Vault / platform secret manager (Render/VPS encrypted env) injected at process start | Committed `.env`, hardcoded defaults in `config.py`, Docker image layers |
| CI/CD cloud & deploy auth | GitHub Actions OIDC (`permissions: { id-token: write, contents: read }`) + scoped GitHub Environment secrets | Long-lived static PATs, unpinned actions, `echo ${{ secrets.* }}` |
| Pythonista / iOS client pull tokens | iOS Keychain (`keychain.get_password`) | Plaintext `pull_token.txt` on disk |

**Fail-Closed Guarantees (Enforced in Code):**
- Missing or short (`< 32` chars for bearer/cap secrets, `< 16` chars for webhook secrets) primary binding returns **HTTP 503** — never falls back to open auth or dev defaults.
- Non-HTTPS requests (`http://` or `X-Forwarded-Proto: http`) to auth or webhook endpoints in production return **HTTP 403 (`HTTPS_REQUIRED`)**.
- All signature and bearer comparisons run in constant time (`timingSafeEqualBytes` / `hmac.compare_digest`).
- Structured log redaction (`safeLog` / `ZeroExposureLogFilter`) scrubs `Authorization`, `Cookie`, `X-API-Key`, `Stripe-Signature`, `X-Finicity-Signature`, `X-QPS-Signature`, `X-QPS-Cap-Token`, and key patterns (`sk_live_`, `rk_live_`, `whsec_`, `qp_cap_`, `ghp_`, `AKIA`, PEM keys) prior to output.

---

## 2. Zero-Downtime Overlap Rotation Procedures

### 2.1 Stripe Webhook Signing Secrets (`STRIPE_WEBHOOK_SECRET` & `STRIPE_CONNECT_WEBHOOK_SECRET`)

Applies to:
- Atlas Worker (`quickprompt-atlas`): `POST https://api.quickprompt.solutions/api/webhooks/stripe`
- Standalone Receiver (`quickprompt-stripe-webhook`): `POST https://quickprompt-stripe-webhook.swervincurvin.workers.dev/webhook/stripe`
- SRM FastAPI: `POST https://<srm-host>/api/stripe/webhook`
- CRAprotocol x402 processor: `STRIPE_WEBHOOK_SECRET` + `STRIPE_WEBHOOK_SECRET_PREVIOUS`

**Step 1 — Stage current secret into `_PREVIOUS` (Cloudflare Workers):**
```bash
# Read current active signing secret from Vault/1Password (never echo to stdout)
# Atlas Worker:
wrangler secret put STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-atlas
# Standalone Webhook Worker:
wrangler secret put STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-stripe-webhook
# If rotating Connect webhook endpoint:
wrangler secret put STRIPE_CONNECT_WEBHOOK_SECRET_PREVIOUS --name quickprompt-atlas
```

**Step 2 — Roll signing secret in Stripe Dashboard or Stripe CLI (24h overlap window):**
- In Stripe Dashboard → **Developers → Webhooks → Select endpoint → Roll secret** (choose overlap window, e.g., 24 hours), OR create a parallel webhook endpoint targeting the same HTTPS URL.
- Copy the new `whsec_...` value directly into Vault/1Password.

**Step 3 — Promote new secret into `PRIMARY`:**
```bash
wrangler secret put STRIPE_WEBHOOK_SECRET --name quickprompt-atlas
wrangler secret put STRIPE_WEBHOOK_SECRET --name quickprompt-stripe-webhook
# SRM FastAPI (update Vault / deployment environment):
#   STRIPE_WEBHOOK_SECRET_PREVIOUS=<old whsec_...>
#   STRIPE_WEBHOOK_SECRET=<new whsec_...>
```

**Step 4 — Verify overlap window (both new and old signatures accepted, bad signature rejected):**
```bash
# Send Stripe test event via CLI (triggers real Stripe-Signature header over HTTPS):
stripe trigger checkout.session.completed --override-webhook-url https://api.quickprompt.solutions/api/webhooks/stripe

# Verify unsigned/bad signature fails closed with HTTP 401:
curl -sS -o /dev/null -w "%{http_code}\n" -X POST \
  https://api.quickprompt.solutions/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -H "Stripe-Signature: t=$(date +%s),v1=$(printf '0%.0s' {1..64})" \
  -d '{"id":"evt_verify_fail","type":"ping"}'
# Expected: 401
```

**Step 5 — Drain & remove `_PREVIOUS` after Stripe overlap window expires:**
```bash
wrangler secret delete STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-atlas
wrangler secret delete STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-stripe-webhook
# SRM FastAPI: unset STRIPE_WEBHOOK_SECRET_PREVIOUS and restart worker/service.
```

---

### 2.2 Mastercard / Finicity Open Finance Credentials & Webhook Secrets

Applies to `FINICITY_PARTNER_SECRET` and `FINICITY_WEBHOOK_SECRET` (+ `FINICITY_WEBHOOK_SECRET_PREVIOUS`):

1. Stage current `FINICITY_WEBHOOK_SECRET` into `FINICITY_WEBHOOK_SECRET_PREVIOUS` in Cloudflare Worker secrets / Vault.
2. Generate replacement partner/webhook secret in Mastercard Developers / Finicity Portal and store in Vault.
3. Promote new secret into `FINICITY_WEBHOOK_SECRET` (and `FINICITY_PARTNER_SECRET`).
4. Confirm incoming `X-Finicity-Signature` HMAC-SHA256 deliveries return `HTTP 200` with `slot: "primary"` and invalid HMAC returns `HTTP 401`.
5. Delete `FINICITY_WEBHOOK_SECRET_PREVIOUS` once all in-flight callbacks use the new secret:
```bash
wrangler secret delete FINICITY_WEBHOOK_SECRET_PREVIOUS --name quickprompt-atlas
```

---

### 2.3 Capability (Cap) Tokens & Internal Service-to-Service Keys

Applies to:
- Capability token signing: `CAP_TOKEN_SECRET` + `CAP_TOKEN_SECRET_PREVIOUS`, `CAP_TOKEN_REVOKED_IDS`, `CAP_TOKEN_MIN_VERSION`
- Service & Admin Bearer tokens: `API_TOKEN` + `API_TOKEN_PREVIOUS`, `ADMIN_TOKEN` + `ADMIN_TOKEN_PREVIOUS`, `STRIPE_IMPORT_TOKEN` + `STRIPE_IMPORT_TOKEN_PREVIOUS`
- Standalone webhook pull token: `PULL_TOKEN_SHA256` + `PULL_TOKEN_SHA256_PREVIOUS`

**Overlap Rotation Steps:**
1. Generate a new cryptographically random secret (>= 32 bytes / 64 hex chars) inside Vault or via:
   `openssl rand -hex 32` (pipe directly into Vault/secret manager; never commit or log).
2. Move current active secret into `*_PREVIOUS`:
   ```bash
   wrangler secret put CAP_TOKEN_SECRET_PREVIOUS --name quickprompt-atlas
   wrangler secret put API_TOKEN_PREVIOUS --name quickprompt-atlas
   wrangler secret put PULL_TOKEN_SHA256_PREVIOUS --name quickprompt-stripe-webhook
   ```
3. Set new secret as `PRIMARY`:
   ```bash
   wrangler secret put CAP_TOKEN_SECRET --name quickprompt-atlas
   wrangler secret put API_TOKEN --name quickprompt-atlas
   # For PULL_TOKEN_SHA256, store SHA-256 hex digest of the new pull token (never plaintext):
   # printf '%s' "$NEW_PULL_TOKEN" | shasum -a 256 | awk '{print $1}'
   wrangler secret put PULL_TOKEN_SHA256 --name quickprompt-stripe-webhook
   ```
4. Re-issue scoped capability tokens signed by the new `CAP_TOKEN_SECRET` (incrementing `ver` if desired) and roll clients (SRM, Pythonista Keychain, internal jobs).
5. Verify **HTTP 200** on both new and previous tokens during the migration window, then delete `*_PREVIOUS`:
   ```bash
   wrangler secret delete CAP_TOKEN_SECRET_PREVIOUS --name quickprompt-atlas
   wrangler secret delete API_TOKEN_PREVIOUS --name quickprompt-atlas
   wrangler secret delete PULL_TOKEN_SHA256_PREVIOUS --name quickprompt-stripe-webhook
   ```

---

### 2.4 GitHub Actions OIDC & Cloudflare API Tokens

- **GitHub Actions OIDC:** Keep workflow `permissions` minimal (`contents: read`, adding `id-token: write` only on jobs exchanging OIDC JWTs with Vault / cloud providers). Pin every third-party action to a full 40-char commit SHA.
- **Cloudflare API Tokens:**
  1. Create a new least-privilege scoped API token in Cloudflare Dashboard (scoped strictly to the target Account + Workers Scripts Edit for the specific Worker).
  2. Update the GitHub Environment secret (`CLOUDFLARE_API_TOKEN`) and Vault entry.
  3. Run a read-only `wrangler whoami` verification using the new token.
  4. Immediately revoke the old Cloudflare API token in Cloudflare Dashboard → **My Profile → API Tokens**.

---

## 3. Emergency Revocation (Zero-Overlap Immediate Cutoff)

Use immediately upon suspected exposure or compromise. **Do NOT populate `*_PREVIOUS`.**

### 3.1 Immediate Cutoff Commands
```bash
# 1. Delete any overlap-rotation previous secrets immediately
wrangler secret delete STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-atlas
wrangler secret delete STRIPE_WEBHOOK_SECRET_PREVIOUS --name quickprompt-stripe-webhook
wrangler secret delete API_TOKEN_PREVIOUS --name quickprompt-atlas
wrangler secret delete ADMIN_TOKEN_PREVIOUS --name quickprompt-atlas
wrangler secret delete CAP_TOKEN_SECRET_PREVIOUS --name quickprompt-atlas
wrangler secret delete PULL_TOKEN_SHA256_PREVIOUS --name quickprompt-stripe-webhook

# 2. Overwrite PRIMARY secrets with newly generated values from Vault
wrangler secret put API_TOKEN --name quickprompt-atlas
wrangler secret put ADMIN_TOKEN --name quickprompt-atlas
wrangler secret put CAP_TOKEN_SECRET --name quickprompt-atlas
wrangler secret put STRIPE_WEBHOOK_SECRET --name quickprompt-atlas
wrangler secret put STRIPE_WEBHOOK_SECRET --name quickprompt-stripe-webhook
wrangler secret put PULL_TOKEN_SHA256 --name quickprompt-stripe-webhook

# 3. For single-token or epoch capability revocation without rotating all clients:
#    - Single jti revocation: add token jti to CAP_TOKEN_REVOKED_IDS (comma-separated)
#    - Epoch revocation (cuts off all cap tokens below version N): bump CAP_TOKEN_MIN_VERSION
wrangler secret put CAP_TOKEN_REVOKED_IDS --name quickprompt-atlas
wrangler secret put CAP_TOKEN_MIN_VERSION --name quickprompt-atlas
```
- **Stripe:** Immediately roll the webhook secret with **0-hour (immediate) expiration** in Stripe Dashboard, and roll any compromised `sk_live_` / `rk_live_` key.
- **SRM FastAPI:** Clear `API_TOKEN_PREVIOUS`, `STRIPE_WEBHOOK_SECRET_PREVIOUS`, `STRIPE_IMPORT_TOKEN_PREVIOUS`, `CAP_TOKEN_SECRET_PREVIOUS`, replace primaries in Vault/env, bump `CAP_TOKEN_MIN_VERSION`, and restart service immediately.

### 3.2 Post-Revocation Verification (Must Pass Before Closing Incident)
```bash
# 1. Revoked token MUST return HTTP 401
curl -sS -o /dev/null -w "revoked_token_status=%{http_code}\n" \
  -H "Authorization: Bearer ${REVOKED_TOKEN}" \
  https://api.quickprompt.solutions/api/admin/audit/head
# Expected: revoked_token_status=401

# 2. New token MUST return HTTP 200
curl -sS -o /dev/null -w "new_token_status=%{http_code}\n" \
  -H "Authorization: Bearer ${NEW_ADMIN_TOKEN}" \
  https://api.quickprompt.solutions/api/admin/audit/head
# Expected: new_token_status=200

# 3. HTTP (non-HTTPS) MUST fail closed with HTTP 403
curl -sS -o /dev/null -w "http_status=%{http_code}\n" \
  -X POST http://api.quickprompt.solutions/api/webhooks/stripe \
  -d '{}'
# Expected: http_status=403 (or edge HTTPS redirect; Worker rejects plain http)
```

---

## 4. Zero-Exposure Audit & Verification Checklist

Run locally or in CI before every merge/release:

```bash
# 1. Static zero-exposure secret scan across tracked files
git grep -n -I -E '(sk_live_|rk_live_|whsec_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)' -- . ':!.git' ':!tests/' ':!docs/'

# 2. QuickPrompt Solutions security suite + CRA baseline
node --test tests/security.test.mjs
python3 tools/protocol_security_baseline.py

# 3. Settlement Reconciliation Monitor security suite
cd backend && python3 -m unittest tests/test_zero_exposure_security.py -v

# 4. CRAprotocol webhook zero-exposure suite
python3 -m unittest tests/test_stripe_webhook_zero_exposure.py -v
```
