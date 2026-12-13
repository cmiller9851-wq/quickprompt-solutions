# Security + mobile patch plan — quickprompt.solutions / Atlas (STAGED, Dec 13, 2026)

Local staging only. Nothing here is deployed, pushed, or edited into the production
originals. Anchors verified by grep against the live sources on Dec 13, 2026:

- **Site** = `~/workspace/production/quickprompt-site-worker-v3.js` (1,309 lines)
- **Atlas** = `~/workspace/production/atlas-worker/worker.js` (7,493 lines)
- Repo `cmiller9851-wq/quickprompt-solutions` is **PUBLIC**; Atlas contains the
  passkey-gated investor deck — **Atlas source/patches never go to the public repo.**
  This folder contains no secrets (the public Turnstile *sitekey* in `SOCIAL_HTML`
  is deliberately not reproduced).

Already live Dec 13 (do not regress): CSP inline-script SHA-256 hashes
(`handleFetch()` site:1278-1296, `script-src 'unsafe-inline'` rewritten per response),
HttpOnly `qp_session` cookie (Atlas `sessionCookieHeader()` worker.js:227),
Turnstile fail-closed on register + investor intake when the secret is set
(`verifyTurnstile()` worker.js:240), `api.quickprompt.solutions`, DMARC quarantine,
`manifest.json` + `.webmanifest` alias (site:1213), icons 192/512, `security.txt`,
investor checkbox/full-width buttons, mobile dock fixes.

---

## S1. CSP `manifest-src 'self'` on all routes (site)

**Finding:** no CSP constant contains `manifest-src` (grep: 0 hits). Every HTML CSP
starts `default-src 'none'`, and `manifest-src` falls back to `default-src` — so the
manifest fetch is governed by `'none'` and can be blocked, breaking installability
despite `/manifest.json` + `/manifest.webmanifest` being served (site:1213, `MANIFEST`
site:261).

**Patch — append `; manifest-src 'self'` to each HTML CSP constant:**

| Constant | Anchor | Current value (abridged) |
|---|---|---|
| `SOCIAL_CSP` | site:37 | `default-src 'none'; script-src 'unsafe-inline'; … img-src 'self' data: https:; …` |
| `LANDING_CSP` | site:175 | `default-src 'none'; script-src 'unsafe-inline'; … img-src 'self' data:; …` |
| `PAGE_SCRIPT_CSP` | site:177 | `default-src 'none'; script-src 'unsafe-inline'; …` (no img-src, see S2) |
| `STRICT_CSP` | site:176 | `default-src 'none'; style-src 'unsafe-inline'; …` (no-script pages; still add — they link the manifest via `page()`) |

Notes: `script-src 'unsafe-inline'` in the constants is **not** what ships — the
hash rewriter at site:1285-1295 replaces it with `'sha256-…'` hashes (+ Turnstile host
when the widget is present). Keep that mechanism; only append directives.
Non-HTML responses (manifest itself, media, txt/xml) need no CSP change.
Atlas `SEC_HEADERS` CSP (worker.js:21, `default-src 'none'; base-uri 'none';
frame-ancestors 'none'`) serves JSON — no manifest there; leave it.

## S2. `img-src 'self' data: blob:` — standalone/PWA images (site)

**Finding:** `LANDING_CSP` (site:175) has `img-src 'self' data:` — **no `blob:`**, so
blob-URL images (camera/file previews, generated media) break, notably in standalone.
`SOCIAL_CSP` (site:37) has `img-src 'self' data: https:` (broader than needed; user
avatars/media are `data_url`s, see `mediaHtml()` in SOCIAL_HTML). `PAGE_SCRIPT_CSP`
(site:177) and `STRICT_CSP` (site:176) have **no `img-src` at all** → `default-src
'none'` blocks every image on `page()` routes (og/icon `<img>`s, badges).

