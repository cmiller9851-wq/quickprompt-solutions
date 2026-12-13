# Sync audit — public repo vs live quickprompt.solutions (Dec 13, 2026)

Audit only. No GitHub writes, no deploy, no code edits. Live routes fetched
2026-12-13 ~20:54 UTC via browser.open (text/status; headers not exposed by
that tool, so header claims below come from Worker source + Dec 13 records).
No secret values, account IDs, or deck content in this file.

## Verdict

- Public repo `cmiller9851-wq/quickprompt-solutions` (local clone main
  `32df9de`) contains **none** of the live platform. It is an older
  Python/manifest corpus (~85 tracked files: `*.json` manifests, `ops/`,
  `scripts/`, `src/`, a 7,042-byte `index.html`, 8 workflows). Zero overlap
  with live Workers, KV landing, Atlas, Supreme, or Capacitor source.
- Live source is entirely under `~/workspace/production/` (inventory below).
- The staged `github-snapshot-2026-12-13/` (206 files) is byte-identical to
  live for site/Atlas/Supreme workers — therefore it is a **private-repo**
  snapshot, never a public one (deck + deploy scripts with account IDs).
- Dec 13 security state confirmed in source and live: Atlas on
  `api.quickprompt.solutions`, HttpOnly cookie sessions, hash-based CSP
  script-src (no script `unsafe-inline` emitted), Turnstile fail-closed when
  configured on register + investor intake, DMARC quarantine (record),
  investor checkbox/button mobile fixes.

## Route table (live, Dec 13 ~20:54 UTC)

Mechanism key: **SPA** = landing single-page app from KV chunks, served by
site Worker `landing()` with per-route server meta; in-page navigation is
hash-based (`boot` script rewrites path → `#/path` when no hash).
**Worker page** = HTML body constant in site Worker via `page()`.
**Redirect** = 301 in site Worker dispatch. **Other Worker** = Cloudflare
route to Atlas/Supreme (not in site Worker dispatch).

| Route | Live result | Mechanism | Source |
|---|---|---|---|
| `/` | 200, "QuickPrompt Solutions — The Humanity-Run AI" | SPA (ROUTES key `home`) | KV landing via site Worker |
| `/studio` | 200, "Prompt Studio" | SPA hash route | KV landing |
| `/mesh` | 200, "Agent Mesh" | SPA hash route | KV landing |
| `/stack` | 200, "Your Stack" | SPA hash route | KV landing |
| `/engine` | 200, "Corpus Engine" | SPA hash route | KV landing |
| `/pricing` | 200 at `/plans` content, "Plans & Licensing" | **301 redirect → `/plans`** (Worker page). Note: `/pricing` also exists in ROUTES table but dispatch checks the redirect first — ROUTES entry is dead code | site Worker |
| `/governance` | 200, "Governance · The CRA Protocol" | SPA hash route (not the Worker governance content; `/bots`, `/landscape` are Worker pages) | KV landing |
| `/about` | 200, "About / Contact" | SPA hash route | KV landing |
| `/podcasts` | 200, "Podcasts" | SPA hash route; media at `/media/omniguard.mp3` + cover from KV chunks, Range-capable | KV landing + KV media |
| `/showcase` | 200, "Showcase — Founder showcase", live mission proof | **Other Worker** — no `/showcase` dispatch in site Worker (only links); Atlas worker has `GET /showcase` handler. Served by separate prod route (per mobile-dock record: live 200, 404 in site-Worker mock) | Atlas Worker |
| `/verify` | 200, "Seal & Verify", interactive seal/verify forms | Worker page (`VERIFY_BODY`, script) calling Atlas API | site Worker |
| `/investors` | 200, public investor overview | Worker page (`INVESTORS_BODY`, no script) | site Worker |
| `/investors/room` | 200, passkey entry + separate vetted intake, noindex | Worker page (`INVESTOR_ROOM_BODY`, script, Turnstile widget); deck content itself is **not** in this page — served by Atlas passkey-gated API | site Worker shell + Atlas |
| `/supreme/health` | 200 JSON `ok:true, service:supreme-intelligence, database:d1, signing_configured:true, …` | **Other Worker** — Supreme Worker `GET /health` behind `/supreme/*` route; site Worker has no `supreme/health` handler (SW only excludes `/supreme/` from cache) | Supreme Worker |
| `/policies` + `/policies/{platform-use,privacy,creator-ownership,community,payments,refunds,copyright,corporate,truthful-execution}` | 200 hub + pages | Worker pages | site Worker |
| `/legal`, `/terms`, `/privacy`, `/refunds`, `/dmca`, `/legal/{terms,privacy,dmca,refunds}`, `/truth`, `/policies/truth` | 301 → corresponding `/policies/*` (live `/legal` returned Policies hub) | Redirects | site Worker |
| `/manifest.json`, `/manifest.webmanifest` | 200 manifest JSON (name/short_name, standalone, `#0b0f17`, icons 192 + 512 maskable, scope/id `/`) | Worker constant `MANIFEST` | site Worker |
| `/.well-known/security.txt` | 200, contact info@, expires 2027-12-13, canonical + policy | Worker constant `SECURITY_TXT` | site Worker |
| `/.well-known/apple-app-site-association` | **404** | Not served | — |
| `/.well-known/assetlinks.json` | **404** | Not served | — |
| `api.quickprompt.solutions/health` | 200 JSON, ~70 capability fields incl. `turnstile_configured:true`, `session_cookie:httponly_secure_samesite_lax`, `stripe_enabled:false`, `x402_enabled:false`, `sales_settled:0` | Atlas `health()` | Atlas Worker |

