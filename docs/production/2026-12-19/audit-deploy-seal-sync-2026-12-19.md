# Audit fixes deploy + provenance seal sync — Dec 19, 2026

Authorized by Cory Dec 19, 2026 07:40 EST ("Deploy audit fixes + seal sync").

## Prior timeout outcome (checked first, not blindly repeated)
KV check: chunk `qp-atlas-deploy-4d6dc8e3f9449631-0` present (60,000 chars),
chunks 1–3 absent, worker PUT never ran; live served prior version
(attestation seal e178b0fd…, 43 public systems / 286 files). Stale chunk 0
deleted after successful redeploy.

## Seal sync + re-anchor
- Registry: 51 systems / 318 files, seal
  `cf17d29e369a3babeab794031c001c901f321747436e54d401f074a6f64c7b74`
  (as_of 2026-12-19). Public worker view: 48 systems (3 custody redacted).
- Rekor re-anchor: VERIFIED, logIndex 4487766510, uuid
  3f28651b144fe93ce361400b460171f505c9218ddacb7001b9679e4ed6175a4e227475bac5931170,
  attestation digest 01d7b51afb665a062237c35530707713ac4a859e22c5929b60b792758db25b85,
  inclusion proof present (fetched live, digest in entry body).
- OpenTimestamps: 4/4 calendars PENDING_BITCOIN.
- Anchor files: your_files/evidence-anchor-2026-12-19.json/.ots,
  evidence-attestation-dsse-2026-12-19.json. Script:
  evidence-anchor-2026-12-13/anchor_registry_2026_12_19.py.

## Code changes in this deploy
- Audit fixes (worker sha256 pre-seal 4d6dc8e3…): webhook replay-safe creator
  effects + 500 retry, outcome semantics, approval race guard, WebSocket DM
  safeguards, investor proof_url domain binding + denial auditing, SSRF
  hardening, countRows UNKNOWN.
- Seal sync: INFRASTRUCTURE_PROVENANCE + EVIDENCE_ANCHOR updated to Dec 19
  registry/anchor; public x402 label renamed to metered-rail wording.
- Test fixes: test.mjs mock returns D1 meta.changes for approval consume
  (audit race guard had made suite 74/75); provenance test 43→48 systems.
- Final worker: 571,581 bytes, sha256
  a08b1d706b4aa37898feeededb9fb2152e849cf77a2587d11c98f3d664a4afe1.
  Backup: production/backups/audit-deploy-2026-12-19/.

## Tests
Atlas 34/34 suites green (test.mjs 75/75, provenance 19/19, attestation
10/10, investor-gate 44/44, vetting 18/18, outcome-evidence 59/59, …).

## Deploy + live verification
Chunked transport: kv-put-0..3 success, worker-put success (bytes/sha256
verified in-sandbox, cron schedules true), final args deleted, KV chunks
deleted after PUT.
Live: /health 200; /api/infrastructure-provenance 200 as_of 2026-12-19,
seal cf17d29e…, 318 files, counts 48/318, no custody in public;
 /api/attestation 200 VERIFIED, DSSE subject = cf17d29e…, systems_public 48,
files_hashed 318, anchor Rekor VERIFIED 4487766510, OTS 4× PENDING_BITCOIN;
 /api/stack/status 200; site / 200, /nope 404; investor access no-passkey
403; unsigned Stripe webhook 400 invalid signature.

## Boundaries
No money moved; zero sales stands; first checkout remains live proof.
Investor email-ownership HIGH finding unchanged (needs Cory decision).
Test-file edits post-date the anchored registry hashes; next registry
rebuild re-hashes them. OTS upgrades to Bitcoin attestation in hours.