**Patch:** set `img-src 'self' data: blob:` in all four constants above. For
`SOCIAL_CSP` this also drops `https:` — verify first that no social surface loads a
remote avatar/banner URL (`profilePayload`/`pfAvatar`/`pfBanner` accept URL strings);
if remote avatars must render, keep `https:` on `SOCIAL_CSP` only and record why.
`media-src` already ` 'self' data: blob:` on social (site:37); landing is
`media-src 'self'` (site:175) — add `blob:` there too if blob audio/video previews ship.

## S3. Meta CSP vs header CSP — match or drop the meta (site)

**Finding:** neither Worker emits `<meta http-equiv="Content-Security-Policy">`
(grep: 0 hits in both). `page()` (site:201) and `SOCIAL_HTML` (site:36) rely on the
header from `H()` (site:194-195). **The one unverifiable surface from source is the
KV landing HTML** (`landingHtml()` site:43, `injectMeta()` site:63): if the artifact
page carries a meta CSP, browsers enforce the *intersection* of meta + header, and a
stale meta (e.g. with `script-src 'unsafe-inline'` or missing `manifest-src`) silently
wins/conflicts.

**Patch:** in `injectMeta()` strip any meta CSP from the landing HTML
(`o.replace(/<meta[^>]+http-equiv=["']content-security-policy["'][^>]*>/gi, "")`)
so the header is the single source of truth — **drop the meta, don't try to keep two
policies in sync.** Verify once against the exported artifact before/after. (Meta CSP
also cannot express `frame-ancestors`/report directives, another reason header-only.)

## S4. COOP `same-origin` on missing routes, incl. Atlas `/showcase`

**Finding:** site COOP exists only in `H()` (site:195,
`"cross-origin-opener-policy": "same-origin"`) — HTML via `page()`/`landing()`/
`/social` is covered. Missing on site non-`H()` responses: `serveMedia()` headers
`mh` (site:160), `security.txt`/sitemap/robots/sw/manifest (site:1207-1213), redirects
(site:1204, 1219, 1223, 1230), JSON endpoints (site:1225-1228, 1265-1267), 405
(site:1198), 500 (site:141, 1305), `callback()` responses. Atlas: **no COOP anywhere**
(grep: 0) — `SEC_HEADERS` (worker.js:16-22) lacks it, so every `json()` response
(worker.js:258) lacks it, and `showcase()` (worker.js:7259, headers at 7268) — a full
HTML page — lacks COOP (and CORP).

**Patch:**
- Atlas: add `"Cross-Origin-Opener-Policy": "same-origin"` to `SEC_HEADERS`
  (worker.js:16) — covers `json()`, OPTIONS (worker.js:7286), and errors in one edit —
  and to the explicit header object in `showcase()` (worker.js:7268).
- Site: cleanest is one central pass in `handleFetch()` next to the CSP hash rewrite
  (site:1274-1297): for every response, `headers.set("cross-origin-opener-policy",
  "same-origin")` if absent. That covers media/txt/redirect/JSON without editing
  ~15 header literals. COOP on non-HTML is harmless; consistency beats selectivity.
- Caution: COOP `same-origin` severs `window.opener` for popups — no OAuth popup flow
  exists on these surfaces today (Atlas `oauthStart/oauthCallback` worker.js:5521/5539
  are full redirects). If a popup login is ever added, that route needs
  `same-origin-allow-popups` explicitly.

## S5. HSTS preload — owner decision, do NOT blindly add

**Finding:** every HSTS value is `max-age=31536000; includeSubDomains` (site passim,
e.g. `H()` site:195; Atlas `SEC_HEADERS` worker.js:17). **No `preload` anywhere**
(grep: 0) — correct for now.

**Risk:** `includeSubDomains` already forces HTTPS on all subdomains for returning
visitors. Adding `preload` + submitting to hstspreload.org bakes that into browsers
for **every** subdomain, including any that are non-HTTPS-only or not yet provisioned
(task context: non-HTTPS subdomains exist), and removal takes months. A preloaded
domain with one HTTP-only subdomain = that subdomain is unreachable in Chrome-class
browsers, no user click-through.