Other Worker pages in dispatch (not separately fetched): `/social`
(own CSP), `/discover`, `/provenance`, `/assistant`, `/join`, `/archive`,
`/graph`, `/truth-prompt`, `/bots`, `/landscape`, `/plans`, `/audits`,
`/api-pricing`, `/revenue`, `/schemas`, `/technology`, `/architecture`;
machine surfaces `/sw.js` (qp-v42), `/robots.txt`, `/sitemap.xml`,
`/llms.txt`, `/podcast.xml`, `/openapi.json`, `/oembed`, `/actor`,
`/.well-known/{api-catalog,agent-card.json,webfinger}`, `/icons/icon-{192,512}.png`
(KV), `/media/*` (KV), `/checkout/{callback,sandbox-callback}`, helpful 404.
SPA ROUTES table is exactly 9 keys: `/ /studio /mesh /stack /engine
/pricing(dead) /governance /about /podcasts`.

## Live source inventory (`~/workspace/production/`)

| Component | Files | Size / notes |
|---|---|---|
| Site Worker | `quickprompt-site-worker-v3.js` | 272,587 B. All Worker pages, dispatch, CSP hash post-process, SW, manifest, security.txt. Only env binding: `QP_ASSETS` (KV) |
| Landing SPA | KV chunks `qp_kv_chunks/` (19 files) + builder `build_qp_worker_kv.py`, `regen_kv_args.py` | Gzipped+base64 page (~906 KB HTML per hardening record); media/icon chunks also in KV (MP3, cover webp/png, icon 192/512) via `kv_put_*.json` (23 files) |
| Atlas Worker | `atlas-worker/worker.js` (499,505 B), `social2.js` (18,683 B), `schema.sql` (15,066 B), 29 `test-*.mjs`, `INTEGRATIONS.md`, `RELEASE-REPORT-2026-12-11.md`, `acceptance.py`, `deploy.py`, `patch-metering-ownership.py`, `stripe-prices.json`, `deploy_manifest.json`, `schema_*_args.json` (5) | Env names only: `DB, API_TOKEN, ADMIN_TOKEN, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, TURNSTILE_SECRET_KEY, ATLAS_SIGNING_PRIVATE_KEY, SUPREME_PUBLIC_KEY, SUPREME, SUPREME_INTELLIGENCE_URL, INVESTOR_ACCESS_KEY_HASHES, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, AI_PROVIDER_*, OAUTH_REDIRECT_BASE, KEV_FEED_URL, APP_ENV`. **Contains passkey-gated investor deck content** |
| Supreme Worker | `supreme-intelligence-worker/worker.js` (17,653 B), `schema.sql`, `config.json`, `generate-keys.mjs`, `deploy.py`, `test*.mjs` (3), `README.md` | Env: `DB, SUPREME_API_TOKEN, SUPREME_SIGNING_PRIVATE_KEY, ATLAS_PUBLIC_KEY`. Routes `/health /status /mission /audit/verify /landscape/status /export` |
| Capacitor | `quickprompt-mobile/` — `capacitor.config.ts`, `www/{index.html,manifest.json,icons/icon-{192,512}.png,styles/mobile-dock.css}`, `public/manifest.json`, `src/`, `android/`, `ios/`, `well-known/*.template` (2), `package.json` | `webDir: www`, **no `server.url`** (bundled www), `allowNavigation` apex/www/Stripe/Atlas API, androidScheme https, iosScheme capacitor |
| Deploy tooling | `deploy_qp_worker.py`, `deploy_qp_args.json`, `purge_qp_args.json`, per-worker `deploy.py` | Deploy scripts embed Cloudflare account/namespace IDs (32-hex patterns present) |
| Staged snapshot | `github-snapshot-2026-12-13/` — `site/` 5, `atlas/` 37, `supreme/` 9, `mobile/` 54, `os/` 34, `docs/production-records/` 65, README + .gitignore (206 files) | Site/Atlas/Supreme worker files **byte-identical to live** (sha256 verified). Intended for private repo per Dec 13 record; push blocked on repo creation |
| Records | ~65 dated `*-2026-12-13.md` + test dirs | Security-mediums, investor-*, manifest-capacitor, hardening, policy-pages, mobile-dock, topnav-overflow, ux-p0, github-sync-plan, github-private-repo, etc. |

