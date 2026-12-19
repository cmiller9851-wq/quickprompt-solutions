# KV-chunked deploy transport — Dec 19, 2026

Task #3. Live infrastructure, fail closed. No Stripe/money-path change, no
secrets printed or stored, page/media content unchanged (byte-identical
live sizes before/after).

## What changed
- `deploy_qp_worker.py` rewritten to KV-chunked transport (mirrors Atlas):
  Worker source gzip+base64, local round-trip SHA-256 proof, staged in KV
  under content-addressed keys `qp-site-deploy-<sha256[:32]>-<i>`
  (60,000-char chunks, sequential executes, per-payload argv-budget assert
  <120,000), final small execute reads chunks back, fail-closes on
  missing/short chunk, verifies SHA-256 + byte length in sandbox, then
  PUTs Worker (pinned compatibility_date 2026-12-01, QP_ASSETS binding).
  Staging chunks deleted only after successful PUT (kept for retry on
  failure). Strict success parse (JSON `success === true`). Atomic 0600
  args + `deploy_qp_manifest.json`. Max args payload: 60,388 bytes
  (was 119,102 single-argv; headroom vs 131,072 limit: 70,684).
- Page chunks content-addressed: keys `qp-page-<html_sha256[:32]>-<i>`
  (html 905,908 bytes, sha256
  019448ba81d16df0fd845c4e628fa6dc0eca4b457749ffe2f5b8f03830fc7f83),
  same chunk bytes as the old `qp-page-0..17` set (left in KV as rollback).
  Worker `landingHtml` verifies `PAGE_SHA256` + `PAGE_BYTES` before
  serving; mismatch/missing/mixed set fails closed. Bounded stale
  fallback: page 15 min, media 1 h past last verified load (was unbounded).
- `build_qp_worker_kv.py`: content-addressed keys, manifest with
  html/chunk SHA-256 + lengths, atomic writes, export validation,
  `--run` writes KV sequentially + per-chunk read-back SHA verification.
  Safe order: re-export artifact → build → `--run` → wait 45–60s →
  `deploy_qp_worker.py --run` → purge → curl-verify.
- `regen_kv_args.py`: dynamic paths, manifest hash verification, atomic
  0600 args.
- Bug found+fixed (pre-existing): synchronous throw (missing KV binding)
  left a resolved inflight promise cached forever → landing/media 500 for
  the isolate's life. Inflight assignment/clearing fixed in both paths.
- Streamed-media preflight (concurrent perf work landed in same Worker
  during this task): first chunk fetched before headers so a KV outage
  returns 500, not a 200 stream error.
- Tests: `test-site-kv-graceful.mjs` repaired (landing route is
  `/podcasts`, not `/`; manifest keys; tampered-chunk hash test) 16/16.
  New `test-site-routes-kv.mjs` route/CSP/media-range harness 28/28.

## Exact commands
- `cd ~/workspace/production && node --check quickprompt-site-worker-v3.js`
- `node test-site-kv-graceful.mjs && node test-site-routes-kv.mjs`
- `python3 regen_kv_args.py` then sequential cloudflare execute of
  `kv_put_page_0..17.json`, then per-key GET read-back SHA-256 verify
  (18/18 success) — page content not rebuilt from artifact export
  (export on disk differs from live blob; content preserved exactly).
- `sleep 60` (KV propagation) → `python3 deploy_qp_worker.py --run`
  → SITE DEPLOY OK: worker 334,055 bytes, sha256
  3ac0709854c501b5273630166ce9922d866e502ef47bf9f3aa2a1b9c4b4b1f0a,
  3 staging chunks, cleaned 3/3.
- Purge via `purge_qp_args.json` execute (true), `sleep 45`, curl-verify.

## Live verification (identical to pre-deploy baseline)
- `/` 200 29102 · `/feed` 200 29879 · `/plans` 200 22830 ·
  `/proof` 200 21791 · `/podcasts` 200 911207 · `/governance` 200 911549 ·
  `/nope` 404 14932 · http→https 301.
- MP3 HEAD: audio/mpeg, content-length 5741694, accept-ranges bytes;
  range bytes=0-1023 → 206, 1024 bytes, content-range 0-1023/5741694.
- Cover WebP HEAD: image/webp, content-length 92726.
- `/podcasts` title + CSP header present.

## Remaining gates
- Media chunks (MP3/cover/icons) still non-content-addressed keys;
  streamed path validates exact chunk geometry, legacy path bounded
  stale. Content-addressing media needs source bytes / KV copy pass.
- Old `qp-page-0..17` keys retained as rollback; delete only after the
  content-addressed set has soaked.
- `/governance` stale copy still lives in the page blob; fix via artifact
  edit + re-export + builder `--run` (now content-addressed), never
  hand-edit the blob.
- Concurrent agents edit the same Worker file: re-check sha256 stability
  + rerun both harnesses immediately before any deploy.
- Backups: `backups/kv-chunked-transport-2026-12-19/`.
