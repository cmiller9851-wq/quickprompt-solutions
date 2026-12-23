# Landing Copy Cleanup — 2026-12-22

Branch PR only. No merge, no deploy until Cory approves the PR.

## Problem

Landing pages repeated the same slogans on nearly every page: the shared
footer carried a three-sentence ownership guarantee plus a governance
slogan (44 pages), the money strip repeated it again (8 pages), and a
runtime rewrite chain in the site Worker injected "more governance power,
never a slower platform" into the landing page. Headings were slogans
("Power beyond the data centers. Run by humanity.", "Everything, woven
into one surface.") instead of descriptions.

## Changes (prepared, verified locally, not deployed)

Site Worker (`quickprompt-site-worker-v3.js`, production copy):
- Footer: one factual line + Policies link; stale daily-check line removed.
- Money strip: offers/prices/links unchanged; guarantee paragraph replaced
  with Creator Ownership + Payments policy links.
- Route titles/descriptions rewritten precise (9 landing routes).
- Home hero: "AI governance with creator ownership built in."
- Slogan trims across bodies; policy bodies protected from trimming.
- Payments Policy: explicit "creator share is 90% of direct creator sales"
  (detail moved from footer/landing into Terms/policy, per direction).
- Runtime rewrite output simplified: "Governance controls scale with risk."

Landing page (KV page, reconstructed from live chunks, SHA-verified):
- 40+ heading/lead rewrites: descriptive headings (Prompt Studio, Agent
  Mesh, Your Stack, Pricing, Podcasts, Verification, …).
- Repeated guarantee block (7x) replaced with one factual line + Policies.

## Preservation proof

- Href inventory: worker 526 → 529 (3 policy links added, 0 removed);
  landing 201 → 201 (0 removed).
- Price inventory identical: worker 250, landing 59.
- Tests: test-site-kv-graceful 16/16, test-site-routes-kv 28/28,
  test-blended-platform 52/52 (expectations updated to new copy).
- New landing chunks written to KV and read-back verified
  (qp-page-4e8594ac…-c60000-0..6); live Worker still points at the prior
  chunk set, so production is unchanged until merge + deploy.

## Deploy path after PR approval

1. Merge PR.
2. `build_qp_worker_kv.py --run` with the cleaned landing HTML
   (chunks already in KV; builder re-verifies).
3. Wait 45–60s KV propagation, `deploy_qp_worker.py --run`, purge cache.
4. Curl-verify `/`, `/plans`, `/audits`, `/policies/payments`, `/hub`,
   `/terms`, `/privacy`, `/disclaimer`, `/security`, `/about`.

See `docs/claim-to-code-parity-ledger.md` for claim-by-claim status.

## Legal pages added (2026-12-22, same PR)

- `/privacy` + `/policies/privacy`: supplied Privacy Policy (effective
  December 22, 2026, QuickPrompt Solutions LLC) dropped in verbatim except
  contact: privacy@ swapped for monitored info@quickprompt.solutions, as
  the supplied text's own note directed. All public contact is info@;
  cory@ is personal business, not a published platform contact.
- `/terms`: Terms of Service (accounts, creator ownership, platform IP /
  SAEL v1.0.1, acceptable use, Stripe payments, status honesty, liability,
  Pennsylvania governing law). Was a 301 to platform-use; now direct 200.
  Detailed `/policies/*` pages remain and are linked.
- `/disclaimer`: LIVE / PROTOTYPE / SPEC / NOT ENABLED separation, output
  limits, no legal/financial advice. Was 404 live.
- `/security`: responsible disclosure to info@quickprompt.solutions, rules
  of engagement, PBKDF2/HTTPS/BYOK/Stripe practices. Was 404 live.
- `/about`: crisp entity/founder overview with live links only; replaces
  the KV landing about page.
- Footer: compact legal row (Terms / Privacy / Disclaimer / Security /
  About) on every Worker page; sitemap entries added for the four new
  routes. No payout-routing change (acct_1SWSFl91rcBNOGHh untouched), no
  keys/tokens exposed, no invented metrics.
- Tests: legal-pages harness 49/49 (five routes local 200, supplied-text
  markers, footer row, sitemap, regressions), test-site-routes-kv 28/28,
  test-site-kv-graceful 16/16, node --check clean. Worker SHA-256
  5daaa4cfec686ce9a27319086dfa8971225457c219fcf92b2934517696a48215.
  Not deployed; live /disclaimer and /security remain 404 until merge +
  deploy on Cory's approval.