Secret-pattern scan (counts only) over site+Atlas+Supreme worker source:
no `sk_live/rk_live/ghp_/github_pat_/AKIA/PEM private key/acct_/price_`
values; `whsec` hits in Atlas are redaction-pattern definitions, not values;
site Worker has 1 `workers.dev` reference (serve-time rewrite source host).
Risk is not embedded secret values — it is deck content, account IDs in
deploy scripts, and args/chunk files.

## Public-safe vs withhold (PUBLIC repo = world-readable)

**Withhold — never public:**
- `atlas-worker/worker.js` as-is — passkey-gated investor deck/brief/ROI
  content, investor gate logic, admin surface. Public copy would defeat the
  passkey gate entirely. (Same for snapshot `atlas/worker.js`, identical.)
- `atlas-worker/.secrets.json`, `.mesh-secrets.json` (present on disk by
  name; not read in this audit), any `.env`, DB/WAL, backups/.
- All deploy args: `deploy_qp_args.json`, `purge_qp_args.json`,
  `kv_put_*.json` (23), `atlas-worker/schema_*_args.json`,
  `deploy_manifest.json` — carry account/namespace IDs and KV payloads.
- KV chunks `qp_kv_chunks*/`, `qp_kv_media_png/` — landing page + media
  payloads; also useless without the namespace.
- Deploy scripts as-is (`deploy_qp_worker.py`, `atlas-worker/deploy.py`,
  `supreme-intelligence-worker/deploy.py`, snapshot copies) — embedded
  Cloudflare account/namespace IDs. Public versions need IDs moved to env.
- `stripe-prices.json`, `stripe-payment-links-2026-12-13.csv` — review
  first; payment-link/price identifiers, no need in public source.
- Production records unredacted — Dec 13 records contain rule IDs, DNSSEC
  DS material, internal gate detail (snapshot copies were redacted; the
  originals in `production/` were not). Investor/security records stay
  private regardless.
- `supreme-intelligence-worker/generate-keys.mjs` + `config.json` — review;
  key-generation tooling/config identifiers.
- Anything wallet/key/EIN/address — none in live source above, keep it so.

**Public-safe after review (no secrets found in scan):**
- Site Worker `quickprompt-site-worker-v3.js` — serves only public pages;
  check the one workers.dev host string and Turnstile **sitekey** (public by
  design) before publishing. Note it exposes full page copy + route map —
  already public live, so no new disclosure.
- `atlas-worker/social2.js`, `schema.sql`, test suites (dummy fixtures),
  `INTEGRATIONS.md` — safe **only if** Atlas worker.js itself is withheld or
  deck-extracted; tests referencing investor endpoints reveal API shape
  (already in public OpenAPI/agent-card surfaces).
- Supreme `worker.js` + `schema.sql` + tests — no deck, no secret values;
  reveals signing/verification design (public proof posture). Owner call.
- Capacitor source excl. `node_modules`: config, `www/`, `src/`, android/ios
  scaffolding, well-known **templates** (placeholders only).