**Recommendation:** owner decision only, after (1) inventorying every subdomain,
(2) confirming each serves valid HTTPS (or is retired), (3) running the preload
eligibility check. Until then keep `max-age=31536000; includeSubDomains` exactly as-is.
Do not add `preload` as part of any drive-by header patch.

## S6. Atlas `/health`: public `{ok:true}`, detail behind auth

**Finding:** `health()` (worker.js:1202-1221), routed at worker.js:7364
(`GET /health`, `GET /api/health`), publicly returns the full capability/config map:
`database`, `stripe_enabled`, `stripe_connect_split_enabled`, checkout counts,
`ai_enabled`, `app_env`, bot/offer/schema counts, `investor_gate`, feature flags, etc.
That is free reconnaissance (which rails are configured, exact catalog sizes).

**Patch:**
```js
async function health(req, env) {
  const dbOk = await checkDb(env);              // existing SELECT 1 probe
  const detailed = authenticateAdmin(req, env).ok   // worker.js:1225, ADMIN_TOKEN
                || (await authenticateAny(req, env)).ok; // worker.js:339 (decide: admin-only is tighter)
  if (!detailed) return json(req, { ok: dbOk }, dbOk ? 200 : 503);
  return json(req, { ok: dbOk, /* …existing detailed body… */ }, dbOk ? 200 : 503);
}
```
Keep the 200/503 status semantics so uptime monitors and `HEAD /health` keep working;
only the body shrinks. Public body is exactly `{ok:true}` when healthy
(`{ok:false}` + 503 when the DB probe fails — stated plainly, not faked).

**Contract breakage — tests/proofs that read detailed fields unauthenticated and
WILL fail until updated to send admin auth (or assert only `ok`):**
`atlas-worker/test.mjs` (`health database d1`, `stripe_enabled`, `ai_enabled`),
`test-landscape.mjs`, `test-monetization.mjs`, `test-social-parity.mjs`,
`test-best-platform.mjs`, `test-schemas.mjs`, `test-architecture.mjs`,
`test-assistant.mjs`, `test-metering-ownership.mjs`, `test-investors.mjs`,
`test-investor-vetting.mjs`, `test-graph.mjs`, `test-outcome-evidence.mjs`,
`test-infrastructure-provenance.mjs`, `test-truth-prompt.mjs`,
`test-cyber-landscape.mjs`, `test-kev-referral.mjs`, `test-kernel-math.mjs`,
`test-highest-tech.mjs`, `test-resolution-assessor.mjs`, `test-security-mediums.mjs`
(all assert flags like `stripe_enabled===false`, counts, `investor_gate`).
Unaffected: `test-hardening.mjs` / `test-bad-input.mjs` (status + HSTS + HEAD only).
Also update: `atlas-worker/RELEASE-REPORT-2026-12-11.md` claims, and the FastAPI
reference `atlas-api/app/api/routes/health.py` + `atlas-api/tests/test_health.py`
if parity is kept. Any external "proof" page quoting health fields must move to an
authenticated check or a purpose-built public status endpoint with curated fields.

## S7. CORS: add Capacitor origins, fixed allowlist; keep Allow-Credentials

**Finding:** `ALLOWED_ORIGINS` (worker.js:8-11) = `https://quickprompt.solutions`,
`https://www.quickprompt.solutions`. `corsHeaders()` (worker.js:192-203) echoes only
allowlisted origins, always sends `Access-Control-Allow-Credentials: true` +
`Vary: Origin`. Capacitor config (`quickprompt-mobile/capacitor.config.ts`):
`androidScheme: 'https'`, `iosScheme: 'capacitor'` → app origins
`https://localhost` (Android) and `capacitor://localhost` (iOS).

