# Security gates audit — Dec 19, 2026

Scope: auth, investor, Turnstile, webhook, approvals, bots, rate limits, headers.
Three parallel read-only lanes, then fixes implemented, tested, deployed live
(Atlas 630,860 B sha256 bc41ba2d…, site, Supreme 25,899 B), live-verified.

## Verdicts after fixes
- Turnstile: PASS fail-closed register/intake; now action+hostname bound;
  login bot-check engages after 3 failures/hr (site sends token).
- Auth/session/CSRF/CORS/admin: PASS. Login dummy-hash (enumeration),
  input bounds, foreign-Origin login/register 403, WS ?token= refused.
- TOTP: pending-secret model (setup no longer disables live 2FA), enable
  records counter (no replay), other sessions revoked, login counter atomic.
- OAuth (503 unconfigured live): state bound to browser cookie, Google PKCE,
  Apple/Google nonce, pre-hijack link into password accounts refused,
  TOTP-enabled accounts refused OAuth session. Do not configure provider
  secrets until email verification exists.
- Investor room: PASS passkey-only, no ROI leak. Revocation by email on
  deny/pending/legacy decide; one-active-passkey-per-email unique index;
  existing-key response indistinguishable from pending.
  HIGH remains: auto-issuance proves no email ownership — Cory decision
  email-confirmation vs human review; no mail sender exists yet.
- Webhook: HMAC/300s/livemode PASS; non-numeric t, missing id/type, >1MB
  refused; INSERT OR IGNORE idempotency; creator effects + account.updated
  Connect-source only; subscribe pending+amount only; last_event_created
  out-of-order guard on payments/sessions/subscriptions.
- Approvals: single-use/expiry/scope PASS; consume now requires
  action='agent.chat'.
- Outcome gate: verifier identity authenticated (non-admin verifier_id must
  equal own actor, distinct from initiator/authority); atomic status update.
- Bots: dual-signature spawn + CPC + read-only PASS. mesh.dual/graph.<id>
  documented as fleet grants; direct run per-bot grant. Catalog/assistant
  wording corrected to match enforcement.
- Supreme verdict binding: origin/credit/debt/solvency/integer issued_at;
  unsigned reject no longer honored.
- Gateway: HMAC/replay/allowlist PASS in code, 503 unconfigured live;
  secret-shape regex widened (ghp_/github_pat_/xai-/Bearer/JWT);
  reconciliation_value labeled unverified.
- Rate limits: OPTIONS exempt, webhook 1200/min (Stripe egress, HMAC gate),
  eviction never deletes current window. Still isolate-local — durable
  Cloudflare rate-limit rules/DO remain the structural fix; edge config
  UNKNOWN (not in code).
- Headers: CORP/COOP/nosniff on Atlas+Supreme; site withSecHeaders wrapper
  on every response incl. /go/* /r/* redirects (live-verified HSTS/CSP/XFO/
  nosniff/CORP/COOP); SWR/SIE 86400→3600; processed cache excludes
  /investors/room + /social; PAGE CSP img/media/font 'self' data:.
  Residual: style-src 'unsafe-inline' (style attributes throughout),
  /social img-src https: (user avatars), landing connect-src LLM hosts (BYOK).

## Tests
Atlas 40/40 suites (new test-security-gates 12/12), site 16/16+28/28,
Supreme 14/14+7/7. Test shims fixed to return D1 meta.changes.

## Exact blockers
1. Investor email-ownership: Cory decision + mail sender secret.
2. Connect/gateway secrets masked entry: STRIPE_SECRET_KEY,
   STRIPE_CONNECT_WEBHOOK_SECRET, GATEWAY_HMAC_SECRET, STRIPE_ACCOUNT_ID pin.
3. OAuth provider secrets: hold until email verification.
4. Durable rate limiting: Cloudflare edge rules (dashboard/API) or DO.
5. UNKNOWN env: INVESTOR_ACCESS_KEY_HASHES populated?, ADMIN_TOKEN != API_TOKEN
   (presence only, no values read).
6. No password reset/change, TOTP secret plaintext at rest, session 30d —
   need mail sender / encryption secret decisions.