- Landing SPA source — **does not exist as source in production/**; only KV
  chunks + builder. Publishing landing source requires the artifact export
  it was built from, which is outside this inventory. Gap, see below.
- Redacted production records (snapshot `docs/` copies) — private-repo
  material by prior decision; public only with explicit owner go.

**Recommendation stands from Dec 13 records:** private repo for the snapshot;
public repo gets, at most, site Worker + Capacitor + Supreme + docs after
the ID/deck extraction above. Do not sync snapshot → public repo.

## Gap list vs spec

| Spec item | State | Evidence |
|---|---|---|
| Mobile CSS fixes | **Done (Dec 13)** | Investor checkbox 22px/accent + checkrow, buttons full-width ≤640px, 44→48px targets, dock `top:auto` + safe-area insets, topnav overflow fade/1080px breakpoint, `overflow-x:clip`. Worker CSS: 12 `@media`, 18 `safe-area`, `100dvh`. Proof is CSS-geometry tests, not real-browser render (records say so) |
| PWA manifest/icons | **Done** | Live manifest 200, 192+512 maskable icons from KV, SW qp-v42 precaches manifest+icons, favicon/apple-touch 301 → icon-192. Mobile `www/manifest.json` + icons bundled. Minor: manifest has no `screenshots`, no `shortcuts`, 512 `purpose:any maskable` combined (split entries cleaner) |
| CSP manifest-src / img-src | **Gap: no `manifest-src`** in any CSP (landing/social/page/strict). `default-src 'none'` covers it by fallback in modern browsers, but explicit `manifest-src 'self'` is the spec item. img-src: landing `'self' data:`; social `'self' data: https:` (broad — user-content images); Worker pages via STRICT/PAGE_SCRIPT CSP have **no img-src** → `default-src 'none'` blocks images on script pages (verify/investor room have none today; latent breakage if an `<img>` is added). Style-src `unsafe-inline` remains everywhere (known, recorded) |
| COOP | **Done on Worker pages** (`cross-origin-opener-policy: same-origin` in `H()`), hardening record. Landing SPA response path and Atlas/Supreme JSON do not set COOP — low risk for JSON, landing is the main document and should match. No COEP/CORP anywhere |
| HSTS preload | **Not done, deliberate** | `max-age=31536000; includeSubDomains` on site/Atlas/Supreme; no `preload` token anywhere. Record: subdomains (mail/cpanel) not all HTTPS — preload is a hard commitment. Correct to hold |
| Atlas `/health` minimal | **Gap: verbose** | ~70 fields live (capability flags, counts, `stripe_enabled:false`, `sales_settled:0`, gate posture). Record acknowledges; trimming breaks test/proof contract. Supreme `/health` is already minimal (7 fields). Spec wants minimal — needs owner decision + test updates |
| CORS capacitor origins | **Gap** | Atlas `ALLOWED_ORIGINS` = apex + www only. Capacitor origins (`capacitor://localhost` iOS, `https://localhost` Android) not allowlisted → credentialed cookie CORS + CSRF origin check will refuse native-app browser-context calls; native must use Bearer (supported) or origins must be added deliberately. Site Worker sets no CORS (same-origin pages only) |
| Turnstile flag | **Done, with caveat** | `turnstile_configured:true` in health; fail-closed on register + investor intake **when secret configured**; `verifyTurnstile` returns ok when secret unset (dev/test skip, by design, never claimed). Risk: if the Worker secret is ever deleted, gate silently opens — health flag is the only signal. Login not gated (lockout + rate limit, recorded) |
| security.txt | **Done** | Live 200, expires 2027-12-13, canonical + policy. No `Encryption:` field (no PGP key published) — optional |
| Capacitor bundled www (no server.url) | **Done** | `webDir: www`, no `server.url`, bundled index/manifest/icons/dock CSS; `allowNavigation` for apex/www/Stripe/Atlas. www is a lean shell (2,544 B index) — full platform loads via navigation allowlist, not bundled. Store-review note: shell-that-loads-remote-content pattern; content is first-party |
| Well-known association files | **Gap: templates only, 404 live** | `quickprompt-mobile/well-known/{apple-app-site-association,assetlinks.json}.template` exist; site Worker serves neither (only security.txt/api-catalog/agent-card/webfinger). Universal Links / App Links will not verify until real team/bundle + SHA-256 fingerprint values are filled and routes added |
| Repo sync itself | **Gap** | Public repo = none of live; snapshot = private-intended, push blocked (repo not created / GitHub App cannot create). Landing SPA has no source in production/ (KV chunks only) — any repo sync is incomplete for `/ /studio /mesh /stack /engine /governance /about /podcasts` until artifact source is included |
| `/pricing` ROUTES dead entry | Minor | Redirect wins; ROUTES `/pricing` meta never served. Remove entry or document |
| `/showcase` ownership | Minor | Atlas-served on apex via separate route; not in site dispatch/SW precache. Document in route map so a site-Worker-only redeploy doesn't silently 404 it |

## Method / limits

- Live: browser.open text fetch, 18 routes, Dec 13 20:54–20:55 UTC. No
  header inspection available through that tool; CSP/HSTS/COOP claims are
  from Worker source constants + Dec 13 records, not live headers.
- Source: route-literal + dispatch extraction, env-name and secret-pattern
  counts (values never printed), sha256 equality live vs snapshot, repo
  `git log`/`ls-files`, Dec 13 records (security-mediums, manifest-capacitor,
  hardening, investor-checkbox/buttons/gate, policy-pages, mobile-dock,
  topnav-overflow, ux-p0, github-sync-plan, github-private-repo).
- `.secrets.json` / `.mesh-secrets.json` noted by filename only, not opened.
  Deck content not read or reproduced.