**Patch:**
```js
const ALLOWED_ORIGINS = [
  "https://quickprompt.solutions",
  "https://www.quickprompt.solutions",
  "capacitor://localhost",   // iOS shell (iosScheme: 'capacitor')
  "https://localhost",       // Android shell (androidScheme: 'https')
];
```
Fixed allowlist only — never reflect arbitrary `Origin`, never `*` with credentials.
Two coupled edits, or the app still breaks:
1. CSRF origin check (worker.js:7291-7298) uses the same `ALLOWED_ORIGINS` — adding
   the origins there automatically permits cookie-authenticated mutations from the
   shell. Confirm that is intended (it is, for the first-party app).
2. Cookie `SameSite=Lax` (`sessionCookieHeader()` worker.js:227-230) is **not sent**
   on cross-site POSTs from `capacitor://localhost`/`https://localhost`. Native shell
   should use `Authorization: Bearer` (already supported, `sessionTokenFromRequest()`
   worker.js:222) — do not weaken the cookie to `SameSite=None` for the web surface.

**Keep `Access-Control-Allow-Credentials: true` — cookies ARE used:**
`qp_session` HttpOnly cookie (worker.js:210, 227), `wantsCookieSession()`
(worker.js:234, `X-QP-Session: cookie`), and the web client sends
`credentials:"include"` (SOCIAL_HTML `api()`). Removing Allow-Credentials would break
browser sign-in. It is safe here precisely because the origin echo is allowlist-only.

## S8. Turnstile config flag — design that cannot regress fail-closed

**Finding:** `verifyTurnstile()` (worker.js:240-256): secret set → fail-closed
(missing/invalid/unreachable = reject, used by `authRegister` worker.js:1555 and
`investorIntake` worker.js:4767); secret **unset → `{ok:true, configured:false}`**
(tests/dev convenience). Risk: a prod deploy that loses the secret silently disables
bot protection on register + investor intake.

**Patch (flag can only tighten, never loosen):**
```js
async function verifyTurnstile(req, env, body) {
  if (!env.TURNSTILE_SECRET_KEY) {
    if (env.TURNSTILE_REQUIRED === "1")           // non-secret var, set in prod
      return { ok: false, configured: false,
               error: "bot check unavailable — retry" }; // existing copy, worker.js:254
    return { ok: true, configured: false };        // tests/dev unchanged
  }
  /* …existing fail-closed verification unchanged… */
}
```
Rules: `TURNSTILE_REQUIRED` is a plain Worker var (not a secret), set to `"1"` in
production only; there is **no** flag value that skips verification when the secret is
present; detailed `/health` (S6, behind auth) may report `turnstile_configured:
Boolean(env.TURNSTILE_SECRET_KEY)` — boolean only, never the value. Login has no
Turnstile today (`authLogin` worker.js:1587) — adding it there is a separate decision
(lockout already exists: 10 fails/hour, worker.js:1594-1600).

## S9. Per-IP rate limits: login / register / investor

**Finding:** `rateLimit()` (worker.js:167-190) is per-IP fixed-window **isolate-local**
(`_rl` Map, worker.js:166): `auth` bucket 30/min for all `/api/auth/*`,
`investor` 15/min for `/api/investors/*` + `/api/v1/investor/*`, applied in
`handleRequest()` worker.js:7278-7280 (429 + `Retry-After`). Isolate-local means the
effective limit multiplies across isolates/colos — a floor, not a guarantee. An edge
(Cloudflare) rate-limit rule already exists per task context; keep it as the primary
control and treat Atlas limits as defense-in-depth. Plus: register global cap
100/hour (`authRegister` worker.js:1557-1560), login lockout 10 fails/hour/email.

