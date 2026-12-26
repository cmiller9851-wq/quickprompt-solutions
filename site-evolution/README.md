# Site evolution — conversion/SEO landing pages (PR-gated, no prod deploy)

Owner: Cory Michael Miller, QuickPrompt Solutions™. CRA × SAEL v1.0.1.

## Audit (live, 2026-12-22)
- 200: `/`, `/plans`, `/store`, `/audits`, `/api-pricing`, `/sitemap.xml`
- 404 before patch: `/stripe-webhook-audit`, `/ai-agent-reliability-check`, `/fail-closed-pr-review`
- No JSON-LD schema on audited pages; OG/canonical present via `page()`.
- Stripe links HEAD 200: audit QP-FCGA-999, $25 pack. No billing endpoint, secret, webhook logic, or payout routing touched.

## Patch (`evolution.diff`, apply to `quickprompt-site-worker-v3.js` sha256 dff0333267141376ce2518d0817f8d16d7e02bc36f59483e6e71521a351e8b5c)
- 3 focused pages with buyer-outcome hooks, Service JSON-LD schema, OG/desc via `page()`, internal cross-links, sitemap entries.
- Entry ladder on each: free 3-line check → Creator Pro $19/mo ($190/yr) / Team $79/mo ($790/yr) → QP-FCGA-999 $999/48h checkout.
- Intake fields named: target_type, target_url_or_id, artifact_sha256.

## Checks
- `node --check worker.patched.js` OK
- Local worker fetch: 3 new routes 200 with audit link + schema + ladder; `/audits /plans /store /sitemap.xml` 200
- Secret-pattern scan of diff: 0
- Diff SHA-256: cf4503c84558bb8908adeb9d83efc5b03ecb0ff1cfc695e7026a0b955b96d820

## Deploy (human merge only)
Site worker source is not in this repo; after merge approval, apply diff to the worker, run route/KV harnesses, deploy via KV path, purge, curl-verify new routes 200. No direct prod deploy in this PR.
