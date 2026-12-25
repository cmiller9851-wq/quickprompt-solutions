# Live platform source layout

Synced Dec 13, 2026 from the live Cloudflare Workers source
(`~/workspace/production` + the Dec 13 snapshot export). This repo is
public, so the sync is redacted by design:

- `site/worker.js` — quickprompt.solutions site Worker (public pages,
  policies, investor room shell, PWA manifest/icons, security.txt).
  The landing SPA HTML lives in Cloudflare KV chunks and is not in
  this repo yet; see `docs/SYNC-AUDIT.md`.
- `atlas/worker.js` — Atlas Worker (identity, community, investor
  gate, governance) with the passkey-gated investor presentation and
  Stripe price IDs redacted. The private source serves the deck only
  after passkey verification; nothing gated is published here.
- `atlas/social2.js`, `atlas/schema.sql` — social module + D1 schema.
- `supreme/worker.js`, `supreme/schema.sql`, `supreme/qps.js` — Supreme Intelligence
  Worker (binary-dual second runtime). `POST /qps/priority` returns a
  review-priority score only and does not authorize missions.
- `mobile/` — Capacitor app (bundled `www`, no `server.url`).

Never commit: secrets, keys, tokens, `.env`, deploy args, KV chunk
files, databases, keystores, or signing files. See `.gitignore`.
Deployment remains Cloudflare; merging this repo does not deploy.