**Patch — split the auth bucket so credential endpoints are tighter than reads:**
```js
if (path === "/api/auth/login")        { bucket = "auth_login";    limit = 10; }
else if (path === "/api/auth/register"){ bucket = "auth_register"; limit = 5;  }
else if (path === "/api/investors/intake") { bucket = "investor_intake"; limit = 5; }
else if (path.startsWith("/api/auth/"))    { bucket = "auth"; limit = 30; }
else if (path.startsWith("/api/investors/") || path.startsWith("/api/v1/investor/"))
                                           { bucket = "investor"; limit = 15; }
```
(per minute per IP, same `_rl` mechanism; order matters — specific before prefix.)
Edge rule should mirror these three paths so limits hold globally. Watch for
shared-NAT false positives (campus/carrier IPs) at 5/min register — the 429 copy
already exists; do not add CAPTCHA-on-429 without owner sign-off. Durable/global
limiting (Durable Object or Cloudflare Rate Limiting binding) is the durable fix if
abuse appears; isolate Map is not it.

## S10. `security.txt` verify (site)

**Finding:** `SECURITY_TXT` (site:262), served site:1207:
`Contact: mailto:info@quickprompt.solutions`, `Expires: 2027-12-13T00:00:00.000Z`,
`Preferred-Languages: en`, `Canonical: https://quickprompt.solutions/.well-known/security.txt`,
`Policy: https://quickprompt.solutions/governance`. Valid RFC 9116 shape; expiry is
~1 year out (within the <1-year guidance at issuance; calendar a renewal before
2027-12-13). Optional additions: `Encryption:` (PGP key URL) and `Acknowledgments:`
page — only if real; do not publish a key/page that does not exist. Verify after any
deploy: `curl https://quickprompt.solutions/.well-known/security.txt` returns 200
`text/plain` with the fields above (also gains COOP under S4's central pass).

## S11. `docs/SECURITY_TODO.md` — proposed content (DNS/email, owner-executed)

> Create at repo `docs/SECURITY_TODO.md` (public repo: no secrets, no internal
> hostnames beyond public DNS names). DNS is on Cloudflare; registrar is Namecheap.
> None of the records below were verified from live DNS in this staging task —
> check current state before changing anything.

```markdown
# Security TODO — DNS & email (quickprompt.solutions)

## DMARC: quarantine -> reject
- [ ] Confirm current record: _dmarc TXT with p=quarantine (live Dec 13, 2026)
      and rua= aggregate-report mailbox actually receiving reports.
- [ ] Review >=2-4 weeks of aggregate reports: every legitimate sender
      (Google Workspace/Gmail, Stripe, Cloudflare, any CRM) passes SPF or DKIM
      alignment; fix stragglers first.
- [ ] Move to p=reject (keep rua/ruf, pct=100, sp=reject once subdomains audited).
      Rollback = republish quarantine; DNS TTL 300 during the change window.

## SPF cleanup
- [ ] Single SPF TXT at apex; list only real senders; end -all (hard fail)
      once DMARC reports show no legitimate softfail sources.
- [ ] Subdomains that never send mail: v=spf1 -all + DMARC p=reject.

## CAA
- [ ] CAA at apex restricting issuance to the CAs actually used
      (e.g. letsencrypt.org / pki.goog / digicert.com per Cloudflare setup),
      issue + issuewild, iodef=mailto:info@quickprompt.solutions.
- [ ] Confirm Cloudflare Universal/Advanced cert issuance still works after.

## DNSSEC
- [ ] Enable DNSSEC in Cloudflare DNS; copy DS record to Namecheap
      (registrar) exactly; verify chain with a DNSSEC validator.
- [ ] Calendar: DS must be updated if Cloudflare rotates keys / zone moves.

## MTA-STS (+ TLS-RPT)
- [ ] Publish policy at https://mta-sts.quickprompt.solutions/.well-known/mta-sts.txt
      (version: STSv1, mode: testing -> enforce, mx: <real MX hosts>, max_age: 604800+).
- [ ] _mta-sts TXT: v=STSv1; id=<yyyymmddHHMMSS> (bump id on every policy change).
- [ ] _smtp._tls TXT: v=TLSRPTv1; rua=mailto:<reports mailbox>.
- [ ] Only enforce after testing-mode reports are clean; MX hosts must present
      valid certs matching the policy mx: patterns.

## Standing
- [ ] HSTS preload: OWNER DECISION ONLY (see patch notes S5) — audit every
      subdomain for HTTPS before even considering; non-HTTPS subdomains exist.
- [ ] security.txt renewal before 2027-12-13 expiry.
- [ ] Quarterly: re-check DMARC reports, CAA, DNSSEC DS, MTA-STS id/policy match.
```

---

## M. Mobile patches in this folder — integration anchors

- `mobile-fixes.css` — append to site `STYLE` (site:178-192) and SOCIAL_HTML
  `<style>` (site:36); landing via artifact style or `DOCK` `<style id="qp-polish">`
  (site:117). Covers: hash/code `overflow-wrap:anywhere` + `minmax(0,1fr)` grids,
  pricing stack ≤390px / 320px tier button, form-control `max-width:100%` +
  `box-sizing` + ≥16px inputs, ≥44px tap targets (brand/nav/footer/"First
  published"-style meta links/`#verifyBtn` + ≥14px result text), landscape
  761-1100px swipeable top nav (`overflow-x:auto; scrollbar-width:none` + fade),
  dock compact `@media(max-height:500px)` (<12% viewport) + hide on input focus
  (`body:has(:focus)`, JS fallback in `dock-focus-hide.js`), standalone header
  ≤70px at 320px with swipeable links + existing "›" hint (site:182), Join tabs
  single row + Create account first-screen at 320×568, `env(safe-area-inset-*)`
  padding (viewport-fit=cover already emitted by `page()` site:201 and SOCIAL_HTML;
  **verify KV landing viewport meta**).
- `community-join-validation.js` — replaces `#registerBtn`/`#loginBtn` handlers in
  SOCIAL_HTML: empty/invalid form sends **no request**, network failure shows a
  visible `#authMsg` error, and fixes the `else if (window.turnstile)` bug that
  swallowed every server error when the widget was loaded. No new copy (reuses
  "Registration failed"/"Sign-in failed" + Atlas validation strings).
- Any inline `<script>`/`<style>` byte change is safe for CSP: hashes are recomputed
  per response (site:1278-1296). Style remains `'unsafe-inline'` (existing posture;
  hashing styles is a separate, larger change — not in this patch).

## Verification performed for this staging (Dec 13, 2026)

- Anchors above grepped from the two production files; line numbers are current.
- **Regex check:** no `replace(//$/…)` (empty-regex) pattern in either Worker
  (grep `replace\(//\$` → 0 hits both). Legitimate trailing-`$` replaces exist and
  are fine: site:36 `.replace(/\.0$/,"")` (compact numbers, ×2, inside SOCIAL_HTML),
  Atlas worker.js:2783/5458 `.replace(/=+$/,"")` (base64url), worker.js:5326
  `.replace(/^-|-$/,"")`.
- **Raw-newline inline-script strings:** none found. `node --check` passes on both
  Workers. Extracted inline scripts that parse standalone pass; the three that
  "fail" extraction are artifacts, not bugs — SOCIAL_HTML script (escaped string
  literal, site:36), the `injectMeta` page-ld regex (site:108), and the `DOCK`
  template's escaped `\/` (site:134) — all valid in situ. Multi-line strings in
  inline scripts use `\n` escapes (e.g. VERIFY_BODY `show(...+"\nOrigin: …")`).
- `node --check` passes on `community-join-validation.js` and `dock-focus-hide.js`.
- Not done (out of scope / no deploy): live header checks, DNS lookups, browser
  rendering at 320×568 etc. — verify on staging deploy before production.
