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
4. Curl-verify `/`, `/plans`, `/audits`, `/policies/payments`, `/hub`.

See `docs/claim-to-code-parity-ledger.md` for claim-by-claim status.
