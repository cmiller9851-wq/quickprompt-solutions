# No failed code — deploy gate (Dec 19, 2026)

Cory: "Don't allow failed code."

## Found
- Atlas 42/42 suites, 1,054/1,054 checks green.
- Site 16/16 + 28/28, Supreme 14+7+33, chip 9/9, contract 2/2,
  gateway 7/7, settlement 18/18.
- ONE failing suite: test-blended-platform.mjs 49/52 — stale test vs
  current worker (nav Social→Plans, dock labels, SW cache qp-v48).
  Fixed test to current intended surface: 52/52.
- NO deploy script ran any test suite. Only node --check in 3 of 5.
- Legacy truth-prompt-2026-12-13/deploy-atlas-chunked.py deployed on
  import, no keep_bindings, substring success — RETIRED to fail-closed stub.

## Gate built: production/deploy_gate.py
require_green(lane) — atlas (42 suites discovered), site (3), supreme (3),
all (52 incl. chip/contract/gateway/settlement). No skip flag, no env
bypass (QP_GATE_EXTRA_SUITE can only ADD a suite). Missing suite, timeout,
any nonzero exit, or worker source changing mid-run = exit 1, deploy refused.
Settlement discovery fixed to `unittest discover -s tests` (plain discover
ran 0 tests — gate caught it; 0 tests never passes).

## Wired into every deploy path, before secrets/args/mutation
- atlas-worker/deploy.py — gate atlas; unknown flags rejected.
- deploy_qp_worker.py — gate site under flock; unknown flags rejected;
  QP_VERIFY_ROUTES empty now fail-closed (was vacuous pass).
- build_qp_worker_kv.py — flock added; node --check on NEW worker source;
  gate site before dry-exit and before any write/KV mutation.
- supreme-intelligence-worker/deploy.py — gate supreme before secret reads
  (--check-result exempt, non-deploying).
- Legacy deployer retired; executing it exits 1.

## Proof
- Refusal: injected failing suite → gate exit 1, "DEPLOY REFUSED".
- Full: deploy_gate.py all → 52/52 suites green in 20.8s.
- Dry-runs of all four scripts pass through gate (atlas/site/supreme/build).
- Unknown flag --bogus → exit 1.
- Live: api health 200 (signup structured_v2), /, /proof, /marketplace,
  /social 200, /nope 404. Worker hashes unchanged (no worker code changed;
  no redeploy needed): atlas 5d3c78ed…, site 3302dd87…, supreme 6939a7d2….

## Exact remaining blockers (unchanged)
Mail sender, OAuth secrets, Connect/gateway masked secrets, Sepolia Safe.
Supreme external execute: kept args could go stale after code changes —
gate covers args generation; delete args immediately after execute.
