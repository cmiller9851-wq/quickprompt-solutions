# API Endpoints Enumeration — 2026-12-19

Secret **names only**. No secret values, tokens, keys, account IDs, or query strings are reproduced.
Query/fragment/userinfo stripped; ID-like path segments (≥20-char mixed alphanumeric, UUID/hex,
prefixed IDs, Stripe payment-link IDs, long subdomains) replaced with `{id}` / `{payment_link_id}`.
Output audit: 0 matches for `sk_live/sk_test`, `whsec_`, `Bearer <token>`, `acct_…`, `ghp_`, `xox…`,
email addresses, `0x…` addresses, 40+ char alphanumeric tokens, or `?query` in the CSV.

Full classified list: `api-endpoints.csv` (host, path, method, auth_secret_name, purpose, state,
all_states, source_files, source_file_count, evidence_count, dec3_http_code, dec3_verdict).
Reproduce: `python3 extract.py` (writes CSV + `summary.json`).

## Counts (denominators stated)

| Measure | Count |
|---|---|
| Unique host+path endpoints | **901** |
| Unique hosts | **159** |
| Method known (from worker dispatch) | 150 / 901 |
| Method UNKNOWN (inventory/mention only) | 751 / 901 |
| Rows carrying a Dec 3 host-level verdict | 446 / 901, covering 119 hosts |

By state (primary state; a row can also appear in other sources — see `all_states`):

| State | Rows |
|---|---|
| mentioned_in_production_file | 260 |
| inventory_listed | 246 |
| relative_path_in_production_code | 218 |
| implemented_atlas_worker_dispatch | 146 |
| implemented_supreme_worker_dispatch | 10 |
| site_worker_route_table | 9 |
| site_worker_route | 7 |
| site_worker_proxy_or_route | 4 |
| connectivity_checked_dec3 (host-only, no path found) | 1 |

Top hosts: quickprompt.solutions 275, api.quickprompt.solutions 247,
api.github.com 25, quickprompt-atlas.swervincurvin.workers.dev 17 (public Worker hostname),
api.stripe.com 11, api.thegraph.com 11, api.coinbase.com 9, api.covalenthq.com 9,
api.render.com 9, api.dexscreener.com 8, api.baanx.com 7, api.finicity.com 7.
QuickPrompt hosts together = 522 / 901 (58%) — much of this is the same `/api/…` surface seen
three ways: Atlas dispatch (api.quickprompt.solutions), site-worker proxy/client calls
(quickprompt.solutions), and inventory listings. They are kept as separate host+path rows
deliberately; do not read 901 as 901 distinct services.

## Sources scanned (denominators)

- `your_files/api-endpoints-inventory/api-endpoints.csv` — 257 rows read.
- `api-endpoints-all-2026-12-09.csv` (workspace root; identical copy in `user/files/`) — 257 rows read.
  The two inventories largely overlap; merged by host+path.
- `production/api-endpoints-connectivity-2026-12-03.csv` — 122 hosts. Verdicts are **host-level**
  (one probe per host on Dec 3), applied to every path row on that host in the CSV; they are not
  per-path results and are not current. Distribution over the 446 covered rows: dead 241,
  host up/auth-refused 135, live 67, host up/server-error 3.
- `production/atlas-worker/worker.js` — dispatch lines (`req.method === … && path ===/startsWith/match`)
  yielded 180 method+path hits → 146 unique paths, 135 with a known method
  (GET 86, POST 49, GET|POST 11, plus 4 mixed DELETE/PATCH rows across all sources).
  Auth names present in the worker (names only): ADMIN_TOKEN, API_TOKEN, GATEWAY_HMAC_SECRET,
  INVESTOR_ACCESS_KEY_HASHES, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
  STRIPE_CONNECT_WEBHOOK_SECRET, AI_PROVIDER_API_KEY, TURNSTILE_SECRET_KEY,
  ATLAS_SIGNING_PRIVATE_KEY, VAPID_PRIVATE_KEY/PUBLIC_KEY, SUPREME_PUBLIC_KEY.
  Headers seen: Authorization, X-QP-Session, X-Investor-Passkey, X-Approval-Token, Stripe-Signature.
  Per-path auth in the CSV is path-inferred (e.g. `/api/admin/*` → ADMIN_TOKEN), not handler-verified.
