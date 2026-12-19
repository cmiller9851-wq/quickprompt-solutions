# Site performance — quickprompt.solutions (Dec 19, 2026, task #4)

Worker-only change: `quickprompt-site-worker-v3.js` (325,556B at start →
334,055B final incl. #3's content-addressed chunks; sha256
3ac0709854c501b5273630166ce9922d866e502ef47bf9f3aa2a1b9c4b4b1f0a).
No page-blob change, no builder/deploy-transport edit, no Stripe/money path.
Backup: `backups/quickprompt-site-worker-v3.js.bak-2026-12-19-pre-perf`.

## Changes
1. Processed-HTML cache per isolate (`processedCache`, cap 128): body +
   hash-CSP + ETag computed once for deterministic pages, not per request.
   Landing entries keyed to the SHA-256-verified blob (`PAGE_SHA256`, #3);
   a new blob ships with a new Worker/isolate. Dynamic HTML never cached:
   `/u|p|tag|verify/<id>`, checkout callbacks. 404s not cached.
   Served body/status/headers byte-identical; no-store pages keep no-store.
2. Script CSP hashes: deduped by script body, hashed in parallel, ETag
   digest in parallel. `workers.dev` rewrite guarded by `includes`.
3. MP3/cover streamed media: chunks are fixed base64 (MP3 125,000 chars =
   93,750B ×62; cover 25,000 = 18,750B ×5), each independently decodable.
   Range = only overlapping KV chunks (1KB range = 1 get, was 62 + 5.7MB
   decode); HEAD/304/416 = 0 gets; full/large-range GET streams one chunk
   at a time (first chunk preflighted, fail-closed 500 before headers;
   unexpected chunk length = 500/stream error, never wrong bytes).
   Legacy whole-file path kept for cover.png/icons.
4. Faster base64 decode (`b64Bytes` loop vs `Uint8Array.from` callback).
5. Bounded stale fallback + content-addressed chunks landed by #3 in
   parallel (page 15 min, media 1 h) and preserved; my duplicate bound
   was dropped on conflict detection. #3 also added first-chunk preflight
   to the streamed path. File-conflict handling: exact-anchor patch
   failed closed twice on concurrent edits; re-based, diff-verified.

## Local verification (node, mocked KV, old vs new byte/header equality)
30 routes ×2 (cold + cache-hit), HEAD/INM, 14 media cases (full, boundary
range 93700-93800, suffix, last byte, 416, >1MB streamed range, HEAD, 304,
cover/png/icons): ALL EQUAL. MP3/cover exact bytes vs source.
Warm bench (60 req, incl. test-harness body copy):
`/` 2.2-4.4 → 0.55-0.87 ms/req; `/feed` 2.4-4.5 → 0.48-1.70;
`/studio` 194-216 → 12.0-12.6 (~16-18x); `/podcasts` 194-217 → 11.5-12.6.
KV gets: 1KB MP3 range 62→1; MP3 HEAD →0; cached `/studio`+`/` →0.
Regression: `test-site-routes-kv.mjs` 28/28, `test-site-kv-graceful.mjs` 16/16.

## Deploy + live verification
Deployed 2026-12-19T13:51:40Z via #3's KV-chunked transport (manifest
worker_sha256 = file sha256 above, so perf code is in the live version);
cache purged (success) after. Live curl: `/` 200 29,102B ETag
"cd18e49a…" + CSP script hash identical to pre-change baseline;
`/feed /watch /marketplace /groups /pages /events /friends /messenger
/notifications /profile /platform /plans /social /investors/room` 200,
sizes identical to local old-worker output; `/studio` 200 911,243B
title "Prompt Studio — QuickPrompt Solutions"; `/podcasts` 911,207B;
`/governance` 911,549B; `/nope` 404 14,932B. Media: range 206
bytes 93700-93800/5741694, suffix 206/500B, 416 correct, full MP3
5,741,694B audio/mpeg, cover 92,726B image/webp, HEAD content-length
5,741,694, INM 304. Guarantees verbatim on /feed (3 hits); no checkout
links added (only pre-existing "checkout callback" status text).
Live TTFB via this VM's proxy is 0.6-1.0s on every route incl. 404,
before and after — proxy-dominated, not a Worker measure; local bench
above is the before/after.