- `production/supreme-intelligence-worker/worker.js` — 10 routes under `/supreme`:
  GET `/supreme/`, `/supreme/health`, `/supreme/status`, `/supreme/landscape/status`,
  `/supreme/audit/verify`, `/supreme/export`, `/supreme/missions/{id}`; POST `/supreme/mission`;
  plus `/supreme` and `/supreme/*` prefix handling. Auth name: SUPREME_API_TOKEN
  (SUPREME_SIGNING_PRIVATE_KEY, ATLAS_PUBLIC_KEY also referenced; names only).
- `production/quickprompt-site-worker-v3.js` — proxy prefixes `/api/*`, `/checkout/*`,
  `/investors/room*`, `/media/*`, `/supreme/*`; explicit routes `/checkout/callback(/)`,
  `/checkout/sandbox-callback(/)`, `/icons/icon-192.png`, `/icons/icon-512.png`, `/manifest.json`;
  route-table API entries (discovery/trending/search, schemas, seal, self-check, proof-pack, `/mcp`).
  Only env binding referenced: QP_ASSETS. 21 site-worker-sourced rows total.
- `production/` text scan — 987 files walked after skipping duplicate/secret-bearing dirs
  (see uncovered), 772 scanned (.md/.py/.js/.mjs/.ts/.tsx/.csv/.txt/.html/.yml/.yaml/.sol/.json,
  ≤2 MB). API-like URLs only (api.* hosts, `/api/`/`/v1/`/graphql/webhook/oauth/mcp paths, or known
  provider hosts); plain documentation/repo links (e.g. github.com repo pages) excluded.
  Relative `/api/…` paths extracted from code files only, attributed to quickprompt.solutions
  (site proxy) or api.quickprompt.solutions (atlas files).
- Corpus indexes — `production/corpus-index-2026-12-19` (107,443 entries) and
  `production/pythonista-index-2026-12-19` (7,905 entries) are **filename-only indexes; no file
  contents were read by their builders**, so they contribute denominators, not endpoints.

## Classification notes

- `state=implemented_*_dispatch` means the route exists in the worker source on disk.
  It is **not** a live check; nothing was probed in this enumeration.
- `inventory_listed` / `mentioned_in_production_file` means the endpoint appears in Cory's files;
  it does not establish that the service is his, live, or authorized — the Dec 3 verdict column is
  the only connectivity evidence, and it is host-level and dated.
- `purpose` is inferred from host/path keywords (Stripe, AI providers, OAuth, webhook, admin,
  investor gate, governance/CRA, mesh, seal/attestation, MCP, etc.).
- Local endpoints keep their port (e.g. `127.0.0.1:8000`); external ports are dropped.

## Uncovered set (not scanned, by design or limitation)

- Corpus bodies: the 107,443-entry corpus and 7,905-entry Pythonista listing are filename-only
  here; endpoints inside those file bodies (phone/Pythonista, Drive, GitHub repos not in
  `production/`) are **not** enumerated. The 257-row inventories are the prior extraction from
  that corpus and are included as-is.
- Secret-bearing / deploy-argument files: 42 files skipped by name (`*secret*`, `.secrets*`,
  `deploy_*args.json`, `kv_put*`, `purge_*`, `*args.json`) — these embed worker source/account
  identifiers and were not read.
- Duplicate trees skipped: `production/backups/`, `qp_kv_chunks*/`, `qp_kv_media_png/`,
  `github-snapshot-2026-12-13/`, `.venv/`, `node_modules/`, `__pycache__/`.
- Non-text files in production: 172 (images, PDFs, binaries); 1 file >2 MB skipped.
- Dynamically constructed URLs (string concatenation, env-configured base URLs such as
  AI_PROVIDER_BASE_URL, SUPREME_INTELLIGENCE_URL, KEV_FEED_URL) cannot be resolved statically;
  only their literal fragments appear.
- Placeholder/example hosts: 24 URL hits skipped.
- No live probing was performed; current reachability/auth state is UNKNOWN for every row
  except as recorded Dec 3 (host-level).
