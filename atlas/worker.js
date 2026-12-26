import {
  enforceHttps,
  redactSecretText,
  timingSafeEqual,
  verifyBearerToken,
  verifyCapabilityToken,
  verifyWebhookSignature,
} from "./security.js";

// Atlas API — Cloudflare Worker implementation
// QuickPrompt Solutions. Port of the FastAPI reference implementation
// (~/workspace/production/atlas-api/, 40/40 tests) to Workers + D1.
// Guarantees: no conceptual laundering, no credit hijacking, no IP theft,
// agents govern the models, power escalation (more governance power, never a slower platform), human authority supreme.
// Fail-closed: unconfigured features return 503, never fake success.

const ALLOWED_ORIGINS = [
  "https://quickprompt.solutions",
  "https://www.quickprompt.solutions",
  "capacitor://localhost",
  "https://localhost",
];

// Hardening (Dec 12, 2026): security headers on every response,
// per-IP fixed-window rate limits (isolate-local power escalation),
// request-body cap, HEAD support, audit-chain verification + export.
const SEC_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "Cross-Origin-Opener-Policy": "same-origin",
};
// Malformed percent-encoding in a path param must 404, never throw (500/1101).
function safeDecode(v) { try { return decodeURIComponent(v); } catch { return String(v); } }
// ==== KERNEL-MATH-BEGIN (Dec 13, 2026) ====
// Canonical Atlas kernel mathematics. Single source for every D/S, score,
// weight, threshold, metering, and split computation below; call sites must
// not re-derive these formulas inline.
//
// Cory's core equations (Dec 12, 2026, exact):
//   CPC = {(O,T,E,A) | A = Credit(O) and not Possess(E)}
//   D = f(O,C) = 0 if Credit(C) = Origin, > 0 otherwise
//   S = C/(D+1), normalized per Coin C=1 => S = 1/(D+1);
//   S = 1 iff D = 0; S < 1 is uncredited extraction / breach.
// Atlas instantiates the undefined D>0 magnitude as D=1 (threshold
// indicator, per cra-equations-crossref-2026-12-12.md), so the only
// emitted states are D=0/S=1 and D=1/S=0.5.
function craNormalizeIdentity(v) {
  // Identity equality is case-sensitive (distinct handles stay distinct;
  // lowercasing would merge them). Canonical form: NFC unicode, control
  // chars removed, whitespace runs collapsed, ends trimmed. Zero-width and
  // homoglyph variants are NOT merged: they fail closed as D=1.
  return String(v ?? "").normalize("NFC")
    .replace(/\s+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").trim();
}
function craSolvency(debt, coin = 1) {
  // S = C/(D+1). Invalid debt (NaN/Infinity/negative) or coin fails
  // closed at S=0 (breach), never NaN or S>1 masking a breach. For valid
  // finite D>=0 and C=1, S is in (0,1], S=1 iff D=0, strictly decreasing
  // in D (until float underflow near D~1e308, far outside emitted D).
  const d = Number(debt), c = Number(coin);
  if (!Number.isFinite(d) || d < 0 || !Number.isFinite(c) || c <= 0) return 0;
  return c / (d + 1);
}
function craDebt(origin, credit) {
  // Pure equation: D=0 iff a non-empty origin is credited exactly.
  // No origin (empty/whitespace) cannot be credited, so D=1 here;
  // cpcGate below owns the not-applicable (no claim at all) case.
  const o = craNormalizeIdentity(origin), c = craNormalizeIdentity(credit);
  return o && o === c ? 0 : 1;
}
function cpcGate(origin, credit) {
  const o = craNormalizeIdentity(origin), c = craNormalizeIdentity(credit);
  const applicable = Boolean(o || c);
  const debt = applicable ? craDebt(o, c) : 0;
  return { applicable, origin: o, credit: c, debt,
    solvency: craSolvency(debt), credited: applicable && debt === 0 };
}
function kernelClampInt(v, min, max, fallback) {
  const n = Number(v);
  if (Number.isNaN(n)) return fallback;
  if (n === Infinity) return max;
  if (n === -Infinity) return min;
  return Math.min(max, Math.max(min, Math.floor(n)));
}
function splitCents(totalCents, pct) {
  // Creator/platform split in integer cents. Platform fee rounds half-up
  // (Math.round on non-negative values, preserving prior behavior);
  // creator receives the remainder, so platform+creator === total always.
  const total = kernelClampInt(totalCents, 0, Number.MAX_SAFE_INTEGER, 0);
  const p = Number.isFinite(Number(pct))
    ? Math.min(100, Math.max(0, Number(pct))) : 0;
  const platform = Math.round(total * p / 100);
  return { total_cents: total, pct: p, platform_cents: platform,
    creator_cents: total - platform };
}
function pctFeeUsd(usd, pct) {
  // Percentage fee on a USD amount, computed in cents (canonical), back
  // to dollars. Sub-cent inputs round to cents first.
  const cents = Math.round(Math.max(0, Number(usd) || 0) * 100);
  return splitCents(cents, pct).platform_cents / 100;
}
function meteredAmountCents(quantity, unitPriceCents) {
  // Metered execution accounting: quantity >=1 (prior behavior: a metered
  // call counts at least one unit), unit price >=0, both finite-clamped
  // so NaN/Infinity/negative inputs can never mint infinite or negative
  // amounts. Cory is paid for infrastructure/metered executions; this is
  // accounting only, settlement is the processor's record.
  const q = kernelClampInt(quantity, 1, 1000000, 1);
  const unit = kernelClampInt(unitPriceCents, 0, 10000000, 0);
  return { quantity: q, unit_price_cents: unit,
    amount_cents: Math.min(Number.MAX_SAFE_INTEGER, q * unit) };
}
function apiRunUnitPriceUsd(runs) {
  const n = Number(runs) || 0;
  if (n >= 100000) return 0.15;
  if (n >= 10000) return 0.20;
  return 0.25; // = GOVERNED_RUN_CENTS (25) at list
}
function truthScore(checks, dimensions) {
  // Truth Prompt scorecard: 8 dimensions, weights sum to 100, score is
  // the sum of passed weights, clamped to [0,100] by construction.
  let score = 0;
  const dims = (dimensions || []).map((d) => {
    const weight = Number.isFinite(Number(d.weight))
      ? Math.max(0, Number(d.weight)) : 0;
    const passed = Boolean(checks && checks[d.id] === true);
    if (passed) score += weight;
    return { id: d.id, label: d.label, weight, passed,
      points: passed ? weight : 0 };
  });
  return { score: Math.min(100, Math.max(0, score)), dimensions: dims };
}
function truthGrade(score) {
  const n = Number(score) || 0;
  return n >= 90 ? "A" : n >= 75 ? "B" : n >= 55 ? "C" : n >= 35 ? "D" : "F";
}
function landscapeRiskScore(opts) {
  // Landscape risk 0-100: base by kind, CPC debt floors at 90,
  // impersonation floors at 85, signal weights raise (never lower) risk.
  let risk = opts && opts.kind === "proxy" ? 30 : 20;
  if (opts && opts.debt) risk = Math.max(risk, 90);
  if (opts && opts.impersonation) risk = Math.max(risk, 85);
  for (const t of (opts && opts.signals) || []) {
    const w = opts.weights && Number(opts.weights[t]);
    if (Number.isFinite(w)) risk = Math.min(100, Math.max(risk, w));
  }
  return Math.min(100, Math.max(0, risk));
}
function clampConfidence(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0; // NaN/Infinity never grade as evidence
  return Math.min(100, Math.max(0, Math.round(n)));
}
function clueCorroborated(confidence, independentSources, kevBacked) {
  // Corroboration threshold: confidence >=70 AND >=3 independent sources,
  // or >=2 when one is a CISA KEV public advisory on a KEV clue.
  const conf = clampConfidence(confidence);
  const sources = kernelClampInt(independentSources, 0, 1000000, 0);
  return conf >= 70 && (sources >= 3 || (Boolean(kevBacked) && sources >= 2));
}
function proxyRatioValue(claimed, observed) {
  // Claimed/observed ratio, 3dp, capped at 1e6. Invalid (non-finite,
  // negative claimed, observed<=0) is null: no observation, no verdict.
  const c = Number(claimed), o = Number(observed);
  if (!Number.isFinite(c) || !Number.isFinite(o) || c < 0 || o <= 0) return null;
  const ratio = Math.round((c / o) * 1000) / 1000;
  return Number.isFinite(ratio) ? Math.min(1000000, ratio) : 1000000;
}
function graphIterations(v, maxIterations) {
  return kernelClampInt(v === undefined || v === null || v === "" ? 1 : v,
    1, Math.max(1, Math.floor(Number(maxIterations) || 1)), 1);
}
// ==== KERNEL-MATH-END ====

const _rl = new Map();
function rateLimit(req, path) {
  let bucket = "read", limit = 900;
  if (path === "/api/auth/login" || path === "/api/auth/delete-account") { bucket = "auth-login"; limit = 10; }
  else if (path === "/api/auth/register") { bucket = "auth-register"; limit = 5; }
  else if (path.startsWith("/api/auth/")) { bucket = "auth"; limit = 30; }
  else if (path.startsWith("/api/admin/")) { bucket = "admin"; limit = 60; }
  else if (path === "/api/seal" || path === "/api/self-check") { bucket = "seal"; limit = 30; }
  else if (path === "/api/assistant/chat") { bucket = "assistant"; limit = 60; }
  else if (path === "/api/investors/intake") { bucket = "investor-intake"; limit = 5; }
  else if (path.startsWith("/api/investors/") || path.startsWith("/api/v1/investor/")) { bucket = "investor"; limit = 15; }
  else if (path === "/api/me/export") { bucket = "export"; limit = 10; }
  else if (path === "/api/monetization/lead" || path === "/api/monetization/quote") { bucket = "monetization"; limit = 30; }
  else if (path === "/api/graph/run") { bucket = "graph"; limit = 30; }
  else if (path.startsWith("/api/outcomes")) { bucket = "outcomes"; limit = 60; }
  else if (path.startsWith("/api/truth-prompt")) { bucket = "truth_prompt"; limit = 60; }
  else if (path.startsWith("/api/resolution")) { bucket = "resolution"; limit = 60; }
  else if (path === "/api/mesh/mission" || path === "/api/trpc/agent.chat" || path === "/api/governance/evaluate" || path.startsWith("/api/landscape/") || /^\/api\/bots\/[^/]+\/run$/.test(path)) { bucket = "mesh"; limit = 60; }
  else if (path === "/api/webhooks/stripe" || path === "/api/stripe/webhook") { bucket = "webhook"; limit = 300; }
  else if (req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS") { bucket = "write"; limit = 180; }
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const win = Math.floor(Date.now() / 60000);
  const key = bucket + "|" + ip + "|" + win;
  const n = (_rl.get(key) || 0) + 1;
  _rl.set(key, n);
  if (_rl.size > 5000) { for (const k of _rl.keys()) { if (!k.endsWith("|" + win)) _rl.delete(k); } }
  return n > limit ? { bucket, limit, retryAfter: 60 - Math.floor((Date.now() % 60000) / 1000) } : null;
}

function corsHeaders(req) {
  const origin = req.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, Idempotency-Key, X-Approval-Token, X-Investor-Passkey, X-QP-Session",
    "Vary": "Origin",
  };
  // Credentialed CORS is allowlist-only: never reflect a foreign Origin.
  // Cookies are used (qp_session), so credentials stay — allowlisted only.
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}

// ---- Cookie sessions (Dec 13, 2026 security mediums) ----
// Browser sign-in uses a Secure HttpOnly SameSite=Lax cookie on
// api.quickprompt.solutions; the token is never readable by page script
// and is omitted from JSON when the client asks for cookie mode
// (X-QP-Session: cookie). Bearer remains for API/native clients.
const SESSION_COOKIE = "qp_session";
function cookieValue(req, name) {
  const raw = req.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); }
      catch { return part.slice(i + 1).trim(); }
    }
  }
  return "";
}
function sessionTokenFromRequest(req) {
  const header = req.headers.get("Authorization") || "";
  if (header.startsWith("Bearer ") && header.slice(7)) return header.slice(7);
  return cookieValue(req, SESSION_COOKIE);
}
function sessionCookieHeader(token) {
  return SESSION_COOKIE + "=" + encodeURIComponent(token) +
    "; Max-Age=" + (30 * 24 * 3600) + "; Path=/; HttpOnly; Secure; SameSite=Lax";
}
function clearSessionCookieHeader() {
  return SESSION_COOKIE + "=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax";
}
function wantsCookieSession(req) {
  return (req.headers.get("X-QP-Session") || "").toLowerCase() === "cookie";
}
// Turnstile (bot protection on join + investor intake). Fail-closed when
// the secret is configured; unconfigured (tests/dev) skips so the gate is
// never silently claimed. Token is single-use, verified server-side.
async function verifyTurnstile(req, env, body) {
  if (!env.TURNSTILE_SECRET_KEY) {
    // TURNSTILE_REQUIRED=1 (production): missing secret fails closed.
    // Unset in tests/dev only; never disables verification when set.
    if (env.TURNSTILE_REQUIRED === "1") return { ok: false, configured: false, error: "bot check required \u2014 complete the verification and retry" };
    return { ok: true, configured: false };
  }
  const token = body && typeof body.turnstile_token === "string" ? body.turnstile_token : "";
  if (!token) return { ok: false, configured: true, error: "bot check required — complete the verification and retry" };
  try {
    const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
    const ip = req.headers.get("CF-Connecting-IP");
    if (ip) form.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: form });
    const d = await r.json().catch(() => ({}));
    if (d && d.success === true) return { ok: true, configured: true };
    return { ok: false, configured: true, error: "bot check failed — retry" };
  } catch {
    return { ok: false, configured: true, error: "bot check unavailable — retry" };
  }
}

function json(req, body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...SEC_HEADERS,
      ...corsHeaders(req),
      ...extraHeaders,
    },
  });
}

function trpcOk(req, data) {
  return json(req, { result: { data } });
}

function trpcErr(req, status, code, message) {
  return json(req, { error: { message, code: status, data: { code } } }, status);
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Auth: Bearer API_TOKEN (+ API_TOKEN_PREVIOUS overlap rotation). Fail-closed + HTTPS enforced.
// Returns {ok:true, actor, slot, rotated} | {ok:false, status, code, message}
function authenticate(req, env) {
  return verifyBearerToken(req, env, {
    primaryKey: "API_TOKEN",
    previousKey: "API_TOKEN_PREVIOUS",
    minLength: 32,
    actor: "service:api-token",
    requireHttps: true,
  });
}

// Audit details are evidence, never a secret store: redact credential-shaped,
// financial-identifier, wallet, email, and dollar-amount patterns before the
// hash is computed, so the chain itself can be shown without leaking values.
function sanitizeAuditText(value) {
  return redactSecretText(String(value ?? ""))
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]")
    .replace(/\bqp_inv_[A-Za-z0-9]+/g, "[redacted-passkey]")
    .replace(/\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]+/g, "[redacted-key]")
    .replace(/\bwhsec_[A-Za-z0-9]+/g, "[redacted-secret]")
    .replace(/\bxai-[A-Za-z0-9_-]+/g, "[redacted-key]")
    .replace(/\bgh[pousr]_[A-Za-z0-9_]+/g, "[redacted-token]")
    .replace(/\b(?:acct|cus|pi|we|plink|price|sub|in|ch|re|po)_[A-Za-z0-9]{8,}\b/g, "[redacted-id]")
    .replace(/0x[a-fA-F0-9]{40}\b/g, "[redacted-wallet]")
    .replace(/\bbc1[a-z0-9]{20,}\b/gi, "[redacted-wallet]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[redacted-email]")
    .replace(/\$\s?[0-9][0-9,]*(?:\.[0-9]{2})?/g, "[redacted-amount]")
    .slice(0, 500);
}
async function audit(env,actor,action,detail) {
  if (env.DB) await (await auditStatement(env,actor,action,detail)).run();
}
async function auditStatement(env, actor, action, detail) {
  if (!env.DB) return;
  actor = sanitizeAuditText(actor).slice(0, 120);
  action = sanitizeAuditText(action).slice(0, 120);
  detail = detail ? sanitizeAuditText(detail) : null;
  const last = await env.DB.prepare(
    "SELECT entry_hash FROM audit_ledger ORDER BY seq DESC LIMIT 1"
  ).first();
  const prev = last ? last.entry_hash : "GENESIS";
  const entry = await sha256Hex(prev + "|" + actor + "|" + action + "|" + (detail || ""));
  return env.DB.prepare(
    "INSERT INTO audit_ledger (prev_hash, entry_hash, actor, action, detail) VALUES (?, ?, ?, ?, ?)"
  ).bind(prev, entry, actor, action, detail);
}
// Any authenticated identity: human admin, service token, or user session.
async function authenticateAny(req, env) {
  const admin = authenticateAdmin(req, env);
  if (admin.ok) return { ok: true, actor: admin.actor, human_admin: true };
  const svc = authenticate(req, env);
  if (svc.ok) return { ok: true, actor: svc.actor, human_admin: false };
  const user = await sessionUser(req, env);
  if (user) return { ok: true, actor: "user:" + user.id, human_admin: false };
  return { ok: false, status: 401 };
}


// ---- Outcome evidence: intended != recorded != verified (Dec 13, 2026) ----
// Containment Reflexion Audit (CRA Protocol) enforcement rule: generation
// (G) does not imply verification (V); verification does not imply
// execution (E); human authority (H) is recorded, never assumed. Every
// consequential operation carries an explicit outcome status. SUCCEEDED
// requires an execution identifier, a responsible authority, and an
// independent postcondition verification with valid === true (strict
// boolean; "true", 1, or an HTTP 200 status never suffice). Terminal
// states cannot be overwritten by stale successes. Evidence is
// hash-chained (canonical JSON + SHA-256) and secret-redacted; original
// responses are stored as hashes, never raw.
// QPS-TRUTH-001 (mandatory): SIMULATED is test-only and is never a real
// payment or success; VERIFIED means independent verification passed and
// is distinct from SUCCEEDED; test/simulated evidence can never promote
// to VERIFIED or SUCCEEDED; production SUCCEEDED requires verified
// evidence; insufficient evidence is UNKNOWN; PENDING never auto-promotes
// to SUCCEEDED (PENDING -> VERIFIED -> SUCCEEDED, each step explicit and
// gated). Unimplemented is not operational.
const QPS_TRUTH_STANDARD = "QPS-TRUTH-001";
const QPS_TRUTH_INVARIANT = "SIMULATED is test-only and never a real payment or success; " +
  "VERIFIED is independent verification passed, distinct from SUCCEEDED; " +
  "simulated/test evidence cannot promote to VERIFIED or SUCCEEDED; production " +
  "SUCCEEDED requires verified evidence; insufficient evidence is UNKNOWN; " +
  "PENDING never auto-promotes to SUCCEEDED; unimplemented is not operational.";
const OUTCOME_STATUSES = ["REQUESTED", "RUNNING", "PENDING", "SIMULATED",
  "VERIFIED", "SUCCEEDED", "FAILED", "UNKNOWN"];
const OUTCOME_MODES = ["test", "production"];
const SETTLEMENT_STATES = ["pending", "failed", "disputed", "unknown",
  "settled", "not_applicable"];
const OUTCOME_TRANSITIONS = {
  REQUESTED: ["RUNNING", "PENDING", "SIMULATED", "FAILED", "UNKNOWN"],
  RUNNING: ["PENDING", "SIMULATED", "VERIFIED", "FAILED", "UNKNOWN"],
  PENDING: ["RUNNING", "SIMULATED", "VERIFIED", "FAILED", "UNKNOWN"],
  UNKNOWN: ["PENDING", "SIMULATED", "VERIFIED", "FAILED"],
  VERIFIED: ["SUCCEEDED", "FAILED", "UNKNOWN"],
  SIMULATED: [],
  SUCCEEDED: [],
  FAILED: [],
};
const OUTCOME_STAGES = ["G", "V", "H", "E"];
function canonicalJson(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canonicalJson).join(",") + "]";
  return "{" + Object.keys(v).sort()
    .map((k) => JSON.stringify(k) + ":" + canonicalJson(v[k])).join(",") + "}";
}
function redactOutcomeValue(v) {
  if (typeof v === "string") return sanitizeAuditText(v);
  if (Array.isArray(v)) return v.slice(0, 50).map(redactOutcomeValue);
  if (v && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).slice(0, 50)) out[k] = redactOutcomeValue(v[k]);
    return out;
  }
  return v;
}
function cleanOutcomeText(v, max = 160) {
  return sanitizeAuditText(String(v ?? "")).slice(0, max);
}
const _outcomeReadyByDb = new WeakMap();
async function ensureOutcomeTables(env) {
  if (!env.DB) return false;
  if (_outcomeReadyByDb.has(env.DB)) return _outcomeReadyByDb.get(env.DB);
  const ready = (async () => {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS outcome_evidence (
        id TEXT PRIMARY KEY, operation TEXT NOT NULL, execution_id TEXT,
        status TEXT NOT NULL, stage TEXT, authority TEXT NOT NULL,
        verification_json TEXT, response_sha256 TEXT, failure_reason TEXT,
        evidence_sha256 TEXT NOT NULL, prev_hash TEXT,
        mode TEXT NOT NULL DEFAULT 'production', initiator TEXT,
        authorization TEXT, discrepancy TEXT,
        settlement_status TEXT NOT NULL DEFAULT 'not_applicable',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE INDEX IF NOT EXISTS idx_outcome_status ON outcome_evidence(status, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_outcome_execution ON outcome_evidence(execution_id)`,
      `CREATE INDEX IF NOT EXISTS idx_outcome_authority ON outcome_evidence(authority, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS outcome_evidence_events (
        id TEXT PRIMARY KEY, outcome_id TEXT NOT NULL, operation TEXT NOT NULL,
        execution_id TEXT, status TEXT NOT NULL, stage TEXT, authority TEXT NOT NULL,
        verification_json TEXT, response_sha256 TEXT, failure_reason TEXT,
        evidence_sha256 TEXT NOT NULL, prev_hash TEXT,
        mode TEXT NOT NULL DEFAULT 'production', initiator TEXT,
        authorization TEXT, discrepancy TEXT,
        settlement_status TEXT NOT NULL DEFAULT 'not_applicable',
        created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE INDEX IF NOT EXISTS idx_outcome_events_outcome ON outcome_evidence_events(outcome_id, created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_outcome_events_chain ON outcome_evidence_events(created_at)`,
    ];
    for (const sql of stmts) { try { await env.DB.prepare(sql).run(); } catch {} }
    // QPS-TRUTH-001 migration for pre-existing live tables (idempotent).
    for (const table of ["outcome_evidence", "outcome_evidence_events"])
      for (const col of ["mode TEXT NOT NULL DEFAULT 'production'", "initiator TEXT",
          "authorization TEXT", "discrepancy TEXT",
          "settlement_status TEXT NOT NULL DEFAULT 'not_applicable'"])
        try { await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${col}`).run(); }
        catch {}
    return true;
  })();
  _outcomeReadyByDb.set(env.DB, ready);
  return ready;
}
function normalizeOutcomeMode(v, fallback = "production") {
  return OUTCOME_MODES.includes(v) ? v : (v === "unknown" ? "unknown" : fallback);
}
function normalizeSettlement(v, fallback = "not_applicable") {
  return SETTLEMENT_STATES.includes(v) ? v : fallback;
}
function outcomeEvidenceField(v) {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "object") return redactOutcomeValue(v);
  return cleanOutcomeText(v, 300);
}
function outcomeDiscrepancy(o) {
  const v = o.verification || {};
  const explicit = o.discrepancy ?? v.discrepancy;
  if (explicit && explicit !== "none" && explicit !== false)
    return typeof explicit === "string" ? explicit : "discrepancy_recorded";
  if (v.partial_failure === true || v.partial === true)
    return "partial_failure";
  if (Number.isFinite(Number(v.ok_count)) && Number.isFinite(Number(v.node_count)) &&
      Number(v.node_count) > 0 && Number(v.ok_count) < Number(v.node_count))
    return "partial_failure: " + v.ok_count + "/" + v.node_count + " nodes ok";
  if (o.settlement_status === "disputed") return "settlement_disputed";
  return null;
}
// QPS-TRUTH-001 gate for SIMULATED / VERIFIED / SUCCEEDED claims.
function outcomeTruthGate(o) {
  const mode = normalizeOutcomeMode(o.mode, "unknown");
  const discrepancy = outcomeDiscrepancy(o);
  if (o.status === "SIMULATED") {
    if (mode !== "test")
      return { ok: false, reason: "SIMULATED is test-only; mode must be test, not " + mode };
    if (o.settlement_status === "settled")
      return { ok: false, reason: "simulated evidence can never claim settled payment" };
    return { ok: true };
  }
  if (o.status !== "VERIFIED" && o.status !== "SUCCEEDED") return { ok: true };
  if (mode !== "production")
    return { ok: false, reason: "simulated/test evidence cannot promote to " +
      o.status + "; production mode with verified evidence is required" };
  if (!o.execution_id) return { ok: false, reason: "execution_id required" };
  if (!o.authority) return { ok: false, reason: "responsible authority required" };
  if (!o.initiator) return { ok: false, reason: "authenticated initiator required" };
  if (!o.authorization) return { ok: false, reason: "authorization evidence required" };
  if (discrepancy)
    return { ok: false, reason: "unresolved discrepancy: " + discrepancy };
  if (o.settlement_status === "failed" || o.settlement_status === "disputed")
    return { ok: false, reason: "settlement is " + o.settlement_status +
      ", not success" };
  if (o.status === "SUCCEEDED" && /(^|\.)(payment|settlement)(\.|$)/.test(o.operation || "") &&
      o.settlement_status !== "settled")
    return { ok: false, reason: "payment/settlement SUCCEEDED requires " +
      "settlement_status settled with verified evidence, not " +
      (o.settlement_status || "unknown") };
  const v = o.verification;
  if (!v || v.valid !== true)
    return { ok: false, reason: "independent verification with valid === true required; HTTP 200 alone never suffices" };
  if (v.independent !== true)
    return { ok: false, reason: "verification must be independent of the executor" };
  if (typeof v.method !== "string" || !v.method.trim())
    return { ok: false, reason: "verification method required" };
  if (v.checked_at) {
    const t = Date.parse(v.checked_at);
    if (!Number.isFinite(t) || Date.now() - t > 15 * 60000 || t - Date.now() > 5 * 60000)
      return { ok: false, reason: "stale verification evidence (checked_at outside 15-minute freshness window)" };
  }
  return { ok: true };
}
function outcomeSucceededGate(o) { return outcomeTruthGate(o); }
async function outcomeEvidenceHash(fields) {
  return sha256Hex(canonicalJson(fields));
}
async function recordOutcome(env, opts) {
  let status = OUTCOME_STATUSES.includes(opts.status) ? opts.status : "UNKNOWN";
  const operation = cleanOutcomeText(opts.operation || "unknown.operation", 80);
  const executionId = opts.execution_id ? cleanOutcomeText(opts.execution_id, 160) : null;
  const authority = cleanOutcomeText(opts.authority || "", 120);
  const initiator = cleanOutcomeText(opts.initiator || authority, 120) || null;
  const authorization = outcomeEvidenceField(opts.authorization);
  const mode = opts.simulated === true ? "test"
    : normalizeOutcomeMode(opts.mode, "production");
  const settlementStatus = normalizeSettlement(opts.settlement_status,
    mode === "test" ? "unknown" : "not_applicable");
  const stage = OUTCOME_STAGES.includes(opts.stage) ? opts.stage : null;
  const verification = opts.verification && typeof opts.verification === "object"
    ? redactOutcomeValue(opts.verification) : null;
  let discrepancy = outcomeEvidenceField(opts.discrepancy ??
    (verification && verification.discrepancy));
  let failureReason = opts.failure_reason ? cleanOutcomeText(opts.failure_reason, 300) : null;
  const derivedDiscrepancy = outcomeDiscrepancy(
    { verification, discrepancy, settlement_status: settlementStatus });
  if (derivedDiscrepancy && !discrepancy) discrepancy = derivedDiscrepancy;
  const gate = outcomeTruthGate({ status, mode, operation, execution_id: executionId,
    authority, initiator, authorization, verification, discrepancy,
    settlement_status: settlementStatus });
  if (!gate.ok) {
    // Never authenticate our own success by announcing it. A simulated/test
    // claim of real success is recorded as SIMULATED (test only, never a
    // real payment/success); every other insufficient-evidence claim is
    // UNKNOWN. Partial failure / discrepancy can never read as success.
    const simulatedAsReal = mode === "test" &&
      (status === "SUCCEEDED" || status === "VERIFIED");
    status = simulatedAsReal ? "SIMULATED" : "UNKNOWN";
    if (!discrepancy) discrepancy = simulatedAsReal
      ? "simulated_claimed_as_real_success" : "insufficient_evidence";
    failureReason = cleanOutcomeText("qps_truth_001_claim_rejected: " + gate.reason +
      (failureReason ? "; " + failureReason : ""), 300);
  }
  const truthFields = { qps_truth_001: true, standard: QPS_TRUTH_STANDARD, mode,
    initiator, authorization, discrepancy, settlement_status: settlementStatus,
    simulated: status === "SIMULATED", real_payment: false,
    verified: status === "VERIFIED" };
  try {
    if (!env.DB) return { recorded: false, status, operation,
      execution_id: executionId, ...truthFields,
      reason: "outcome_ledger_unconfigured" };
    await ensureOutcomeTables(env);
    const responseHash = opts.response !== undefined
      ? await sha256Hex(canonicalJson(redactOutcomeValue(opts.response)))
      : (opts.response_sha256 || null);
    const prevRow = await env.DB.prepare(
      "SELECT evidence_sha256 FROM outcome_evidence_events ORDER BY created_at DESC, rowid DESC LIMIT 1"
    ).first().catch(() => null);
    const prevHash = prevRow && prevRow.evidence_sha256 ? prevRow.evidence_sha256 : "GENESIS";
    const timestamp = new Date().toISOString();
    const evidenceHash = await outcomeEvidenceHash({
      standard: QPS_TRUTH_STANDARD, operation, execution_id: executionId, status,
      stage, authority, mode, initiator, authorization, discrepancy,
      settlement_status: settlementStatus, verification,
      response_sha256: responseHash, failure_reason: failureReason,
      timestamp, prev_hash: prevHash });
    const id = "outcome_" + (await sha256Hex(operation + "|" + (executionId || "") +
      "|" + timestamp + "|" + Math.random())).slice(0, 24);
    const authJson = authorization && typeof authorization === "object"
      ? JSON.stringify(authorization) : authorization;
    const discJson = discrepancy && typeof discrepancy === "object"
      ? JSON.stringify(discrepancy) : discrepancy;
    await env.DB.prepare(
      `INSERT INTO outcome_evidence (id, operation, execution_id, status, stage,
        authority, verification_json, response_sha256, failure_reason,
        evidence_sha256, prev_hash, mode, initiator, authorization, discrepancy,
        settlement_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(id, operation, executionId, status, stage, authority,
      verification ? JSON.stringify(verification) : null, responseHash,
      failureReason, evidenceHash, prevHash, mode, initiator, authJson, discJson,
      settlementStatus).run();
    await env.DB.prepare(
      `INSERT INTO outcome_evidence_events (id, outcome_id, operation, execution_id,
        status, stage, authority, verification_json, response_sha256, failure_reason,
        evidence_sha256, prev_hash, mode, initiator, authorization, discrepancy,
        settlement_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind("oev_" + evidenceHash.slice(0, 24), id, operation, executionId, status, stage,
      authority, verification ? JSON.stringify(verification) : null, responseHash,
      failureReason, evidenceHash, prevHash, mode, initiator, authJson, discJson,
      settlementStatus).run().catch(() => {});
    return { recorded: true, id, operation, execution_id: executionId, status,
      stage, authority, verification, response_sha256: responseHash,
      failure_reason: failureReason, evidence_sha256: evidenceHash,
      prev_hash: prevHash, ...truthFields };
  } catch {
    return { recorded: false, status: "UNKNOWN", operation,
      execution_id: executionId, ...truthFields,
      reason: "outcome_ledger_unavailable" };
  }
}
function parseOutcomeField(v) {
  if (typeof v !== "string") return v ?? null;
  try { return JSON.parse(v); } catch { return v; }
}
function outcomeRowPublic(row) {
  let verification = null;
  try { verification = row.verification_json ? JSON.parse(row.verification_json) : null; } catch {}
  const mode = normalizeOutcomeMode(row.mode, "unknown");
  return { id: row.id, operation: row.operation, execution_id: row.execution_id,
    status: row.status, stage: row.stage, authority: row.authority,
    qps_truth_001: true, standard: QPS_TRUTH_STANDARD, mode,
    initiator: row.initiator || null,
    authorization: parseOutcomeField(row.authorization),
    discrepancy: parseOutcomeField(row.discrepancy),
    settlement_status: normalizeSettlement(row.settlement_status, "unknown"),
    simulated: row.status === "SIMULATED", real_payment: false,
    verified: row.status === "VERIFIED",
    verification, response_sha256: row.response_sha256,
    failure_reason: row.failure_reason, evidence_sha256: row.evidence_sha256,
    prev_hash: row.prev_hash, created_at: row.created_at, updated_at: row.updated_at };
}
async function outcomeStatus(req, env) {
  const counts = {};
  for (const s of OUTCOME_STATUSES) counts[s] = 0;
  if (env.DB) {
    try {
      await ensureOutcomeTables(env);
      const r = await env.DB.prepare(
        "SELECT status, COUNT(*) AS n FROM outcome_evidence GROUP BY status").all();
      for (const row of (r.results || []))
        if (row.status in counts) counts[row.status] = Number(row.n) || 0;
    } catch {}
  }
  return json(req, { outcome_evidence: true, qps_truth_001: true,
    standard: QPS_TRUTH_STANDARD, invariant: QPS_TRUTH_INVARIANT, counts,
    modes: OUTCOME_MODES, settlement_states: SETTLEMENT_STATES,
    statuses: { REQUESTED: "operation requested", RUNNING: "execution initiated",
      PENDING: "awaiting external confirmation; never auto-promotes to SUCCEEDED",
      SIMULATED: "test only; never a real payment or success",
      VERIFIED: "independent verification passed; distinct from SUCCEEDED",
      SUCCEEDED: "production postconditions independently verified",
      FAILED: "execution or verification failed",
      UNKNOWN: "outcome cannot be established; insufficient evidence lands here" },
    stages: { G: "generation", V: "verification", H: "human authority", E: "execution" },
    rule: QPS_TRUTH_INVARIANT + " Generation does not imply verification; " +
      "verification does not imply execution. VERIFIED and SUCCEEDED require " +
      "execution_id, responsible authority, authenticated initiator, authorization, " +
      "no unresolved discrepancy, and independent postcondition verification with " +
      "valid === true. HTTP 200 alone never suffices. Terminal states cannot " +
      "be overwritten.",
    note: "Aggregate counts only; no operations, actors, or execution identifiers." });
}
async function outcomeCreate(req, env) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const operation = body && typeof body.operation === "string" ? body.operation.trim() : "";
  if (!/^[A-Za-z0-9._-]{3,80}$/.test(operation))
    return json(req, { error: "operation (3-80 chars: letters, digits, . _ -) is required" }, 400);
  if (body.mode !== undefined && !OUTCOME_MODES.includes(body.mode))
    return json(req, { error: "mode must be test or production" }, 400);
  if (body.settlement_status !== undefined &&
      !SETTLEMENT_STATES.includes(body.settlement_status))
    return json(req, { error: "settlement_status must be one of " +
      SETTLEMENT_STATES.join(", ") }, 400);
  // Authenticated initiator is taken from the credential, never the claim.
  const discrepancy = body.initiator && body.initiator !== auth.actor
    ? "initiator_claim_mismatch" : (body.discrepancy ?? null);
  // Intended is not verified: creation always records REQUESTED, whatever
  // status the caller claims (including SUCCEEDED or SIMULATED).
  const outcome = await recordOutcome(env, { operation, status: "REQUESTED",
    mode: body.mode || "production",
    execution_id: body.execution_id || null, authority: auth.actor,
    initiator: auth.actor,
    authorization: body.authorization ??
      { authenticated: true, actor: auth.actor, scope: "outcome.create" },
    discrepancy, settlement_status: body.settlement_status,
    stage: OUTCOME_STAGES.includes(body.stage) ? body.stage : "G",
    verification: null, response: body.request ?? null });
  if (!outcome.recorded)
    return json(req, { error: "outcome ledger unavailable", outcome }, 503);
  return json(req, { outcome,
    note: "Recorded as REQUESTED (" + outcome.mode + " mode). Advance via " +
      "POST /api/outcomes/<id>/transition; PENDING never auto-promotes — " +
      "VERIFIED (independent verification) must precede SUCCEEDED, and " +
      "test mode can only terminate as SIMULATED." }, 201);
}
async function outcomeGet(req, env, id) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  if (!env.DB) return json(req, { error: "outcome ledger unavailable" }, 503);
  await ensureOutcomeTables(env);
  const row = await env.DB.prepare("SELECT * FROM outcome_evidence WHERE id = ?")
    .bind(String(id || "").slice(0, 80)).first().catch(() => null);
  if (!row || (!auth.human_admin && row.authority !== auth.actor))
    return json(req, { error: "not found" }, 404);
  const ev = await env.DB.prepare(
    `SELECT status, stage, mode, settlement_status, discrepancy,
     evidence_sha256, prev_hash, failure_reason, created_at
     FROM outcome_evidence_events WHERE outcome_id = ? ORDER BY created_at ASC, rowid ASC LIMIT 100`
  ).bind(row.id).all().catch(() => ({ results: [] }));
  return json(req, { outcome: outcomeRowPublic(row), history: ev.results || [] });
}
async function outcomeTransition(req, env, id) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  if (!env.DB) return json(req, { error: "outcome ledger unavailable" }, 503);
  const body = await req.json().catch(() => null);
  const next = body && OUTCOME_STATUSES.includes(body.status) ? body.status : null;
  if (!next) return json(req, { error: "status must be one of " + OUTCOME_STATUSES.join(", ") }, 400);
  await ensureOutcomeTables(env);
  const row = await env.DB.prepare("SELECT * FROM outcome_evidence WHERE id = ?")
    .bind(String(id || "").slice(0, 80)).first().catch(() => null);
  if (!row || (!auth.human_admin && row.authority !== auth.actor))
    return json(req, { error: "not found" }, 404);
  // Stale-status guard: a caller acting on an outdated view cannot move it.
  const expected = body.expected_status || body.if_match_status;
  if (expected && expected !== row.status)
    return json(req, { error: "stale_status: expected " + expected +
      " but current status is " + row.status, status: row.status }, 409);
  if (!OUTCOME_TRANSITIONS[row.status].includes(next))
    return json(req, { error: "transition " + row.status + " -> " + next +
      " is not allowed; terminal and stale states cannot be overwritten, " +
      "SIMULATED can never promote, and PENDING never auto-promotes to SUCCEEDED",
      status: row.status }, 409);
  const mode = normalizeOutcomeMode(row.mode, "unknown");
  if (body.mode !== undefined && body.mode !== mode)
    return json(req, { error: "mode_mismatch: outcome mode is immutable (" +
      mode + "); test evidence cannot be relabeled production",
      status: row.status }, 422);
  if (body.settlement_status !== undefined &&
      !SETTLEMENT_STATES.includes(body.settlement_status))
    return json(req, { error: "settlement_status must be one of " +
      SETTLEMENT_STATES.join(", ") }, 400);
  const executionId = body.execution_id ? cleanOutcomeText(body.execution_id, 160)
    : row.execution_id;
  // VERIFIED -> SUCCEEDED may rely on the verification already on record;
  // any fresh claim must still pass the full gate.
  let priorVerification = null;
  try { priorVerification = row.verification_json
    ? JSON.parse(row.verification_json) : null; } catch {}
  const verification = body.verification && typeof body.verification === "object"
    ? redactOutcomeValue(body.verification)
    : (row.status === "VERIFIED" && next === "SUCCEEDED" ? priorVerification : null);
  const initiator = row.initiator || row.authority;
  const authorization = body.authorization !== undefined
    ? outcomeEvidenceField(body.authorization)
    : parseOutcomeField(row.authorization);
  let discrepancy = body.discrepancy !== undefined
    ? outcomeEvidenceField(body.discrepancy)
    : parseOutcomeField(row.discrepancy);
  const derived = outcomeDiscrepancy({ verification, discrepancy,
    settlement_status: body.settlement_status });
  if (derived && !discrepancy) discrepancy = derived;
  const settlementStatus = body.settlement_status !== undefined
    ? body.settlement_status
    : normalizeSettlement(row.settlement_status, "unknown");
  const gate = outcomeTruthGate({ status: next, mode, operation: row.operation,
    execution_id: executionId, authority: row.authority, initiator,
    authorization, verification, discrepancy,
    settlement_status: settlementStatus });
  if (!gate.ok)
    return json(req, { error: "outcome_unverified: " + gate.reason,
      qps_truth_001: true, status: row.status }, 422);
  const stage = OUTCOME_STAGES.includes(body.stage) ? body.stage : row.stage;
  const failureReason = body.failure_reason
    ? cleanOutcomeText(body.failure_reason, 300) : row.failure_reason;
  const responseHash = body.response !== undefined
    ? await sha256Hex(canonicalJson(redactOutcomeValue(body.response)))
    : row.response_sha256;
  const timestamp = new Date().toISOString();
  const prevEvidence = row.evidence_sha256;
  const evidenceHash = await outcomeEvidenceHash({
    standard: QPS_TRUTH_STANDARD, operation: row.operation,
    execution_id: executionId, status: next, stage, authority: row.authority,
    mode, initiator, authorization, discrepancy,
    settlement_status: settlementStatus, verification,
    response_sha256: responseHash, failure_reason: failureReason,
    timestamp, prev_hash: prevEvidence });
  const authJson = authorization && typeof authorization === "object"
    ? JSON.stringify(authorization) : authorization;
  const discJson = discrepancy && typeof discrepancy === "object"
    ? JSON.stringify(discrepancy) : discrepancy;
  await env.DB.prepare(
    `UPDATE outcome_evidence SET status = ?, stage = ?, execution_id = ?,
      verification_json = ?, response_sha256 = ?, failure_reason = ?,
      evidence_sha256 = ?, prev_hash = ?, mode = ?, initiator = ?,
      authorization = ?, discrepancy = ?, settlement_status = ?,
      updated_at = datetime('now') WHERE id = ?`
  ).bind(next, stage, executionId, verification ? JSON.stringify(verification) : null,
    responseHash, failureReason, evidenceHash, prevEvidence, mode, initiator,
    authJson, discJson, settlementStatus, row.id).run();
  await env.DB.prepare(
    `INSERT INTO outcome_evidence_events (id, outcome_id, operation, execution_id,
      status, stage, authority, verification_json, response_sha256, failure_reason,
      evidence_sha256, prev_hash, mode, initiator, authorization, discrepancy,
      settlement_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind("oev_" + evidenceHash.slice(0, 24), row.id, row.operation, executionId, next,
    stage, row.authority, verification ? JSON.stringify(verification) : null,
    responseHash, failureReason, evidenceHash, prevEvidence, mode, initiator,
    authJson, discJson, settlementStatus).run().catch(() => {});
  await audit(env, auth.actor, "outcome.transition",
    "operation=" + row.operation + " " + row.status + "->" + next +
    " mode=" + mode + " settlement=" + settlementStatus);
  const updated = await env.DB.prepare("SELECT * FROM outcome_evidence WHERE id = ?")
    .bind(row.id).first().catch(() => null);
  return json(req, { outcome: updated ? outcomeRowPublic(updated)
    : { id: row.id, status: next, evidence_sha256: evidenceHash } });
}
async function adminOutcomes(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  if (!env.DB) return json(req, { error: "outcome ledger unavailable" }, 503);
  await ensureOutcomeTables(env);
  const status = OUTCOME_STATUSES.includes(url.searchParams.get("status"))
    ? url.searchParams.get("status") : null;
  const mode = OUTCOME_MODES.includes(url.searchParams.get("mode"))
    ? url.searchParams.get("mode") : null;
  const r = status
    ? await env.DB.prepare(`SELECT * FROM outcome_evidence WHERE status = ?
        ORDER BY created_at DESC LIMIT 100`).bind(status).all().catch(() => ({ results: [] }))
    : await env.DB.prepare(`SELECT * FROM outcome_evidence
        ORDER BY created_at DESC LIMIT 100`).all().catch(() => ({ results: [] }));
  const outcomes = (r.results || []).map(outcomeRowPublic)
    .filter((o) => !mode || o.mode === mode);
  return json(req, { outcomes, status, mode, qps_truth_001: true,
    standard: QPS_TRUTH_STANDARD });
}

// ---- Metered execution + creator ownership (Dec 13, 2026) ----
// Cory is paid for infrastructure, audit rails, and metered executions;
// creators keep ownership/control of content and their own money (Atlas
// never holds creator money). Governed executions are accounted in
// usage_events at the published api_run price ($0.25/run) as
// metered_unbilled until settled via credit pack / invoice / Stripe split
// — accounting, never fake collected revenue (payment_taken stays false).
// Audit-rail reads (verify / proof-pack / manifest / self-check) are
// counted in daily aggregate counters, included at no unit charge.
// Metering never breaks the governed action: failures report
// metering_unavailable instead of throwing. x402 stays gated off.
const GOVERNED_RUN_CENTS = 25;
const _usageReadyByDb = new WeakMap();
async function ensureUsageTables(env) {
  if (!env.DB) return false;
  if (_usageReadyByDb.has(env.DB)) return _usageReadyByDb.get(env.DB);
  const ready = (async () => {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS usage_events (
        id TEXT PRIMARY KEY, actor TEXT NOT NULL, offer_id TEXT NOT NULL,
        unit TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1,
        unit_price_cents INTEGER NOT NULL DEFAULT 0,
        amount_cents INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'metered_unbilled',
        idempotency_key TEXT UNIQUE, quote_id TEXT, ref_id TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE INDEX IF NOT EXISTS idx_usage_actor ON usage_events(actor, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_usage_offer ON usage_events(offer_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS usage_counters (
        day TEXT NOT NULL, offer_id TEXT NOT NULL, actor_kind TEXT NOT NULL,
        n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, offer_id, actor_kind))`,
      `CREATE TABLE IF NOT EXISTS monetization_quotes (
        id TEXT PRIMARY KEY, actor TEXT NOT NULL, lines_json TEXT NOT NULL,
        total_cents INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'USD',
        status TEXT NOT NULL DEFAULT 'quoted', idempotency_key TEXT UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT)`,
      `CREATE TABLE IF NOT EXISTS monetization_leads (
        id TEXT PRIMARY KEY, offer_id TEXT NOT NULL, email TEXT NOT NULL,
        name TEXT, company TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `ALTER TABLE monetization_leads ADD COLUMN quote_id TEXT`,
      `CREATE TABLE IF NOT EXISTS creator_controls (
        user_id TEXT PRIMARY KEY,
        discoverable INTEGER NOT NULL DEFAULT 1,
        allow_tips INTEGER NOT NULL DEFAULT 1,
        allow_subscriptions INTEGER NOT NULL DEFAULT 1,
        allow_collab_invites INTEGER NOT NULL DEFAULT 1,
        seal_by_default INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    ];
    for (const sql of stmts) { try { await env.DB.prepare(sql).run(); } catch {} }
    return true;
  })();
  _usageReadyByDb.set(env.DB, ready);
  return ready;
}
function idempotencyKey(req, body) {
  const raw = (req && req.headers.get("Idempotency-Key")) ||
    (body && typeof body.idempotency_key === "string" ? body.idempotency_key : "");
  if (!raw) return { key: null, invalid: false };
  const key = String(raw).trim();
  return /^[A-Za-z0-9._:-]{8,128}$/.test(key)
    ? { key, invalid: false } : { key: null, invalid: true };
}
// QPS-TRUTH-001 settlement mapping: metered accounting is pending, never
// collected revenue; only verified settlement reads settled.
function settlementStatusForUsage(status) {
  if (status === "metered_unbilled" || status === "fee_via_stripe_split" ||
      status === "quoted") return "pending";
  if (status === "settled" || status === "paid") return "settled";
  if (status === "failed") return "failed";
  if (status === "disputed") return "disputed";
  return "unknown";
}
async function meterUsage(env, opts) {
  const metered = meteredAmountCents(opts.quantity, opts.unit_price_cents);
  const quantity = metered.quantity, unitPrice = metered.unit_price_cents;
  const amount = metered.amount_cents;
  const out = { offer_id: opts.offer_id, unit: opts.unit, quantity,
    unit_price_cents: unitPrice, amount_cents: amount,
    status: opts.status || "metered_unbilled", duplicate: false,
    payment_taken: false, qps_truth_001: true, mode: "production",
    simulated: false,
    settlement_status: settlementStatusForUsage(opts.status || "metered_unbilled"),
    settle_via: "API credit pack, Stripe invoice/link, or Connect split — Atlas never holds creator money" };
  try {
    await ensureUsageTables(env);
    const scoped = opts.idempotency_key
      ? (opts.global_key ? String(opts.idempotency_key)
         : opts.actor + "|" + opts.offer_id + "|" + opts.idempotency_key).slice(0, 240)
      : null;
    const id = "use_" + (await sha256Hex((scoped || (opts.actor + "|" + opts.offer_id +
      "|" + Date.now() + "|" + Math.random())))).slice(0, 32);
    const res = await env.DB.prepare(
      `INSERT OR IGNORE INTO usage_events
       (id, actor, offer_id, unit, quantity, unit_price_cents, amount_cents,
        status, idempotency_key, quote_id, ref_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, String(opts.actor).slice(0, 120), opts.offer_id, opts.unit,
        quantity, unitPrice, amount, out.status, scoped,
        opts.quote_id || null, opts.ref_id ? String(opts.ref_id).slice(0, 120) : null).run();
    const changed = res && res.meta ? Number(res.meta.changes || 0) : 1;
    if (scoped && changed === 0) {
      out.duplicate = true; out.status = "duplicate_no_charge"; out.amount_cents = 0;
      out.settlement_status = "unknown";
    }
    out.usage_id = id;
  } catch { out.status = "metering_unavailable"; out.settlement_status = "unknown"; }
  return out;
}
async function countAuditRail(env, req, offerId) {
  try {
    await ensureUsageTables(env);
    const kind = req && req.headers.get("Authorization") ? "authenticated" : "public";
    await env.DB.prepare(
      `INSERT INTO usage_counters (day, offer_id, actor_kind, n)
       VALUES (date('now'), ?, ?, 1)
       ON CONFLICT(day, offer_id, actor_kind) DO UPDATE SET n = n + 1`)
      .bind(offerId, kind).run();
  } catch {}
}
async function usageSummary(env, actor) {
  await ensureUsageTables(env);
  const where = actor ? "WHERE actor = ?" : "";
  const binds = actor ? [actor] : [];
  const q = async (sql, ...b) => {
    try { const r = await env.DB.prepare(sql).bind(...b).all(); return r.results || []; }
    catch { return []; }
  };
  const byOffer = await q(
    `SELECT offer_id, unit, COUNT(*) AS events, SUM(quantity) AS quantity,
       SUM(amount_cents) AS amount_cents,
       SUM(CASE WHEN date(created_at) = date('now') THEN amount_cents ELSE 0 END) AS amount_today_cents,
       SUM(CASE WHEN created_at >= datetime('now','-30 days') THEN amount_cents ELSE 0 END) AS amount_30d_cents
     FROM usage_events ${where} GROUP BY offer_id, unit ORDER BY amount_cents DESC`, ...binds);
  const recent = await q(
    `SELECT id, actor, offer_id, unit, quantity, unit_price_cents, amount_cents,
       status, quote_id, ref_id, created_at FROM usage_events ${where}
     ORDER BY created_at DESC LIMIT 50`, ...binds);
  const counters = await q(
    `SELECT offer_id, actor_kind, SUM(n) AS n_30d,
       SUM(CASE WHEN day = date('now') THEN n ELSE 0 END) AS n_today
     FROM usage_counters WHERE day >= date('now','-30 days')
     GROUP BY offer_id, actor_kind ORDER BY n_30d DESC`);
  const byStatus = await q(
    `SELECT status, COUNT(*) AS events, SUM(amount_cents) AS amount_cents
     FROM usage_events ${where} GROUP BY status`, ...binds);
  const settlement = {};
  for (const st of ["pending", "failed", "disputed", "unknown", "settled"])
    settlement[st] = { events: 0, amount_cents: 0 };
  for (const r of byStatus) {
    const k = settlementStatusForUsage(r.status);
    settlement[k].events += Number(r.events || 0);
    settlement[k].amount_cents += Number(r.amount_cents || 0);
  }
  const total = byOffer.reduce((a, r) => a + Number(r.amount_cents || 0), 0);
  const events = byOffer.reduce((a, r) => a + Number(r.events || 0), 0);
  return { actor: actor || "all", currency: "USD", events,
    qps_truth_001: true, settlement_states: SETTLEMENT_STATES, settlement,
    metered_amount_cents: total, by_offer: byOffer,
    recent: recent.map((r) => ({ ...r,
      settlement_status: settlementStatusForUsage(r.status) })),
    audit_rail_counters_30d: counters,
    note: "Metered accounting for credit-pack/invoice reconciliation. payment_taken is false here; metered_unbilled is settlement pending, not collected revenue; failed/disputed/unknown are distinguished and never read as settled. Processors settle money, Atlas never holds creator money." };
}
async function myUsage(req, env) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  return json(req, { usage: await usageSummary(env, auth.actor),
    governed_run_price_cents: GOVERNED_RUN_CENTS,
    buy_runs: MONETIZATION_CATALOG.filter((o) => o.id.startsWith("api_pack"))
      .map((o) => ({ id: o.id, price_usd: o.price_usd, unit: o.unit, checkout_url: o.checkout_url })) });
}
async function adminUsage(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const actor = url.searchParams.get("actor");
  const summary = await usageSummary(env, actor || null);
  let byActor = [];
  if (!actor) {
    try {
      const r = await env.DB.prepare(
        `SELECT actor, COUNT(*) AS events, SUM(amount_cents) AS amount_cents,
           MAX(created_at) AS last_at FROM usage_events
         GROUP BY actor ORDER BY amount_cents DESC LIMIT 50`).all();
      byActor = r.results || [];
    } catch {}
  }
  return json(req, { usage: summary, by_actor: byActor });
}
const CONTROL_FIELDS = ["discoverable", "allow_tips", "allow_subscriptions",
  "allow_collab_invites", "seal_by_default"];
async function creatorControlRow(env, userId) {
  try {
    await ensureUsageTables(env);
    const row = await env.DB.prepare(
      "SELECT * FROM creator_controls WHERE user_id = ?").bind(userId).first();
    return row && row.user_id === userId ? row : null;
  } catch { return null; }
}
async function creatorControlAllowed(env, userId, field) {
  const row = await creatorControlRow(env, userId);
  if (!row || row[field] === undefined || row[field] === null) return true;
  return Number(row[field]) !== 0;
}
async function controlPayload(env, user) {
  const row = await creatorControlRow(env, user.id);
  const u = await env.DB.prepare(
    "SELECT profile_private, search_opt_in, dms_from_strangers FROM users WHERE id = ?")
    .bind(user.id).first().catch(() => null);
  const control = { discoverable: true, allow_tips: true,
    allow_subscriptions: true, allow_collab_invites: true, seal_by_default: false };
  if (row) for (const f of CONTROL_FIELDS) control[f] = Number(row[f]) !== 0;
  control.profile_private = Boolean(u && u.profile_private);
  control.search_opt_in = !u || u.search_opt_in === null || u.search_opt_in === undefined
    ? true : Boolean(u.search_opt_in);
  control.dms_from_strangers = !u || u.dms_from_strangers === null ||
    u.dms_from_strangers === undefined ? true : Boolean(u.dms_from_strangers);
  control.effective_discoverable = control.discoverable &&
    control.search_opt_in && !control.profile_private;
  control.ownership = "Your content and credit stay yours (SAEL). Atlas never holds creator money; payout links and Connect pay you directly with the platform cut by the processor.";
  return control;
}
async function myControl(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (req.method === "GET") return json(req, { control: await controlPayload(env, user) });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "body required" }, 400);
  await ensureUsageTables(env);
  if (user.is_teen && (body.search_opt_in || body.dms_from_strangers ||
      (body.profile_private !== undefined && !body.profile_private) || body.discoverable || body.allow_tips || body.allow_subscriptions))
    return json(req,{error:"Teen protection settings cannot be disabled"},403);
  const current = await controlPayload(env, user);
  const next = {};
  for (const f of CONTROL_FIELDS)
    next[f] = body[f] === undefined ? (current[f] ? 1 : 0) : (body[f] ? 1 : 0);
  const changed = CONTROL_FIELDS.filter((f) => body[f] !== undefined);
  if (changed.length) {
    await env.DB.prepare(
      `INSERT INTO creator_controls (user_id, discoverable, allow_tips,
         allow_subscriptions, allow_collab_invites, seal_by_default, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET discoverable = excluded.discoverable,
         allow_tips = excluded.allow_tips,
         allow_subscriptions = excluded.allow_subscriptions,
         allow_collab_invites = excluded.allow_collab_invites,
         seal_by_default = excluded.seal_by_default, updated_at = datetime('now')`)
      .bind(user.id, next.discoverable, next.allow_tips, next.allow_subscriptions,
        next.allow_collab_invites, next.seal_by_default).run();
    if (body.discoverable === false)
      await env.DB.prepare("UPDATE users SET search_opt_in = 0 WHERE id = ?")
        .bind(user.id).run().catch(() => {});
  }
  const userFields = {};
  for (const f of ["profile_private", "search_opt_in", "dms_from_strangers"])
    if (body[f] !== undefined) userFields[f] = body[f] ? 1 : 0;
  if (Object.keys(userFields).length) {
    const keys = Object.keys(userFields);
    await env.DB.prepare(
      `UPDATE users SET ${keys.map((k) => k + " = ?").join(", ")} WHERE id = ?`)
      .bind(...keys.map((k) => userFields[k]), user.id).run().catch(() => {});
    changed.push(...keys);
  }
  if (!changed.length) return json(req, { error: "no control fields" }, 400);
  await audit(env, "user:" + user.id, "creator.control_updated", changed.join(","));
  return json(req, { control: await controlPayload(env, user) });
}
async function myExport(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await ensureUsageTables(env);
  const CAP = 1000;
  const truncated = {};
  const section = async (name, sql, ...binds) => {
    try {
      const r = await env.DB.prepare(sql).bind(...binds).all();
      const rows = r.results || [];
      if (rows.length > CAP) truncated[name] = true;
      return rows.slice(0, CAP);
    } catch { return []; }
  };
  const one = async (sql, ...binds) => {
    try { return await env.DB.prepare(sql).bind(...binds).first() || null; }
    catch { return null; }
  };
  const actor = "user:" + user.id;
  const data = {
    profile: await one(
      `SELECT id, email, display_name, username, bio, website_url, location,
         avatar_url, banner_url, verified_tier, profile_private, search_opt_in,
         dms_from_strangers, created_at FROM users WHERE id = ?`, user.id),
    control: await controlPayload(env, user),
    posts: await section("posts",
      "SELECT id, body, kind, created_at FROM posts WHERE author_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    stack_versions: await section("stack_versions",
      "SELECT creation_id,version,body,created_at FROM stack_versions WHERE author_id=? ORDER BY created_at DESC LIMIT 1001",user.id),
    creations: await section("creations",
      "SELECT id, kind, title, description, link_url, sealed_hash, created_at FROM creations WHERE creator_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    seals: await section("seals",
      "SELECT id, title, origin, credit, content_sha256, sealed_hash, cra_debt, cra_solvency, created_at FROM provenance_seals WHERE owner_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    creator_tiers: await section("creator_tiers",
      "SELECT id, name, price_cents, perks, active, created_at FROM creator_tiers WHERE creator_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    payout_profile: await one(
      "SELECT stripe_link, paypal_link, cashapp_tag, apple_pay_note, x_pay_handle, metamask_wallet, updated_at FROM payout_profiles WHERE user_id = ?", user.id),
    connect: await (async () => {
      const row = await one(
        "SELECT charges_enabled, payouts_enabled, details_submitted FROM connect_accounts WHERE user_id = ?", user.id);
      return row ? { connected: true, charges_enabled: Boolean(row.charges_enabled),
        payouts_enabled: Boolean(row.payouts_enabled),
        details_submitted: Boolean(row.details_submitted),
        platform_fee_percent: PLATFORM_FEE_PERCENT } : { connected: false };
    })(),
    tips_received: await section("tips_received",
      "SELECT id, tipper_id, amount_cents, status, created_at FROM tips WHERE creator_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    tips_given: await section("tips_given",
      "SELECT id, creator_id, amount_cents, status, created_at FROM tips WHERE tipper_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    subscriptions_as_creator: await section("subscriptions_as_creator",
      "SELECT id, subscriber_id, tier_id, amount_cents, status, created_at FROM creator_subscriptions WHERE creator_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    subscriptions_as_subscriber: await section("subscriptions_as_subscriber",
      "SELECT id, creator_id, tier_id, amount_cents, status, created_at FROM creator_subscriptions WHERE subscriber_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    following: await section("following",
      "SELECT followee_id, created_at FROM follows WHERE follower_id = ? LIMIT 1001", user.id),
    followers: await section("followers",
      "SELECT follower_id, created_at FROM follows WHERE followee_id = ? LIMIT 1001", user.id),
    bookmarks: await section("bookmarks",
      "SELECT post_id, collection, created_at FROM bookmarks WHERE user_id = ? LIMIT 1001", user.id),
    groups_owned: await section("groups_owned",
      "SELECT id, name, slug, description, privacy, created_at FROM groups WHERE owner_id = ? LIMIT 1001", user.id),
    collaborations: await section("collaborations",
      "SELECT id, creation_id, role, status, created_at FROM collaborators WHERE user_id = ? LIMIT 1001", user.id),
    submissions: await section("submissions",
      "SELECT id, kind, title, body, status, created_at FROM submissions WHERE submitter_id = ? ORDER BY created_at DESC LIMIT 1001", user.id),
    usage_events: await section("usage_events",
      "SELECT id, offer_id, unit, quantity, unit_price_cents, amount_cents, status, quote_id, ref_id, created_at FROM usage_events WHERE actor = ? ORDER BY created_at DESC LIMIT 1001", actor),
    quotes: await section("quotes",
      "SELECT id, lines_json, total_cents, currency, status, created_at, expires_at FROM monetization_quotes WHERE actor = ? ORDER BY created_at DESC LIMIT 1001", actor),
  };
  const counts = {};
  for (const [k, v] of Object.entries(data))
    counts[k] = Array.isArray(v) ? v.length : (v ? 1 : 0);
  const sealHashes = [
    ...data.creations.map((c) => c.sealed_hash).filter(Boolean),
    ...data.seals.map((x) => x.sealed_hash).filter(Boolean),
  ];
  const bundleHash = await sha256Hex(JSON.stringify(data));
  await audit(env, actor, "creator.export",
    "sections=" + Object.keys(data).length + " posts=" + counts.posts +
    " creations=" + counts.creations + " seals=" + counts.seals);
  return json(req, {
    export: "quickprompt.creator-export/1",
    exported_at: new Date().toISOString(),
    ownership: "Creator retains ownership and credit for their content (SAEL: credit = origin, D=0, S=1). This bundle is portability proof: take it anywhere. Atlas never held creator money; payout rails pay the creator directly.",
    manifest: { counts, truncated, seal_hashes: sealHashes,
      bundle_sha256: bundleHash,
      verify: "Recompute SHA-256 over the data object JSON; verify any seal at GET /api/verify/<id>, manifest at GET /api/provenance/<id>/manifest" },
    excluded: ["password_hash", "sessions", "totp_secret", "stripe_account_id", "other_users_private_data"],
    data,
  }, 200, { "Content-Disposition": "attachment; filename=\"quickprompt-my-export.json\"" });
}

async function health(req, env) {
  const url = new URL(req.url);
  if (url.searchParams.get("detail") === "1") {
    const admin = authenticateAdmin(req, env);
    if (!admin || !admin.ok) return json(req, { ok: false, error: "unauthorized" }, 401);
    return healthDetail(req, env);
  }
  let ok = false;
  if (env.DB) { try { await env.DB.prepare("SELECT 1").first(); ok = true; } catch { ok = false; } }
  return json(req, { ok }, ok ? 200 : 503);
}
async function healthDetail(req, env) {
  let database = "unconfigured";
  if (env.DB) {
    try {
      await env.DB.prepare("SELECT 1").first();
      database = "d1";
    } catch {
      database = "error";
    }
  }
  return json(req, {
    ok: database === "d1",
    status: database === "d1" ? "ok" : "degraded",
    database,
    stripe_enabled: Boolean(env.STRIPE_SECRET_KEY), stripe_connect_split_enabled: AUTOMATIC_SPLITS, direct_stripe_checkout_live: null, direct_stripe_checkout_links: MONETIZATION_CATALOG.filter((o) => o.checkout === "live_stripe_link" && o.checkout_url).length, sales_settled: 0,
    ai_enabled: Boolean(env.AI_PROVIDER_BASE_URL && env.AI_PROVIDER_API_KEY),
    app_env: env.APP_ENV || "production",
    governance: "deny-by-default", governed_bots: BOT_CATALOG.length, landscape_governance: true, monetization: true, monetization_offers: MONETIZATION_CATALOG.length, social_parity: true, social_features: SOCIAL_FEATURES.length, public_discovery: true, provenance_verify: true, schema_registry: true, schemas: SCHEMA_REGISTRY.length, architecture_registry: true, infrastructure_provenance: true, infrastructure_provenance_systems: INFRASTRUCTURE_PROVENANCE.systems.length, canonical_anchors: CANONICAL_ANCHORS.length, mcp_server: true, mcp_tools: MCP_TOOLS.length, proof_pack: true, provenance_manifest: true, agent_card: true, public_feeds: ["json","rss"], three_doors: ["create","govern","sell"], investor_gate: "passkey_only", assistant: true, assistant_lanes: ["guide","model_byok"], investor_roi_room: "legit_investors_only_strict_vetting", investor_presentation: true, founder_statement: true, principal_introduction: true, metered_execution: true, usage_ledger: true, quote_persistence: true, creator_export: true, creator_control: true, audit_rail_counters: true, graph_engineering: true, graph_graphs: GRAPH_CATALOG.length, graph_max_fanout: GRAPH_MAX_FANOUT, self_improving: "propose_only_human_approves", outcome_evidence: true, outcome_statuses: OUTCOME_STATUSES, qps_truth_001: true, qps_truth_standard: QPS_TRUTH_STANDARD, qps_truth_invariant: QPS_TRUTH_INVARIANT, outcome_modes: OUTCOME_MODES, settlement_states: SETTLEMENT_STATES, cra_outcome_rule: "qps_truth_001_simulated_test_only_verified_distinct_succeeded_requires_independent_postcondition_verification", x402_enabled: false, truth_prompt: true, cyber_landscape_policing: true, landscape_clue_types: LANDSCAPE_CLUE_TYPES.length, kev_adapter: true, independent_corroboration: true, referral_packet: true, truth_scorecard_dimensions: TRUTH_SCORECARD_DIMENSIONS.length, forensic_prompts: FORENSIC_PROMPTS.length, resolution_assessor: true, resolution_sources: 3, api_domain: "api.quickprompt.solutions", session_cookie: "httponly_secure_samesite_lax", turnstile_configured: Boolean(env.TURNSTILE_SECRET_KEY),
  }, database === "d1" ? 200 : 503);
}

// Human admin gate: only the ADMIN_TOKEN holder grants permissions/approvals.
// The service identity (API_TOKEN) can never grant itself anything.
function authenticateAdmin(req, env) {
  return verifyBearerToken(req, env, {
    primaryKey: "ADMIN_TOKEN",
    previousKey: "ADMIN_TOKEN_PREVIOUS",
    minLength: 32,
    actor: "human:admin",
    requireHttps: true,
  });
}

// Permission registry check: deny by default.
async function checkPermission(env, actor, model, task = "*") {
  const row = await env.DB.prepare(
    `SELECT * FROM permissions
     WHERE actor = ? AND (model = ? OR model = '*')
       AND (task = ? OR task = '*')
       AND revoked_at IS NULL
       AND (expires_at IS NULL OR expires_at > datetime('now'))
     ORDER BY (model = ?) DESC, (task = ?) DESC, created_at DESC LIMIT 1`
  ).bind(actor, model, task, model, task).first();
  if (!row) return { ok: false, reason: "no permission grant for actor/model/task" };
  // Power escalation: one daily budget across every governed execution lane.
  // Escalation means MORE governance power is applied (verification, audit,
  // human authority) — it never means the platform itself slows down.
  // (agent chat, bot runs, routed mesh missions), not per-endpoint silos.
  const used = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM audit_ledger
     WHERE actor = ? AND date(created_at) = date('now')
       AND action IN ('agent.chat.execute', 'bot.run',
         'mesh.mission.routed_dual_verified', 'mesh.mission.accepted_queued',
         'landscape.register', 'landscape.signal')`
  ).bind(actor).first();
  // Graph budget counts NODE EXECUTIONS, not runs: one audit row per run
  // would let a 768-node fan-out cost 1 against the daily budget and be
  // repeated until the run count alone hit the cap (budget bypass).
  // graph_runs rows are reserved before execution (verdict 'running'),
  // so in-flight fan-outs also count against concurrent runs.
  let graphNodesToday = 0;
  try {
    const g = await env.DB.prepare(
      `SELECT COALESCE(SUM(node_count),0) AS n FROM graph_runs
       WHERE actor = ? AND date(created_at) = date('now')`
    ).bind(actor).first();
    graphNodesToday = g ? Number(g.n) || 0 : 0;
  } catch { graphNodesToday = 0; } // table absent => no graph runs yet
  const usedToday = (used ? used.n : 0) + graphNodesToday;
  if (usedToday >= row.max_calls_per_day) {
    return { ok: false, reason: "daily budget cap reached", power_escalation: true,
      used_today: usedToday, max_calls_per_day: row.max_calls_per_day, permission: row };
  }
  return { ok: true, permission: row, used_today: usedToday,
    max_calls_per_day: row.max_calls_per_day };
}

async function agentChat(req, env) {
  // Two identities: service API_TOKEN, or a signed-in user session.
  let auth = authenticate(req, env);
  if (!auth.ok) {
    const user = await sessionUser(req, env);
    if (user) auth = { ok: true, actor: "user:" + user.id };
    else return trpcErr(req, auth.status, auth.code, auth.message);
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return trpcErr(req, 400, "BAD_REQUEST", "Invalid JSON body");
  }
  const input = (body && body.json) || body || {};
  const messages = input.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return trpcErr(req, 400, "BAD_REQUEST", "messages array is required");
  }
  const model = input.model || env.AI_PROVIDER_MODEL || "default";
  // Verification before execution, step 1: permission registry (deny by default).
  const perm = await checkPermission(env, auth.actor, model, String(input.task || "agent.chat").slice(0, 80));
  if (!perm.ok) {
    await audit(env, auth.actor, "agent.chat.denied", perm.reason + " model=" + model);
    return trpcErr(req, perm.power_escalation ? 429 : 403, perm.power_escalation ? "TOO_MANY_REQUESTS" : "FORBIDDEN",
      perm.power_escalation ? "Power escalation: daily budget cap reached — more governance power applied, platform does not slow down" : "No permission grant for this actor and model");
  }
  // Step 2: consequential actions require a single-use human approval token
  // bound to the exact action hash.
  if (input.consequential) {
    const actionHash = await sha256Hex(auth.actor + "|agent.chat|" + model + "|" + JSON.stringify(messages));
    const approvalId = req.headers.get("X-Approval-Token") || "";
    const approval = approvalId ? await env.DB.prepare(
      `SELECT * FROM approvals WHERE id = ? AND action_hash = ? AND actor = ?
         AND used_at IS NULL AND expires_at > datetime('now')`
    ).bind(approvalId, actionHash, auth.actor).first() : null;
    if (!approval) {
      await audit(env, auth.actor, "agent.chat.denied", "consequential action without valid human approval");
      return trpcErr(req, 403, "FORBIDDEN", "Consequential action requires human approval");
    }
    await env.DB.prepare("UPDATE approvals SET used_at = datetime('now') WHERE id = ?")
      .bind(approvalId).run();
    await audit(env, auth.actor, "approval.consumed", "action=agent.chat model=" + model);
  }
  // BYOK: users add their own provider keys. Per-request only, never stored,
  // never logged. Falls back to service-configured provider if present.
  const PROVIDER_ALLOWLIST = ["https://api.x.ai", "https://api.openai.com",
    "https://api.anthropic.com", "https://generativelanguage.googleapis.com"];
  let providerBase = env.AI_PROVIDER_BASE_URL;
  let providerKey = env.AI_PROVIDER_API_KEY;
  if (input.provider_base_url) {
    let origin;
    try { origin = new URL(input.provider_base_url).origin; } catch { origin = ""; }
    if (!PROVIDER_ALLOWLIST.includes(origin)) {
      await audit(env, auth.actor, "agent.chat.refused", "provider origin not allowlisted");
      return trpcErr(req, 403, "FORBIDDEN", "Provider endpoint is not allowlisted");
    }
    providerBase = input.provider_base_url;
    providerKey = input.provider_key || null; // never send service key to caller URL
  } else if (input.provider_key) {
    providerKey = input.provider_key;
  }
  if (!providerBase || !providerKey) {
    await audit(env, auth.actor, "agent.chat.refused", "no provider key supplied or configured");
    return trpcErr(req, 503, "SERVICE_UNAVAILABLE", "Add your provider key to run this");
  }
  await audit(env, auth.actor, "agent.chat.execute", "model=" + model);
  const upstream = await fetch(providerBase.replace(/\/$/, "") + "/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + providerKey,
    },
    body: JSON.stringify({ model: input.model || env.AI_PROVIDER_MODEL || "default", messages }),
  });
  if (!upstream.ok) {
    await audit(env, auth.actor, "agent.chat.upstream_error", "status=" + upstream.status);
    return trpcErr(req, 502, "BAD_GATEWAY", "AI provider request failed");
  }
  const data = await upstream.json();
  await audit(env, auth.actor, "agent.chat.complete", "ok");
  await meterUsage(env, { actor: auth.actor, offer_id: "api_run", unit: "agent_chat",
    unit_price_cents: GOVERNED_RUN_CENTS,
    idempotency_key: idempotencyKey(req, input).key });
  return trpcOk(req, data);
}

async function stripeWebhook(req, env) {
  const payload = await req.text();
  if (payload.length > 1048576) {
    return json(req, { error: "payload too large" }, 413);
  }
  const sigCheck = await verifyWebhookSignature({
    req,
    env,
    rawBody: payload,
    headerName: "Stripe-Signature",
    primaryKey: "STRIPE_WEBHOOK_SECRET",
    previousKey: "STRIPE_WEBHOOK_SECRET_PREVIOUS",
    expectedPaths: ["/api/webhooks/stripe", "/api/stripe/webhook"],
    toleranceSeconds: 300,
    format: "stripe",
    requireHttps: true,
  });
  if (!sigCheck.ok) {
    return json(req, { error: sigCheck.message, code: sigCheck.code }, sigCheck.status);
  }
  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return json(req, { error: "invalid payload" }, 400);
  }
  // QPS-TRUTH-001 mode separation: livemode false is test/simulated and
  // can never mark anything paid, active, charged, or SUCCEEDED; a missing
  // livemode is insufficient evidence (UNKNOWN) and applies no side effects.
  const mode = event.livemode === true ? "production"
    : event.livemode === false ? "test" : "unknown";
  const webhookSettlement = event.type === "checkout.session.completed"
    ? "pending" : "not_applicable";
  const webhookOutcome = (duplicate) => recordOutcome(env, {
    operation: "stripe.webhook", execution_id: event.id, mode,
    status: mode === "test" ? "SIMULATED" : mode === "unknown" ? "UNKNOWN" : "SUCCEEDED",
    stage: "E", authority: "stripe", initiator: "stripe",
    authorization: { hmac_signature_verified: true, livemode: event.livemode ?? null },
    discrepancy: mode === "unknown" ? "livemode_missing_insufficient_evidence" : null,
    settlement_status: webhookSettlement,
    verification: { valid: mode === "production", independent: true,
      method: duplicate ? "hmac_signature_and_ledger_duplicate_check"
        : "hmac_signature_and_ledger_insert",
      event_type: event.type || "unknown", livemode: event.livemode ?? null,
      checked_at: new Date().toISOString() },
    response: { received: true, duplicate: Boolean(duplicate), mode } });
  // Idempotent by event id.
  const existing = await env.DB.prepare(
    "SELECT id FROM stripe_webhook_events WHERE id = ?"
  ).bind(event.id).first();
  if (existing) {
    const outcome = await webhookOutcome(true);
    return json(req, { received: true, duplicate: true, mode,
      simulated: mode === "test", payment_taken: false,
      settlement_status: webhookSettlement, outcome });
  }
  await env.DB.prepare(
    "INSERT INTO stripe_webhook_events (id, type, payload, processed_at) VALUES (?, ?, ?, datetime('now'))"
  ).bind(event.id, event.type || "unknown", payload).run();
  await audit(env, "stripe", "webhook.received",
    (event.type || "unknown") + " mode=" + mode);
  const obj = event.data && event.data.object;
  if (mode !== "production") {
    const outcome = await webhookOutcome(false);
    return json(req, { received: true, mode, simulated: mode === "test",
      payment_taken: false, settlement_status: webhookSettlement, outcome,
      note: mode === "test"
        ? "Test-mode event recorded as SIMULATED; never a real payment or success, no side effects applied."
        : "Missing livemode: insufficient evidence, recorded UNKNOWN, no side effects applied." });
  }
  if (event.type === "account.updated" && obj && obj.id) {
    await env.DB.prepare(
      `UPDATE connect_accounts SET charges_enabled = ?, payouts_enabled = ?,
         details_submitted = ?, updated_at = datetime('now')
       WHERE stripe_account_id = ?`
    ).bind(obj.charges_enabled ? 1 : 0, obj.payouts_enabled ? 1 : 0,
      obj.details_submitted ? 1 : 0, obj.id).run();
    await audit(env, "stripe", "connect.account_updated", obj.id);
  }
  if (event.type === "checkout.session.completed" && obj) {
    await audit(env, "stripe", "connect.checkout_completed",
      (obj.id || "") + ":" + (obj.amount_total ?? ""));
    const md = obj.metadata || {};
    try {
      if (md.kind === "tip" && md.creator_id && md.buyer_id)
        await env.DB.prepare(
          `UPDATE tips SET status = 'paid' WHERE creator_id = ? AND tipper_id = ?
             AND status = 'pending' AND amount_cents = ?`)
          .bind(md.creator_id, md.buyer_id, Number(obj.amount_total || 0)).run();
      if (md.kind === "subscribe" && md.creator_id && md.buyer_id)
        await env.DB.prepare(
          `UPDATE creator_subscriptions SET status = 'active'
             WHERE creator_id = ? AND subscriber_id = ?`)
          .bind(md.creator_id, md.buyer_id).run();
      if (AUTOMATIC_SPLITS && md.creator_id && Number(obj.amount_total) > 0)
        await meterUsage(env, { actor: md.buyer_id ? "user:" + md.buyer_id : "stripe",
          offer_id: "creator_take_rate", unit: "checkout",
          unit_price_cents: Math.round(Number(obj.amount_total) * PLATFORM_FEE_PERCENT / 100),
          status: "fee_via_stripe_split", ref_id: md.creator_id,
          idempotency_key: "webhook:" + event.id, global_key: true });
    } catch {}
  }
  const outcome = await webhookOutcome(false);
  return json(req, { received: true, mode, simulated: false,
    payment_taken: false, settlement_status: webhookSettlement, outcome });
}

// ---- User accounts (sign-ups) ----
const PBKDF2_ITERATIONS = 210000;
const PBKDF2_LEGACY_ITERATIONS = 50000;

async function hashPassword(password, saltHex, iterations = PBKDF2_ITERATIONS) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes) {
  return [...crypto.getRandomValues(new Uint8Array(bytes))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function prepareSession(env, userId) {
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const expires = new Date(Date.now() + 30 * 24 * 3600 * 1000)
    .toISOString().replace("T", " ").slice(0, 19);
  const statement=env.DB.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"
  ).bind(tokenHash, userId, expires);
  return { token, expires_at: expires, statement };
}
async function createSession(env,userId) {
  const session=await prepareSession(env,userId);
  await session.statement.run();
  return session;
}

async function sessionUser(req, env) {
  const token = sessionTokenFromRequest(req);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.created_at, u.is_teen FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now')`
  ).bind(tokenHash).first();
  return row || null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signupPolicy = {terms_version:"2026-12-13", privacy_version:"2026-12-13"};
async function authRegister(req, env) {
  const body = await req.json().catch(() => null);
  // Age gate first, enforced here — not only in the browser. A request
  // without a passing age check is rejected. The birth date is never stored.
  const cookie = req.headers.get("Cookie") || "";
  if (cookie.includes("qp_age_gate=blocked")) {
    await audit(env, "age-gate", "age_gate.retry_blocked", "no personal data");
    return json(req, { error: "QuickPrompt is for ages 13 and up." }, 403);
  }
  const birthMonth = body ? Number(body.birth_month) : NaN;
  const birthYear = body ? Number(body.birth_year) : NaN;
  const now = new Date();
  if (!Number.isInteger(birthMonth) || birthMonth < 1 || birthMonth > 12 ||
      !Number.isInteger(birthYear) || birthYear < 1900 || birthYear > now.getUTCFullYear()) {
    await audit(env, "age-gate", "age_gate.missing", "no personal data");
    return json(req, { error: "date of birth (month and year) required" }, 400);
  }
  let age = now.getUTCFullYear() - birthYear;
  if (birthMonth >= now.getUTCMonth() + 1) age -= 1;
  if (age < 13) {
    // Store nothing from this attempt: no birth date, no email, no account.
    await audit(env, "age-gate", "age_gate.under_13_blocked", "no personal data");
    return json(req,
      { error: "Thanks for your interest — QuickPrompt is for ages 13 and up." },
      403,
      { "Set-Cookie": "qp_age_gate=blocked; Max-Age=3600; Path=/; HttpOnly; Secure; SameSite=Lax" });
  }
  const isTeen = age < 18;
  await audit(env, "age-gate", isTeen ? "age_gate.teen_passed" : "age_gate.adult_passed",
    "no personal data");
  if (!body || !EMAIL_RE.test(body.email || "") ||
      typeof body.password !== "string" || body.password.length < 10) {
    return json(req, { error: "valid email and password of 10+ characters required" }, 400);
  }
  const email = body.email.toLowerCase();
  const ts = await verifyTurnstile(req, env, body);
  if (!ts.ok) return json(req, { error: ts.error }, 403);
  const username = String(body.username || "").trim().toLowerCase();
  if (!USERNAME_RE.test(username) || body.password_confirm !== body.password ||
      body.terms_accepted !== true || body.privacy_accepted !== true ||
      body.terms_version !== signupPolicy.terms_version || body.privacy_version !== signupPolicy.privacy_version)
    return json(req, {error:"Choose a valid handle, confirm your password and accept the current policies."}, 400);
  const recentRegs = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM audit_ledger WHERE action = 'account.registered'
       AND created_at > datetime('now', '-1 hour')`).first();
  if (recentRegs && recentRegs.n >= 100) {
    return json(req, { error: "Registration is temporarily at capacity. Please retry later." }, 429);
  }
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ? OR lower(username) = ?")
    .bind(email, username).first();
  if (existing) return json(req, { error: "account already exists" }, 409);
  const salt = randomHex(16);
  const hash = await hashPassword(body.password, salt);
  const id = crypto.randomUUID();
  // Teen defaults: private profile, no DMs from strangers, out of search
  // unless they opt in.
  const session=await prepareSession(env,id);
  try { const insert=env.DB.prepare(
    `INSERT INTO users (id, email, display_name, password_hash, password_salt, username, consent_versions,
       age_verified_13plus, age_verified_at, is_teen,
       profile_private, dms_from_strangers, search_opt_in)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), ?, ?, ?, ?)`
  ).bind(id, email, String(body.display_name || username).slice(0,80), hash, salt, username, JSON.stringify(signupPolicy),
    isTeen ? 1 : 0, isTeen ? 1 : 0, isTeen ? 0 : 1, isTeen ? 0 : 1);
    const registration=await auditStatement(env,"user:"+id,"account.registered","email-domain="+email.split("@")[1]);
    await env.DB.batch([insert,session.statement,registration]);
  } catch (err) {
    if (/unique constraint/i.test(err.message)) return json(req,{error:"Account or handle unavailable"},409);
    throw err;
  }
  return json(req, {
    user: { id, email, display_name: body.display_name || null, is_teen: isTeen },
    ...(wantsCookieSession(req) ? {} : { session_token: session.token }),
    expires_at: session.expires_at, session_cookie: true,
  }, 201, { "Set-Cookie": sessionCookieHeader(session.token) });
}

async function deleteAccount(req, env) {
  const user = await sessionUser(req,env);
  if (!user) return json(req,{error:"Sign in required"},401);
  const body = await req.json().catch(()=>null);
  if (body?.confirm !== "DELETE" || typeof body.password !== "string")
    return json(req,{error:"Confirm deletion with your password"},400);
  const row = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
  if (!row?.password_hash ||
      !timingSafeEqual(await hashPassword(body.password,row.password_salt),row.password_hash) ||
      (row.totp_enabled && !await verifyTotp(row.totp_secret,body.totp_code)))
    return json(req,{error:"Reauthentication required"},403);
  const owned = await env.DB.prepare("SELECT 1 FROM groups WHERE owner_id=? LIMIT 1").bind(user.id).first();
  if (owned) return json(req,{error:"Transfer group ownership before deleting"},409);
  // A D1 batch is atomic. References held for financial or moderation review
  // must abort the batch, never silently delete those records.
  const batch = [];
  const remove = (table, condition) => batch.push(env.DB.prepare(
    "DELETE FROM "+table+" WHERE "+condition).bind(...Array(condition.split("?").length-1).fill(user.id)));
  for (const table of ["likes","bookmarks","comments","poll_votes","poll_options","polls",
      "post_shares","post_views","reposts","post_hashtags","post_mentions"])
    remove(table,"post_id IN (SELECT id FROM posts WHERE author_id=?)");
  remove("story_views","story_id IN (SELECT id FROM stories WHERE author_id=?)");
  remove("stack_versions","creation_id IN (SELECT id FROM creations WHERE creator_id=?)");
  batch.push(env.DB.prepare("UPDATE stack_versions SET author_id=NULL,body=NULL WHERE author_id=?").bind(user.id));
  remove("collaborators","creation_id IN (SELECT id FROM creations WHERE creator_id=?)");
  for (const table of ["message_reads","message_reactions"])
    remove(table,"message_id IN (SELECT id FROM messages WHERE sender_id=?)");
  for (const table of ["sessions","likes","oauth_identities","push_queue","push_subscriptions",
    "group_members","notifications","story_views","post_views","post_shares","bookmarks",
    "poll_votes","reposts","conversation_members","message_reads","message_reactions",
    "typing_indicators","collaborators","event_rsvps","payout_profiles"])
    remove(table,"user_id=?");
  for (const table of ["posts","comments","stories"]) remove(table,"author_id=?");
  for (const table of ["follows","follow_requests"]) remove(table,"follower_id=? OR followee_id=?");
  remove("blocks","blocker_id=? OR blocked_id=?");
  remove("mutes","muter_id=? OR muted_id=?");
  remove("friends","requester_id=? OR addressee_id=?");
  remove("close_friends","user_id=? OR friend_id=?");
  remove("restricts","restricter_id=? OR restricted_id=?");
  remove("media","owner_id=?");
  remove("messages","sender_id=?");
  remove("post_mentions","mentioned_user_id=?");
  remove("creations","creator_id=?");
  remove("submissions","submitter_id=?");
  remove("creator_tiers","creator_id=?");
  remove("creator_controls","user_id=?");
  remove("hangouts","host_id=?");
  remove("login_attempts","email IN (SELECT email FROM users WHERE id=?)");
  remove("users","id=?");
  try { await env.DB.batch(batch); }
  catch { return json(req,{error:"Deletion incomplete. Contact support for review."},503); }
  return json(req,{deleted:true},200,{"Set-Cookie":clearSessionCookieHeader()});
}

async function authLogin(req, env) {
  const body = await req.json().catch(() => null);
  const identifier = String(body?.identifier || body?.email || "").trim().toLowerCase();
  if (!identifier || !body?.password) {
    return json(req, { error: "email and password required" }, 400);
  }
  const handle = identifier.replace(/^@/, "");
  const email = USERNAME_RE.test(handle)
    ? (await env.DB.prepare("SELECT email FROM users WHERE lower(username)=?").bind(handle).first())?.email || ""
    : identifier;
  if (!email) return json(req,{error:"invalid email or password"},401);
  // Power escalation: lock after 10 failed attempts in an hour.
  const fails = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM login_attempts
     WHERE email = ? AND success = 0 AND attempted_at > datetime('now', '-1 hour')`
  ).bind(email).first();
  if (fails && fails.n >= 10) {
    return json(req, { error: "too many failed attempts; try again later" }, 429);
  }
  const user = await env.DB.prepare(
    "SELECT id, email, display_name, password_hash, password_salt, totp_secret, totp_enabled FROM users WHERE email = ?"
  ).bind(email).first();
  let ok = false;
  if (user && user.password_hash) {
    const hash = await hashPassword(String(body.password), user.password_salt);
    ok = timingSafeEqual(hash, user.password_hash);
    if (!ok) {
      const legacy = await hashPassword(String(body.password), user.password_salt,
        PBKDF2_LEGACY_ITERATIONS);
      ok = timingSafeEqual(legacy, user.password_hash);
      if (ok) {
        const upgraded = await hashPassword(String(body.password), user.password_salt);
        await env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?")
          .bind(upgraded, user.id).run();
      }
    }
  }
  await env.DB.prepare(
    "INSERT INTO login_attempts (email, success) VALUES (?, ?)"
  ).bind(email, ok ? 1 : 0).run();
  if (!ok) return json(req, { error: "invalid email or password" }, 401);
  if (user.totp_enabled) {
    if (!(await verifyTotp(user.totp_secret, body.totp_code))) {
      return json(req, { error: "two-factor code required", totp_required: true }, 401);
    }
  }
  const session = await createSession(env, user.id);
  await audit(env, "user:" + user.id, "account.login", "ok");
  return json(req, {
    user: { id: user.id, email: user.email, display_name: user.display_name },
    ...(wantsCookieSession(req) ? {} : { session_token: session.token }),
    expires_at: session.expires_at, session_cookie: true,
  }, 200, { "Set-Cookie": sessionCookieHeader(session.token) });
}

async function authMe(req, env) {
  const user = await sessionUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  return json(req, { user });
}

async function authLogout(req, env) {
  const token = sessionTokenFromRequest(req);
  if (token) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?")
      .bind(await sha256Hex(token)).run();
  }
  return json(req, { logged_out: true }, 200,
    { "Set-Cookie": clearSessionCookieHeader() });
}

async function usersSearch(req, env, url) {
  const user = await sessionUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
  if (q.length < 2) return json(req, { users: [] });
  const like = q; // instr() substring match: D1 LIKE 500s on patterns >~47 chars (live-verified Dec 13)
  const rows = await env.DB.prepare(
    `SELECT id, display_name, username, bio, avatar_url, verified_tier, created_at FROM users u
     WHERE ${PUBLIC_USER} AND NOT EXISTS(SELECT 1 FROM blocks WHERE (blocker_id=?1 AND blocked_id=u.id) OR (blocked_id=?1 AND blocker_id=u.id)) AND (instr(lower(display_name), lower(?)) > 0 OR instr(lower(username), lower(?)) > 0) AND search_opt_in = 1
     ORDER BY display_name LIMIT 25`
  ).bind(user.id,like, like).all();
  return json(req, { users: rows.results || [] });
}

async function userProfile(req, env, id) {
  const user = await sessionUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  let targetId = id;
  const byName = await env.DB.prepare("SELECT id FROM users WHERE lower(username) = ?")
    .bind(String(id).replace(/^@/, "").toLowerCase()).first().catch(() => null);
  if (byName) targetId = byName.id;
  const profile = await profilePayload(env, targetId, user.id);
  if (!profile || (targetId!==user.id && (await isBlockedEither(env,user.id,targetId) || (profile.profile_private && !profile.following)))) return json(req, { error: "user not found" }, 404);
  return json(req, { user: profile });
}

// ---- Social core ----
async function requireUser(req, env) {
  const user = await sessionUser(req, env);
  return user;
}

async function followUser(req, env, followeeId, unfollow) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (followeeId === user.id) return json(req, { error: "cannot follow yourself" }, 400);
  const target = await env.DB.prepare("SELECT id, profile_private FROM users WHERE id = ?")
    .bind(followeeId).first();
  if (!target) return json(req, { error: "user not found" }, 404);
  if (await isBlockedEither(env, user.id, followeeId)) {
    return json(req, { error: "not available" }, 403);
  }
  if (unfollow) {
    await env.DB.prepare("DELETE FROM follows WHERE follower_id = ? AND followee_id = ?")
      .bind(user.id, followeeId).run();
    return json(req, { following: false });
  }
  if (target.profile_private) {
    // Private (incl. teen-default) profiles: follow is a request, not instant.
    await env.DB.prepare(
      "INSERT OR IGNORE INTO follow_requests (follower_id, followee_id) VALUES (?, ?)"
    ).bind(user.id, followeeId).run();
    await notify(env, followeeId, "follow_request", "from=" + user.id);
    await audit(env, "user:" + user.id, "social.follow_requested", "followee=" + followeeId);
    return json(req, { following: false, requested: true }, 202);
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)"
  ).bind(user.id, followeeId).run();
  await audit(env, "user:" + user.id, "social.follow", "followee=" + followeeId);
  return json(req, { following: true }, 201);
}

async function blockUser(req, env, blockedId, unblock) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (unblock) {
    await env.DB.prepare("DELETE FROM blocks WHERE blocker_id = ? AND blocked_id = ?")
      .bind(user.id, blockedId).run();
    return json(req, { blocked: false });
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO blocks (blocker_id, blocked_id) VALUES (?, ?)"
  ).bind(user.id, blockedId).run();
  await env.DB.prepare("DELETE FROM follows WHERE follower_id = ? AND followee_id = ?")
    .bind(user.id, blockedId).run();
  return json(req, { blocked: true }, 201);
}

async function rateLimited(env, userId, action, maxPerHour) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM audit_ledger WHERE actor = ? AND action = ?
       AND created_at > datetime('now', '-1 hour')`
  ).bind("user:" + userId, action).first();
  return row && row.n >= maxPerHour;
}

async function createPost(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (await rateLimited(env, user.id, "social.post", 60)) {
    return json(req, { error: "power escalation: post rate limit — more governance power applied, platform does not slow down" }, 429);
  }
  const body = await req.json().catch(() => null);
  const text = body && typeof body.body === "string" ? body.body.trim() : "";
  const mediaIds = body && Array.isArray(body.media_ids)
    ? body.media_ids.filter((x) => typeof x === "string").slice(0, 10) : [];
  if ((!text && mediaIds.length === 0) || text.length > 5000) {
    return json(req, { error: "post body or media required, 5000 characters max" }, 400);
  }
  for (const mid of mediaIds) {
    const mrow = await env.DB.prepare("SELECT id FROM media WHERE id = ? AND owner_id = ?")
      .bind(mid, user.id).first().catch(() => null);
    if (!mrow) return json(req, { error: "media not found" }, 404);
  }
  let groupId = null;
  if (body && body.group_id) {
    const gm = await env.DB.prepare(
      "SELECT 1 AS x FROM group_members WHERE group_id = ? AND user_id = ? AND status = 'active'")
      .bind(String(body.group_id), user.id).first().catch(() => null);
    if (!gm) return json(req, { error: "join the group before posting" }, 403);
    groupId = String(body.group_id);
  }
  let quotedId = null;
  if (body && body.quoted_post_id) {
    const q = await readablePost(env,user,String(body.quoted_post_id));
    if (!q) return json(req, { error: "quoted post not found" }, 404);
    quotedId = String(body.quoted_post_id);
  }
  // SHA-256 exact-match blocklist: known-bad content never publishes.
  const contentHash = await sha256Hex(text);
  const blocked = await env.DB.prepare("SELECT sha256 FROM hash_blocklist WHERE sha256 = ?")
    .bind(contentHash).first();
  if (blocked) {
    await audit(env, "user:" + user.id, "moderation.hash_blocked", "sha256=" + contentHash);
    return json(req, { error: "content blocked by hash match" }, 403);
  }
  const id = crypto.randomUUID();
  const kind = body && ["post", "reel", "video", "photo", "poll", "article"].includes(body.kind)
    ? body.kind : (mediaIds.length ? "photo" : "post");
  await env.DB.prepare(
    "INSERT INTO posts (id, author_id, body, media_ids, quoted_post_id, group_id, kind) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(id, user.id, text, JSON.stringify(mediaIds), quotedId, groupId, kind).run();
  await indexPostText(env, id, user.id, text).catch(() => {});
  let poll = null;
  if (body && Array.isArray(body.poll_options) && body.poll_options.length >= 2) {
    const ends = body.poll_hours
      ? new Date(Date.now() + Math.min(168, Math.max(1, Number(body.poll_hours) || 24)) * 3600 * 1000)
          .toISOString().replace("T", " ").slice(0, 19) : null;
    await env.DB.prepare("INSERT INTO polls (post_id, ends_at) VALUES (?, ?)").bind(id, ends).run();
    let pos = 0;
    for (const label of body.poll_options.slice(0, 4)) {
      await env.DB.prepare("INSERT INTO poll_options (id, post_id, label, position) VALUES (?, ?, ?, ?)")
        .bind(crypto.randomUUID(), id, String(label).slice(0, 100), pos++).run();
    }
    poll = await pollForPost(env, id, user.id);
  }
  await audit(env, "user:" + user.id, "social.post", "post=" + id);
  const enriched = await enrichPosts(env, user, [{ id, author_id: user.id, body: text }]);
  return json(req, { post: { ...enriched[0], poll: poll || enriched[0].poll } }, 201);
}

// Viewer identity comes only from the authenticated session. Aliases p,u.
function visiblePost(viewer) {
  return `u.age_verified_13plus=1
    AND (u.id=${viewer} OR (u.profile_private=0 AND u.is_teen=0)
      OR EXISTS(SELECT 1 FROM follows WHERE follower_id=${viewer} AND followee_id=u.id))
    AND NOT EXISTS(SELECT 1 FROM blocks WHERE
      (blocker_id=${viewer} AND blocked_id=u.id) OR (blocked_id=${viewer} AND blocker_id=u.id))
    AND NOT EXISTS(SELECT 1 FROM mutes WHERE muter_id=${viewer} AND muted_id=u.id)
    AND NOT EXISTS(SELECT 1 FROM labels WHERE label IN ('hold','remove')
      AND ((target_type='post' AND target_id=p.id) OR (target_type='user' AND target_id=u.id)))
    AND (p.group_id IS NULL OR EXISTS(SELECT 1 FROM groups g WHERE g.id=p.group_id
      AND (g.privacy='public' OR EXISTS(SELECT 1 FROM group_members gm
        WHERE gm.group_id=g.id AND gm.user_id=${viewer} AND gm.status='active'))))`;
}
const defaults = {R:4,F:3,Q:2,D:2,C:2,H:5,N:3};
const unit = x => Number.isFinite(x) ? Math.max(0,Math.min(1,x)) : 0;
export function rankSignals(signals, weights={}) {
  const contributions = {};
  let total=0, sum=0;
  for (const [key,fallback] of Object.entries(defaults)) {
    const w=Number.isFinite(weights[key]) ? Math.min(10,Math.max(0,weights[key])) : fallback;
    const negative=key==="H" || key==="N";
    const value=negative && !Number.isFinite(signals[key]) ? 1 : unit(signals[key]);
    contributions[key]=(negative ? -1 : 1)*w*value;
    total+=w;
    sum+=contributions[key];
  }
  return {score:sum/(total||1),contributions,denominator:total||1};
}

async function feed(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const limit = Math.max(1,Math.min(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 100));
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            (SELECT GROUP_CONCAT(label) FROM labels lb
              WHERE lb.target_type = 'post' AND lb.target_id = p.id) AS labels
     FROM posts p JOIN users u ON u.id = p.author_id
     WHERE (p.author_id = ? OR p.author_id IN
              (SELECT followee_id FROM follows WHERE follower_id = ?)
            OR p.id IN (SELECT r.post_id FROM reposts r WHERE r.user_id IN
              (SELECT followee_id FROM follows WHERE follower_id = ?)))
       AND ${visiblePost("?1")}
     ORDER BY p.created_at DESC LIMIT ?`
  ).bind(user.id, user.id, user.id, limit).all();
  const posts = (rows.results || []).map((p) => ({
    ...p, labels: p.labels ? p.labels.split(",") : [],
  }));
  return json(req, { posts: await enrichPosts(env, user, posts) });
}

async function userPosts(req, env, authorId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (authorId !== user.id) {
    const author = await env.DB.prepare(
      "SELECT profile_private FROM users WHERE id = ?").bind(authorId).first();
    if (author && author.profile_private) {
      const follows = await env.DB.prepare(
        "SELECT 1 AS x FROM follows WHERE follower_id = ? AND followee_id = ?")
        .bind(user.id, authorId).first();
      if (!follows) return json(req, { error: "this profile is private", posts: [] }, 403);
    }
  }
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count
     FROM posts p JOIN users u ON u.id=p.author_id WHERE p.author_id = ?1 AND ${visiblePost("?2")}
       AND p.id NOT IN (SELECT target_id FROM labels
             WHERE target_type = 'post' AND label IN ('hold', 'remove'))
     ORDER BY p.created_at DESC LIMIT 50`
  ).bind(authorId,user.id).all();
  return json(req, { posts: await enrichPosts(env, user, rows.results || []) });
}

async function readablePost(env,user,id) {
  return env.DB.prepare(`SELECT p.id,p.author_id FROM posts p JOIN users u ON u.id=p.author_id
    WHERE p.id=?1 AND ${visiblePost("?2")}`).bind(id,user.id).first();
}

async function likePost(req, env, postId, unlike) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (unlike) {
    await env.DB.prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?")
      .bind(postId, user.id).run();
    return json(req, { liked: false });
  }
  const post = await readablePost(env,user,postId);
  if (!post) return json(req, { error: "post not found" }, 404);
  if (await isBlockedEither(env, user.id, post.author_id)) {
    return json(req, { error: "not available" }, 403);
  }
  await env.DB.prepare("INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)")
    .bind(postId, user.id).run();
  if (post.author_id !== user.id) await notify(env, post.author_id, "like", "post=" + postId);
  return json(req, { liked: true }, 201);
}

async function reportContent(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !body.target_type || !body.target_id) {
    return json(req, { error: "target_type and target_id required" }, 400);
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO reports (id, reporter_id, target_type, target_id, reason) VALUES (?, ?, ?, ?, ?)"
  ).bind(id, user.id, String(body.target_type), String(body.target_id),
    body.reason ? String(body.reason).slice(0, 1000) : null).run();
  await audit(env, "user:" + user.id, "moderation.report", body.target_type + "=" + body.target_id);
  return json(req, { report: { id, status: "open" } }, 201);
}

async function adminApplyLabel(req, env) {
  const admin = authenticateAdmin(req, env);
  if (!admin.ok) {
    return json(req, { error: admin.message }, admin.status);
  }
  const body = await req.json().catch(() => null);
  if (!body || !body.target_type || !body.target_id ||
      !["ok", "blur", "warn", "hold", "remove"].includes(body.label)) {
    return json(req, { error: "target_type, target_id, label (ok|blur|warn|hold|remove) required" }, 400);
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO labels (id, target_type, target_id, label, applied_by) VALUES (?, ?, ?, ?, 'human-admin')"
  ).bind(id, String(body.target_type), String(body.target_id), body.label).run();
  await audit(env, "human-admin", "moderation.label",
    body.target_type + "=" + body.target_id + " label=" + body.label);
  return json(req, { label: { id, label: body.label } }, 201);
}

async function adminGrantPermission(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: auth.message }, auth.status);
  const body = await req.json().catch(() => null);
  if (!body || !body.actor || String(body.actor).length > 120) {
    return json(req, { error: "actor (<=120 chars) is required" }, 400);
  }
  const model = String(body.model || "*").slice(0, 120);
  const task = String(body.task || "*").slice(0, 80);
  const cap = body.max_calls_per_day === undefined ? 100 : Number(body.max_calls_per_day);
  if (!Number.isInteger(cap) || cap < 1 || cap > 10000) {
    return json(req, { error: "max_calls_per_day must be an integer 1..10000" }, 400);
  }
  // Grants always expire: 30 days by default, never more than 366.
  let expires = body.expires_at ? new Date(body.expires_at) : new Date(Date.now() + 30 * 86400000);
  if (isNaN(expires) || expires <= new Date() || expires > new Date(Date.now() + 366 * 86400000)) {
    return json(req, { error: "expires_at must be in the future and within 366 days" }, 400);
  }
  const expiresSql = expires.toISOString().replace("T", " ").slice(0, 19);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO permissions (id, actor, model, task, max_calls_per_day, expires_at, granted_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(id, String(body.actor), model, task, cap, expiresSql, auth.actor).run();
  await audit(env, auth.actor, "permission.granted",
    "actor=" + body.actor + " model=" + model + " task=" + task + " cap=" + cap);
  return json(req, { id, actor: String(body.actor), model, task,
    max_calls_per_day: cap, expires_at: expiresSql }, 201);
}

async function adminRevokePermission(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: auth.message }, auth.status);
  const body = await req.json().catch(() => null);
  if (!body || !body.id) return json(req, { error: "id is required" }, 400);
  await env.DB.prepare(
    "UPDATE permissions SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL"
  ).bind(body.id).run();
  await audit(env, auth.actor, "permission.revoked", "id=" + body.id);
  return json(req, { id: body.id, revoked: true });
}

async function adminIssueApproval(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: auth.message }, auth.status);
  const body = await req.json().catch(() => null);
  if (!body || !body.actor || !body.action || !body.action_hash ||
      String(body.actor).length > 120 || String(body.action).length > 80 ||
      !/^[a-f0-9]{64}$/i.test(String(body.action_hash))) {
    return json(req, { error: "actor, action, and a SHA-256 hex action_hash are required" }, 400);
  }
  const id = crypto.randomUUID();
  // Approvals are short-lived by design: 15 minutes default, 24 hours max.
  const expDate = body.expires_at ? new Date(body.expires_at) : new Date(Date.now() + 15 * 60 * 1000);
  if (isNaN(expDate) || expDate <= new Date() || expDate > new Date(Date.now() + 86400000)) {
    return json(req, { error: "expires_at must be in the future and within 24 hours" }, 400);
  }
  const expires = expDate.toISOString().replace("T", " ").slice(0, 19);
  await env.DB.prepare(
    `INSERT INTO approvals (id, action_hash, actor, action, expires_at, approved_by)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(id, body.action_hash, body.actor, body.action, expires, auth.actor).run();
  await audit(env, auth.actor, "approval.issued", "actor=" + body.actor + " action=" + body.action);
  return json(req, { id, expires_at: expires }, 201);
}


// ---- Social expansion: friends, chat, hangouts, creations, submissions ----
// Teen safety: a teen with dms_from_strangers=0 can only receive DMs from
// friends or mutual follows. Blocks sever everything.

async function isBlockedEither(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT 1 AS x FROM blocks WHERE (blocker_id = ? AND blocked_id = ?)
        OR (blocker_id = ? AND blocked_id = ?)`
  ).bind(a, b, b, a).first();
  return Boolean(row);
}

async function areFriends(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT 1 AS x FROM friends WHERE status = 'accepted' AND
       ((requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?))`
  ).bind(a, b, b, a).first();
  return Boolean(row);
}

async function mutualFollow(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM follows WHERE
       (follower_id = ? AND followee_id = ?) OR (follower_id = ? AND followee_id = ?)`
  ).bind(a, b, b, a).first();
  return row && row.n >= 2;
}

async function friendRequest(req, env, addresseeId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (addresseeId === user.id) return json(req, { error: "cannot friend yourself" }, 400);
  const target = await env.DB.prepare("SELECT id FROM users WHERE id = ?")
    .bind(addresseeId).first();
  if (!target) return json(req, { error: "user not found" }, 404);
  if (await isBlockedEither(env, user.id, addresseeId)) {
    return json(req, { error: "not available" }, 403);
  }
  // Reciprocal pending request auto-accepts.
  const reciprocal = await env.DB.prepare(
    `SELECT id FROM friends WHERE requester_id = ? AND addressee_id = ? AND status = 'pending'`
  ).bind(addresseeId, user.id).first();
  if (reciprocal) {
    await env.DB.prepare("UPDATE friends SET status = 'accepted' WHERE id = ?")
      .bind(reciprocal.id).run();
    await audit(env, "user:" + user.id, "social.friend_accepted", "friend=" + addresseeId);
    return json(req, { status: "accepted" });
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO friends (id, requester_id, addressee_id, status)
     VALUES (?, ?, ?, 'pending')`
  ).bind(id, user.id, addresseeId).run();
  await notify(env, addresseeId, "friend_request", "from=" + user.id);
  await audit(env, "user:" + user.id, "social.friend_request", "to=" + addresseeId);
  return json(req, { status: "pending" }, 201);
}

async function friendRespond(req, env, requesterId, accept) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    `SELECT id FROM friends WHERE requester_id = ? AND addressee_id = ? AND status = 'pending'`
  ).bind(requesterId, user.id).first();
  if (!row) return json(req, { error: "no pending request" }, 404);
  if (accept) {
    await env.DB.prepare("UPDATE friends SET status = 'accepted' WHERE id = ?")
      .bind(row.id).run();
  } else {
    await env.DB.prepare("DELETE FROM friends WHERE id = ?").bind(row.id).run();
  }
  return json(req, { status: accept ? "accepted" : "declined" });
}

async function friendRemove(req, env, otherId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await env.DB.prepare(
    `DELETE FROM friends WHERE (requester_id = ? AND addressee_id = ?)
        OR (requester_id = ? AND addressee_id = ?)`
  ).bind(user.id, otherId, otherId, user.id).run();
  return json(req, { status: "removed" });
}

async function friendsList(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const friends = await env.DB.prepare(
    `SELECT u.id, u.display_name FROM friends f JOIN users u
       ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
     WHERE f.status = 'accepted' AND (f.requester_id = ? OR f.addressee_id = ?)
     ORDER BY u.display_name`
  ).bind(user.id, user.id, user.id).all();
  const pending = await env.DB.prepare(
    `SELECT u.id, u.display_name FROM friends f JOIN users u ON u.id = f.requester_id
     WHERE f.status = 'pending' AND f.addressee_id = ?`
  ).bind(user.id).all();
  return json(req, { friends: friends.results || [], pending_incoming: pending.results || [] });
}

async function canDm(env, senderId, recipientId) {
  if (await isBlockedEither(env, senderId, recipientId)) return false;
  const recipient = await env.DB.prepare(
    "SELECT is_teen, dms_from_strangers FROM users WHERE id = ?").bind(recipientId).first();
  if (!recipient) return false;
  if (recipient.is_teen && !recipient.dms_from_strangers) {
    return (await areFriends(env, senderId, recipientId)) ||
      (await mutualFollow(env, senderId, recipientId));
  }
  return true;
}

async function createConversation(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const memberIds = body && Array.isArray(body.member_ids)
    ? [...new Set(body.member_ids.filter((x) => typeof x === "string" && x !== user.id))]
    : [];
  if (memberIds.length === 0 || memberIds.length > 50) {
    return json(req, { error: "member_ids required (1-50)" }, 400);
  }
  for (const mid of memberIds) {
    const target = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(mid).first();
    if (!target) return json(req, { error: "member not found" }, 404);
    if (!(await canDm(env, user.id, mid))) {
      return json(req, { error: "this person only accepts messages from friends" }, 403);
    }
  }
  // Reuse an existing 1:1 conversation.
  if (memberIds.length === 1) {
    const existing = await env.DB.prepare(
      `SELECT c.id FROM conversations c
       WHERE c.kind = 'dm'
         AND (SELECT COUNT(*) FROM conversation_members m WHERE m.conversation_id = c.id) = 2
         AND EXISTS (SELECT 1 FROM conversation_members m
                     WHERE m.conversation_id = c.id AND m.user_id = ?)
         AND EXISTS (SELECT 1 FROM conversation_members m
                     WHERE m.conversation_id = c.id AND m.user_id = ?)`
    ).bind(user.id, memberIds[0]).first();
    if (existing) return json(req, { conversation: { id: existing.id, kind: "dm" } });
  }
  const id = crypto.randomUUID();
  const kind = memberIds.length === 1 ? "dm" : "group";
  const title = body.title ? String(body.title).slice(0, 120) : null;
  await env.DB.prepare(
    "INSERT INTO conversations (id, kind, title, created_by) VALUES (?, ?, ?, ?)"
  ).bind(id, kind, title, user.id).run();
  for (const mid of [user.id, ...memberIds]) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
    ).bind(id, mid).run();
  }
  await audit(env, "user:" + user.id, "chat.conversation_created", kind + " members=" + (memberIds.length + 1));
  return json(req, { conversation: { id, kind, title } }, 201);
}

async function conversationMember(env, conversationId, userId) {
  const row = await env.DB.prepare(
    "SELECT 1 AS x FROM conversation_members WHERE conversation_id = ? AND user_id = ?"
  ).bind(conversationId, userId).first();
  return Boolean(row);
}

async function listConversations(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT c.id, c.kind, c.title, c.created_at,
            (SELECT COUNT(*) FROM conversation_members m WHERE m.conversation_id = c.id) AS member_count,
            (SELECT body FROM messages msg WHERE msg.conversation_id = c.id
              ORDER BY msg.created_at DESC LIMIT 1) AS last_message
     FROM conversations c
     JOIN conversation_members mine ON mine.conversation_id = c.id AND mine.user_id = ?
     ORDER BY c.created_at DESC LIMIT 50`
  ).bind(user.id).all();
  return json(req, { conversations: rows.results || [] });
}

async function sendMessage(req, env, conversationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) {
    return json(req, { error: "not a member" }, 403);
  }
  const body = await req.json().catch(() => null);
  const text = body && typeof body.body === "string" ? body.body.trim() : "";
  const mediaId = body && body.media_id ? String(body.media_id) : null;
  if ((!text && !mediaId) || text.length > 4000) {
    return json(req, { error: "message body or media required, 4000 characters max" }, 400);
  }
  const members = await env.DB.prepare(
    "SELECT user_id FROM conversation_members WHERE conversation_id = ?"
  ).bind(conversationId).all();
  for (const m of members.results || []) {
    if (m.user_id === user.id) continue;
    if (await isBlockedEither(env, user.id, m.user_id)) {
      return json(req, { error: "not available" }, 403);
    }
  }
  const conv = await env.DB.prepare(
    "SELECT kind FROM conversations WHERE id = ?").bind(conversationId).first();
  if (conv && conv.kind === "dm") {
    const other = (members.results || []).find((m) => m.user_id !== user.id);
    if (other && !(await canDm(env, user.id, other.user_id))) {
      return json(req, { error: "this person only accepts messages from friends" }, 403);
    }
  }
  const contentHash = await sha256Hex(text);
  const blocked = await env.DB.prepare("SELECT sha256 FROM hash_blocklist WHERE sha256 = ?")
    .bind(contentHash).first();
  if (blocked) return json(req, { error: "content blocked by hash match" }, 403);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO messages (id, conversation_id, sender_id, body, media_id, reply_to_id) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(id, conversationId, user.id, text, mediaId,
    body && body.reply_to_id ? String(body.reply_to_id) : null).run();
  return json(req, { message: { id, sender_id: user.id, body: text, media_id: mediaId } }, 201);
}

async function listMessages(req, env, conversationId, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) {
    return json(req, { error: "not a member" }, 403);
  }
  const limit = Math.min(parseInt(url.searchParams.get("limit") || "100", 10) || 100, 200);
  const rows = await env.DB.prepare(
    `SELECT msg.id, msg.sender_id, u.display_name AS sender_name, u.username AS sender_username,
            msg.body, msg.media_id, msg.reply_to_id, msg.created_at,
            (SELECT GROUP_CONCAT(emoji) FROM message_reactions r WHERE r.message_id = msg.id) AS reactions,
            (SELECT COUNT(*) FROM message_reads rd WHERE rd.message_id = msg.id) AS read_count
     FROM messages msg JOIN users u ON u.id = msg.sender_id
     WHERE msg.conversation_id = ? ORDER BY msg.created_at ASC LIMIT ?`
  ).bind(conversationId, limit).all();
  const messages = [];
  for (const msg of rows.results || []) {
    messages.push({ ...msg, reactions: msg.reactions ? msg.reactions.split(",") : [],
      media: msg.media_id ? (await mediaForIds(env, [msg.media_id]))[0] || null : null });
  }
  return json(req, { messages });
}

// Hangouts: scheduled or live rooms with a topic; joining adds you to its chat.
async function createHangout(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !body.title) return json(req, { error: "title required" }, 400);
  const convId = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO conversations (id, kind, title, created_by) VALUES (?, 'hangout', ?, ?)"
  ).bind(convId, String(body.title).slice(0, 120), user.id).run();
  await env.DB.prepare(
    "INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
  ).bind(convId, user.id).run();
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO hangouts (id, host_id, title, topic, starts_at, conversation_id)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(id, user.id, String(body.title).slice(0, 120),
    body.topic ? String(body.topic).slice(0, 500) : null,
    body.starts_at ? String(body.starts_at).slice(0, 40) : null, convId).run();
  await audit(env, "user:" + user.id, "hangout.created", "hangout=" + id);
  return json(req, { hangout: { id, conversation_id: convId, title: body.title } }, 201);
}

async function listHangouts(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT h.id, h.title, h.topic, h.starts_at, h.conversation_id,
            u.display_name AS host_name,
            (SELECT COUNT(*) FROM conversation_members m
              WHERE m.conversation_id = h.conversation_id) AS member_count
     FROM hangouts h JOIN users u ON u.id = h.host_id
     ORDER BY h.created_at DESC LIMIT 50`
  ).all();
  return json(req, { hangouts: rows.results || [] });
}

async function joinHangout(req, env, hangoutId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const hangout = await env.DB.prepare(
    "SELECT conversation_id, host_id FROM hangouts WHERE id = ?").bind(hangoutId).first();
  if (!hangout) return json(req, { error: "hangout not found" }, 404);
  if (await isBlockedEither(env, user.id, hangout.host_id)) {
    return json(req, { error: "not available" }, 403);
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
  ).bind(hangout.conversation_id, user.id).run();
  return json(req, { joined: true, conversation_id: hangout.conversation_id });
}

const CREATION_KINDS = ["music", "podcast", "game", "app", "video", "writing",
  "art", "lesson", "stack", "other"];

async function createCreation(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !CREATION_KINDS.includes(body.kind) || !body.title) {
    return json(req, { error: "kind (" + CREATION_KINDS.join("|") + ") and title required" }, 400);
  }
  const id = crypto.randomUUID();
  const sealedHash = await sha256Hex(user.id + "|" + body.kind + "|" +
    String(body.title) + "|" + (body.description || ""));
  await env.DB.prepare(
    `INSERT INTO creations (id, creator_id, kind, title, description, link_url, sealed_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(id, user.id, body.kind, String(body.title).slice(0, 160),
    body.description ? String(body.description).slice(0, 2000) : null,
    body.link_url && /^https:\/\//.test(body.link_url) ? String(body.link_url).slice(0, 500) : null,
    sealedHash).run();
  await audit(env, "user:" + user.id, "creation.published", body.kind + " id=" + id);
  return json(req, { creation: { id, kind: body.kind, title: body.title,
    sealed_hash: sealedHash, credited_to: user.id } }, 201);
}

// Collaborative text revisions use existing creations as v1 and existing
// accepted invitations as explicit, per-creation permission to contribute.
async function stackHistory(req,env,id) {
  const user=await requireUser(req,env);
  if (!user) return json(req,{error:"Sign in required"},401);
  const root=await env.DB.prepare(`SELECT c.id,c.title,c.description,c.creator_id,c.created_at
    FROM creations c JOIN users u ON u.id=c.creator_id
    WHERE c.id=? AND c.kind='stack' AND (u.id=? OR (${PUBLIC_USER}))
    AND NOT EXISTS(SELECT 1 FROM labels WHERE target_type='creation' AND target_id=c.id AND label IN ('hold','remove'))`)
    .bind(id,user.id).first();
  if (!root || await isBlockedEither(env,user.id,root.creator_id))
    return json(req,{error:"Stack unavailable"},404);
  const owner=user.id===root.creator_id;
  if (req.method==="POST") {
    const body=await req.json().catch(()=>null);
    if (body?.consent!==true || !Number.isSafeInteger(body.parent) || body.parent<1 ||
        typeof body.text!=="string" || !body.text.trim() || body.text.length>2000)
      return json(req,{error:"Confirm credit and provide parent version and text"},400);
    if (!owner && (user.is_teen || !await env.DB.prepare(
      `SELECT 1 FROM collaborators c JOIN users u ON u.id=c.user_id
       WHERE c.creation_id=? AND c.user_id=? AND c.status='accepted' AND ${PUBLIC_USER}`)
      .bind(id,user.id).first())) return json(req,{error:"Accepted invitation required"},403);
    const result=await env.DB.prepare(`INSERT OR IGNORE INTO stack_versions(creation_id,version,author_id,body)
      SELECT ?,?,?,? WHERE ?=(SELECT COALESCE(MAX(version),1) FROM stack_versions WHERE creation_id=?)`)
      .bind(id,body.parent+1,user.id,body.text.trim(),body.parent,id).run();
    if (!result.meta.changes) return json(req,{error:"Reload latest version"},409);
    return json(req,{version:body.parent+1,credited_to:user.id,origin:root.creator_id},201);
  }
  const history=await env.DB.prepare(`SELECT v.version,v.created_at,
    CASE WHEN u.id=?1 OR (${PUBLIC_USER} AND NOT EXISTS(SELECT 1 FROM blocks WHERE
      (blocker_id=?1 AND blocked_id=u.id) OR (blocked_id=?1 AND blocker_id=u.id)))
      THEN v.author_id END AS credited_to,v.body
    FROM stack_versions v LEFT JOIN users u ON v.author_id=u.id
    WHERE v.creation_id=?2 ORDER BY v.version DESC LIMIT 100`).bind(user.id,id).all();
  return json(req,{origin:root,versions:history.results.map(v=>v.credited_to?v:{version:v.version,unavailable:true})});
}

async function listCreations(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const kind = url.searchParams.get("kind") || "";
  const rows=await env.DB.prepare(
    `SELECT c.id,c.kind,c.title,c.description,c.link_url,c.sealed_hash,c.created_at,u.display_name AS creator_name,c.creator_id
     FROM creations c JOIN users u ON u.id=c.creator_id
     WHERE (?1='' OR c.kind=?1) AND (c.creator_id=?2 OR (${PUBLIC_USER}))
     AND NOT EXISTS(SELECT 1 FROM blocks WHERE (blocker_id=?2 AND blocked_id=u.id) OR (blocked_id=?2 AND blocker_id=u.id))
     AND NOT EXISTS(SELECT 1 FROM labels WHERE target_type='creation' AND target_id=c.id AND label IN ('hold','remove'))
     ORDER BY c.created_at DESC LIMIT 50`).bind(kind,user.id).all();
  return json(req, { creations: rows.results || [] });
}

// Collaborations: invite others onto a creation; credit stays with everyone.
async function inviteCollaborator(req, env, creationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const creation = await env.DB.prepare(
    "SELECT creator_id FROM creations WHERE id = ?").bind(creationId).first();
  if (!creation) return json(req, { error: "creation not found" }, 404);
  if (creation.creator_id !== user.id) {
    return json(req, { error: "only the creator invites collaborators" }, 403);
  }
  if (!(await creatorControlAllowed(env, creation.creator_id, "allow_collab_invites")))
    return json(req, { error: "creator has collaboration invites closed" }, 403);
  const body = await req.json().catch(() => null);
  if (!body || !body.user_id) return json(req, { error: "user_id required" }, 400);
  if (user.is_teen || await isBlockedEither(env,user.id,body.user_id) ||
      !await env.DB.prepare(`SELECT 1 FROM users u WHERE u.id=? AND ${PUBLIC_USER}`).bind(body.user_id).first() ||
      !await creatorControlAllowed(env,body.user_id,"allow_collab_invites"))
    return json(req,{error:"Collaborator unavailable"},403);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO collaborators (id, creation_id, user_id, role, status)
     VALUES (?, ?, ?, ?, 'invited')`
  ).bind(id, creationId, String(body.user_id),
    body.role ? String(body.role).slice(0, 60) : "collaborator").run();
  await audit(env, "user:" + user.id, "collaboration.invited", "creation=" + creationId);
  return json(req, { invited: true }, 201);
}

async function respondCollaboration(req, env, creationId, accept) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    `SELECT id FROM collaborators WHERE creation_id = ? AND user_id = ? AND status = 'invited'`
  ).bind(creationId, user.id).first();
  if (!row) return json(req, { error: "no pending invitation" }, 404);
  await env.DB.prepare("UPDATE collaborators SET status = ? WHERE id = ?")
    .bind(accept ? "accepted" : "declined", row.id).run();
  return json(req, { status: accept ? "accepted" : "declined" });
}

// Creator submissions + suggestions: contributor content queue, human-reviewed.
async function createSubmission(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const kinds = ["content", "suggestion", "feature", "lesson", "event"];
  if (!body || !kinds.includes(body.kind) || !body.title) {
    return json(req, { error: "kind (" + kinds.join("|") + ") and title required" }, 400);
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO submissions (id, submitter_id, kind, title, body, status)
     VALUES (?, ?, ?, ?, ?, 'open')`
  ).bind(id, user.id, body.kind, String(body.title).slice(0, 160),
    body.body ? String(body.body).slice(0, 4000) : null).run();
  await audit(env, "user:" + user.id, "submission.created", body.kind + " id=" + id);
  return json(req, { submission: { id, status: "open" } }, 201);
}

async function listSubmissions(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT s.id, s.kind, s.title, s.body, s.status, s.created_at,
            u.display_name AS submitter_name
     FROM submissions s JOIN users u ON u.id = s.submitter_id
     WHERE s.status = 'open'
       AND s.id NOT IN (SELECT target_id FROM labels
             WHERE target_type = 'submission' AND label IN ('hold', 'remove'))
     ORDER BY s.created_at DESC LIMIT 50`
  ).all();
  return json(req, { submissions: rows.results || [] });
}

async function adminReviewSubmission(req, env, submissionId) {
  const admin = authenticateAdmin(req, env);
  if (!admin.ok) return json(req, { error: admin.message }, admin.status);
  const body = await req.json().catch(() => null);
  if (!body || !["accepted", "declined", "featured"].includes(body.status)) {
    return json(req, { error: "status (accepted|declined|featured) required" }, 400);
  }
  await env.DB.prepare("UPDATE submissions SET status = ? WHERE id = ?")
    .bind(body.status, submissionId).run();
  await audit(env, "human-admin", "submission.reviewed", submissionId + " " + body.status);
  return json(req, { id: submissionId, status: body.status });
}

async function followRequestRespond(req, env, followerId, approve) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    "SELECT 1 AS x FROM follow_requests WHERE follower_id = ? AND followee_id = ?"
  ).bind(followerId, user.id).first();
  if (!row) return json(req, { error: "no pending request" }, 404);
  await env.DB.prepare(
    "DELETE FROM follow_requests WHERE follower_id = ? AND followee_id = ?"
  ).bind(followerId, user.id).run();
  if (approve) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)"
    ).bind(followerId, user.id).run();
  }
  await audit(env, "user:" + user.id,
    approve ? "social.follow_approved" : "social.follow_declined", "follower=" + followerId);
  return json(req, { approved: approve });
}

async function followRequestsList(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT u.id, u.display_name FROM follow_requests fr
     JOIN users u ON u.id = fr.follower_id WHERE fr.followee_id = ?`
  ).bind(user.id).all();
  return json(req, { requests: rows.results || [] });
}


// Creator monetization: creators connect their OWN payment accounts.
// Atlas stores only public payment links/handles — never keys, never
// processes money. Support buttons link straight to the creator.
async function setPayoutProfile(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  // Payment providers require account holders to be 18+. Enforced here on
  // Atlas, not just hidden in the page.
  if (user.is_teen) {
    return json(req, { error: "monetization is available for adult accounts (18+)" }, 403);
  }
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "body required" }, 400);
  const clean = (v, re, max) => {
    if (v === undefined || v === null || v === "") return null;
    const s = String(v).trim().slice(0, max);
    return re.test(s) ? s : undefined;
  };
  const stripe = clean(body.stripe_link, /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/, 300);
  const paypal = clean(body.paypal_link, /^https:\/\/(www\.)?paypal\.(com|me)\/[A-Za-z0-9_\-./]+$/, 300);
  const cashapp = clean(body.cashapp_tag, /^\$[A-Za-z][A-Za-z0-9_]{0,19}$/, 21);
  const applepay = clean(body.apple_pay_note, /^[\x20-\x7E]{1,120}$/, 120);
  const xpay = clean(body.x_pay_handle, /^@?[A-Za-z0-9_]{1,15}$/, 16);
  // MetaMask wallet address (public address only — never keys). Creator
  // onboards via MetaMask Embedded Wallets (social/email sign-in,
  // non-custodial); Atlas stores only the public wallet address.
  const metamask = clean(body.metamask_wallet, /^0x[0-9a-fA-F]{40}$/, 42);
  if ([stripe, paypal, cashapp, applepay, xpay, metamask].includes(undefined)) {
    return json(req, { error: "invalid payment link or handle format" }, 400);
  }
  await env.DB.prepare(
    `INSERT INTO payout_profiles (user_id, stripe_link, paypal_link, cashapp_tag, apple_pay_note, x_pay_handle, metamask_wallet, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET stripe_link = excluded.stripe_link,
       paypal_link = excluded.paypal_link, cashapp_tag = excluded.cashapp_tag,
       apple_pay_note = excluded.apple_pay_note, x_pay_handle = excluded.x_pay_handle,
       metamask_wallet = excluded.metamask_wallet,
       updated_at = datetime('now')`
  ).bind(user.id, stripe, paypal, cashapp, applepay, xpay, metamask).run();
  await audit(env, "user:" + user.id, "creator.payout_profile_set",
    ["stripe", "paypal", "cashapp", "applepay", "xpay", "metamask"]
      .filter((k, i) => [stripe, paypal, cashapp, applepay, xpay, metamask][i]).join(",") || "none");
  return json(req, { payout_profile: { stripe_link: stripe, paypal_link: paypal,
    cashapp_tag: cashapp, apple_pay_note: applepay, x_pay_handle: xpay,
    metamask_wallet: metamask } });
}

async function getPayoutProfile(req, env, userId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const target = await env.DB.prepare(
    "SELECT is_teen FROM users WHERE id = ?").bind(userId).first();
  if (!target || target.is_teen) return json(req, { payout_profile: null });
  const row = await env.DB.prepare(
    `SELECT stripe_link, paypal_link, cashapp_tag, apple_pay_note, x_pay_handle, metamask_wallet
     FROM payout_profiles WHERE user_id = ?`).bind(userId).first();
  return json(req, { payout_profile: row || null });
}



// ---- Stripe Connect creator payments (Cory directive Dec 11, 2026) ----
// Stripe is the regulated party: Atlas never holds or moves funds.
// Direct platform fee 0%. Fails closed (503) until
// STRIPE_SECRET_KEY is configured via secure entry.
const AUTOMATIC_SPLITS = false;
const PLATFORM_FEE_PERCENT = 0;
const DISCOVERY_FEE_PERCENT = 70;
const earnings = Object.freeze({
  direct_creator_pct:100-PLATFORM_FEE_PERCENT, marketplace_creator_pct:100-DISCOVERY_FEE_PERCENT,
  automatic_splits:AUTOMATIC_SPLITS,
  summary:"Creators receive 100% of direct sales and 30% of marketplace-discovered sales before processing fees, refunds and applicable taxes, unless a written agreement specifies otherwise. Automatic splits are disabled."
});

async function stripeApi(env, path, params, idemKey) {
  const body = new URLSearchParams();
  const add = (k, v) => {
    if (v === undefined || v === null) return;
    if (typeof v === "object") {
      for (const [sk, sv] of Object.entries(v)) add(k + "[" + sk + "]", sv);
    } else body.append(k, String(v));
  };
  for (const [k, v] of Object.entries(params || {})) add(k, v);
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.STRIPE_SECRET_KEY,
      "Content-Type": "application/x-www-form-urlencoded",
      ...(idemKey ? { "Idempotency-Key": String(idemKey).slice(0, 255) } : {}),
    },
    body: body.toString(),
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

function connectUnconfigured(req) {
  return json(req, { error: "stripe connect not configured",
    detail: "STRIPE_SECRET_KEY pending secure entry" }, 503);
}

async function connectOnboard(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (user.is_teen) {
    return json(req, { error: "monetization is available for adult accounts (18+)" }, 403);
  }
  if (!env.STRIPE_SECRET_KEY) return connectUnconfigured(req);
  let row = await env.DB.prepare(
    "SELECT * FROM connect_accounts WHERE user_id = ?").bind(user.id).first();
  if (!row) {
    const created = await stripeApi(env, "/accounts", {
      type: "express",
      email: user.email || undefined,
      capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
      metadata: { atlas_user_id: user.id },
    }, "connect-account:" + user.id);
    if (!created.ok || !created.data.id) {
      return json(req, { error: "stripe account creation failed" }, 502);
    }
    await env.DB.prepare(
      `INSERT INTO connect_accounts (user_id, stripe_account_id, updated_at)
       VALUES (?, ?, datetime('now'))`
    ).bind(user.id, created.data.id).run();
    row = { stripe_account_id: created.data.id };
    await audit(env, "user:" + user.id, "connect.account_created", created.data.id);
  }
  const link = await stripeApi(env, "/account_links", {
    account: row.stripe_account_id,
    type: "account_onboarding",
    refresh_url: "https://quickprompt.solutions/stack?connect=refresh",
    return_url: "https://quickprompt.solutions/stack?connect=done",
  });
  if (!link.ok || !link.data.url) {
    return json(req, { error: "stripe onboarding link failed" }, 502);
  }
  return json(req, { onboarding_url: link.data.url,
    stripe_account_id: row.stripe_account_id });
}

async function connectStatus(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    "SELECT * FROM connect_accounts WHERE user_id = ?").bind(user.id).first();
  if (!row) return json(req, { connected: false, configured: Boolean(env.STRIPE_SECRET_KEY) });
  return json(req, { connected: true, configured: Boolean(env.STRIPE_SECRET_KEY),
    stripe_account_id: row.stripe_account_id,
    charges_enabled: Boolean(row.charges_enabled),
    payouts_enabled: Boolean(row.payouts_enabled),
    details_submitted: Boolean(row.details_submitted),
    platform_fee_percent: PLATFORM_FEE_PERCENT });
}

async function connectCheckout(req, env) {
  const buyer = await requireUser(req, env);
  if (!buyer) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "body required" }, 400);
  const amount = Number(body.amount_cents);
  if (!Number.isInteger(amount) || amount < 100 || amount > 10000000) {
    return json(req, { error: "amount_cents must be an integer 100..10000000" }, 400);
  }
  const creatorId = String(body.creator_id || "");
  const creator = await env.DB.prepare(
    "SELECT id, is_teen FROM users WHERE id = ?").bind(creatorId).first();
  if (!creator || creator.is_teen) return json(req, { error: "creator not available" }, 404);
  const row = await env.DB.prepare(
    "SELECT * FROM connect_accounts WHERE user_id = ?").bind(creatorId).first();
  if (!row || !row.charges_enabled) {
    return json(req, { error: "creator has not completed Stripe onboarding" }, 409);
  }
  const idem = idempotencyKey(req, body);
  if (idem.invalid) return json(req, { error: "Idempotency-Key must be 8-128 chars [A-Za-z0-9._:-]" }, 400);
  const quoteId = body.quote_id ? String(body.quote_id).slice(0, 80) : null;
  if (quoteId) {
    await ensureUsageTables(env);
    const q = await env.DB.prepare(
      "SELECT id FROM monetization_quotes WHERE id = ?").bind(quoteId).first().catch(() => null);
    if (!q || q.id !== quoteId) return json(req, { error: "unknown quote_id" }, 400);
  }
  if (!env.STRIPE_SECRET_KEY) return connectUnconfigured(req);
  const fee = splitCents(amount, PLATFORM_FEE_PERCENT).platform_cents;
  const session = await stripeApi(env, "/checkout/sessions", {
    mode: "payment",
    success_url: "https://quickprompt.solutions/stack?checkout=success",
    cancel_url: "https://quickprompt.solutions/stack?checkout=cancel",
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": amount,
    "line_items[0][price_data][product_data][name]":
      String(body.title || "QuickPrompt creator purchase").slice(0, 120),
    payment_intent_data: {
      application_fee_amount: fee,
      transfer_data: { destination: row.stripe_account_id },
    },
    metadata: { creator_id: creatorId, buyer_id: buyer.id,
      creation_id: String(body.creation_id || ""), quote_id: quoteId || "" },
  }, idem.key ? "connect-checkout:" + buyer.id + ":" + creatorId + ":" + idem.key : null);
  if (!session.ok || !session.data.url) {
    return json(req, { error: "stripe checkout failed" }, 502);
  }
  await audit(env, "user:" + buyer.id, "connect.checkout_created",
    creatorId + ":" + amount + ":" + fee);
  return json(req, { checkout_url: session.data.url, amount_cents: amount,
    platform_fee_cents: fee, creator_net_cents: amount - fee,
    quote_id: quoteId, idempotency_key_used: Boolean(idem.key),
    atlas_holds_funds: false });
}

async function integrations(req, env) {
  return json(req, {
    platform: "QuickPrompt Solutions",
    contract_version: 1,
    principle: earnings.summary,
    platform_fee_percent: PLATFORM_FEE_PERCENT,
    integrations: [
      { id: "stripe_connect", name: "Stripe Connect", status: "disabled_pending_verification",
        model: "express_onboarding_split", fee_percent: PLATFORM_FEE_PERCENT,
        endpoints: ["POST /api/connect/onboard", "GET /api/connect/status", "POST /api/connect/checkout"],
        webhook: "POST /api/webhooks/stripe (account.updated, checkout.session.completed)" },
      { id: "paypal", name: "PayPal.Me", model: "direct_link", fee_percent: PLATFORM_FEE_PERCENT, fee_terms: "see /policies/payments",
        profile_field: "paypal_link" },
      { id: "cashapp", name: "Cash App", model: "direct_handle", fee_percent: PLATFORM_FEE_PERCENT, fee_terms: "see /policies/payments",
        profile_field: "cashapp_tag" },
      { id: "apple_pay", name: "Apple Pay", model: "direct_note", fee_percent: PLATFORM_FEE_PERCENT, fee_terms: "see /policies/payments",
        profile_field: "apple_pay_note" },
      { id: "x_money", name: "X Money", model: "direct_handle", fee_percent: PLATFORM_FEE_PERCENT, fee_terms: "see /policies/payments",
        profile_field: "x_pay_handle" },
      { id: "metamask", name: "MetaMask Embedded Wallets", model: "direct_wallet",
        fee_percent: PLATFORM_FEE_PERCENT, fee_terms: "see /policies/payments", profile_field: "metamask_wallet",
        custody: "non-custodial", onboarding: "social/email sign-in, no seed phrase",
        docs: "https://docs.metamask.com/embedded-wallets" },
    ],
    open_to: earnings.summary,
    advertising: "Anyone advertising on QuickPrompt Solutions must pay QuickPrompt Solutions for that advertising.",
    teen_policy: "Monetization endpoints return 403 for teen accounts (18+).",
  });
}

// Comments + notifications (proven platform patterns, Workers+D1 shape).
async function notify(env, userId, kind, detail) {
  if (!userId) return;
  await env.DB.prepare(
    "INSERT INTO notifications (id, user_id, kind, detail) VALUES (?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), userId, kind, detail || null).run();
  try {
    await env.DB.prepare(
      "INSERT INTO push_queue (id, user_id, kind, detail) VALUES (?, ?, ?, ?)")
      .bind(crypto.randomUUID(), userId, kind, detail || null).run();
  } catch {}
}

async function createComment(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const post = await readablePost(env,user,postId);
  if (!post) return json(req, { error: "post not found" }, 404);
  if (await isBlockedEither(env, user.id, post.author_id)) {
    return json(req, { error: "not available" }, 403);
  }
  const body = await req.json().catch(() => null);
  const text = body && typeof body.body === "string" ? body.body.trim() : "";
  if (!text || text.length > 2000) {
    return json(req, { error: "comment body required, 2000 characters max" }, 400);
  }
  const contentHash = await sha256Hex(text);
  const blocked = await env.DB.prepare("SELECT sha256 FROM hash_blocklist WHERE sha256 = ?")
    .bind(contentHash).first();
  if (blocked) return json(req, { error: "content blocked by hash match" }, 403);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO comments (id, post_id, author_id, body, parent_id) VALUES (?, ?, ?, ?, ?)"
  ).bind(id, postId, user.id, text, body && body.parent_id ? String(body.parent_id) : null).run();
  await indexPostText(env, postId, user.id, text).catch(() => {});
  if (post.author_id !== user.id) {
    await notify(env, post.author_id, "comment", "post=" + postId);
  }
  await audit(env, "user:" + user.id, "social.comment", "post=" + postId);
  return json(req, { comment: { id, post_id: postId, author_id: user.id, body: text } }, 201);
}

async function listComments(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!await readablePost(env,user,postId)) return json(req,{error:"Post unavailable"},404);
  const rows = await env.DB.prepare(
    `SELECT c.id, c.body, c.created_at, u.id AS author_id, u.display_name AS author_name
     FROM comments c JOIN users u ON u.id = c.author_id
     WHERE c.post_id = ?
       AND c.id NOT IN (SELECT target_id FROM labels
             WHERE target_type = 'comment' AND label IN ('hold', 'remove'))
     ORDER BY c.created_at ASC LIMIT 200`
  ).bind(postId).all();
  return json(req, { comments: rows.results || [] });
}

async function listNotifications(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT id, kind, detail, read_at, created_at FROM notifications
     WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`
  ).bind(user.id).all();
  const unread = (rows.results || []).filter((n) => !n.read_at).length;
  return json(req, { notifications: rows.results || [], unread });
}

async function markNotificationsRead(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await env.DB.prepare(
    "UPDATE notifications SET read_at = datetime('now') WHERE user_id = ? AND read_at IS NULL"
  ).bind(user.id).run();
  return json(req, { read: true });
}


// Discovery: deterministic ranking (recency + likes + comments), no ML,
// chronological home feed untouched. Quinary label states filter first.
async function discovery(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const limit = Math.min(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 100);
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
            (julianday('now') - julianday(p.created_at)) AS age_days
     FROM posts p JOIN users u ON u.id = p.author_id
     WHERE ${PUBLIC_POST} AND ${visiblePost("?1")}
       AND p.id NOT IN (SELECT target_id FROM labels
             WHERE target_type = 'post' AND label IN ('hold', 'remove'))
     ORDER BY p.created_at DESC LIMIT 200`
  ).bind(user.id).all();
  const phi = (1 + Math.sqrt(5)) / 2;
  const ranked = (rows.results || []).map((p) => ({
    ...p,
    score: (1 + p.like_count * 2 + p.comment_count * 3) /
      Math.pow(phi, Math.max(0, p.age_days)),
  })).sort((a, b) => b.score - a.score).slice(0, limit);
  return json(req, { posts: await enrichPosts(env, user, ranked), ranking: "deterministic: engagement / phi^age_days" });
}

// ---- Dual mesh: Atlas <-> Supreme Intelligence, signed binary-dual ----
// Each runtime signs its verdict with its own Ed25519 key; a mission runs
// (status routed_dual_verified) only when BOTH signatures verify. The front
// door never decides 2-of-2 from unsigned yes/no answers.
// CPC = {(O,T,E,A) | A=Credit(O) and not Possess(E)}; D=0 iff Credit(C)=Origin;
// S=C/(D+1), C=1 => S=1/(D+1). Missions failing the gate are rejected, never routed.
function meshB64url(bytes) {
  let str = ""; for (const b of new Uint8Array(bytes)) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function meshB64urlDecode(str) {
  const t = str.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(t + "=".repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0));
}
function meshB64Decode(str) { return Uint8Array.from(atob(str), (c) => c.charCodeAt(0)); }
function canonicalVerdict(p) {
  return JSON.stringify({ v: 1, signer: p.signer, mission_id: p.mission_id, origin: p.origin,
    credit: p.credit, intent_sha256: p.intent_sha256, verdict: p.verdict,
    debt: p.debt, solvency: p.solvency, issued_at: p.issued_at });
}
async function signAtlasVerdict(env, payload) {
  const key = await crypto.subtle.importKey("pkcs8", meshB64Decode(env.ATLAS_SIGNING_PRIVATE_KEY),
    { name: "Ed25519" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("Ed25519", key, new TextEncoder().encode(canonicalVerdict(payload)));
  return { payload, signature: meshB64url(sig), algorithm: "Ed25519" };
}
async function verifySupremeVerdict(env, signed, missionId, intentHash) {
  try {
    if (!signed || !signed.payload || !signed.signature) return false;
    const p = signed.payload;
    if (p.signer !== "supreme-intelligence" || p.mission_id !== missionId ||
        p.intent_sha256 !== intentHash || p.verdict !== "approve") return false;
    if (Math.abs(Math.floor(Date.now() / 1000) - p.issued_at) > 300) return false;
    const key = await crypto.subtle.importKey("spki", meshB64Decode(env.SUPREME_PUBLIC_KEY),
      { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify("Ed25519", key, meshB64urlDecode(signed.signature),
      new TextEncoder().encode(canonicalVerdict(p)));
  } catch { return false; }
}
function meshDualConfigured(env) {
  return Boolean((env.SUPREME || env.SUPREME_INTELLIGENCE_URL) && env.ATLAS_SIGNING_PRIVATE_KEY && env.SUPREME_PUBLIC_KEY);
}
async function meshMission(req, env) {
  let auth = authenticate(req, env);
  if (!auth.ok) {
    const user = await sessionUser(req, env);
    if (user) auth = { ok: true, actor: "user:" + user.id };
    else return json(req, { error: "unauthorized" }, 401);
  }
  const perm = await checkPermission(env, auth.actor, "mesh.dual", "mesh.mission");
  if (!perm.ok) {
    await audit(env, auth.actor, "mesh.mission.denied", perm.reason);
    return json(req, { error: "no permission grant for mesh.dual" }, perm.power_escalation ? 429 : 403);
  }
  let body; try { body = await req.json(); } catch { return json(req, { error: "invalid json" }, 400); }
  const origin = String(body.origin || "").trim();
  // CPC: A = Credit(O) must be stated. Omitted credit is never defaulted
  // to origin — that would manufacture D=0/S=1 from silence.
  const credit = typeof body.credit === "string" ? body.credit.trim() : "";
  const intent = String(body.intent || "").trim();
  if (!origin || !intent || intent.length > 4000) return json(req, { error: "origin and intent (<=4000) required" }, 400);
  if (!credit) return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin", executed: false }, 400);
  const { debt, solvency } = cpcGate(origin, credit);
  if (debt > 0) {
    await audit(env, auth.actor, "mesh.mission.cra_rejected", "D=1 S=0.5 credit!=origin");
    return json(req, { error: "CRA gate: credit must equal origin", cra: { debt, solvency } }, 422);
  }
  const id = "mission_" + (await sha256Hex(auth.actor + "|" + origin + "|" + intent + "|" + Date.now() + "|" + Math.random())).slice(0, 24);
  const targets = ["atlas", "supreme-intelligence"];
  const intentHash = await sha256Hex(intent);
  let supremeStatus = "queued_no_endpoint", status = "accepted_queued", httpStatus = 201;
  let atlasVerdict = null, supremeVerdict = null;
  if (meshDualConfigured(env)) {
    atlasVerdict = await signAtlasVerdict(env, { signer: "atlas", mission_id: id, origin, credit,
      intent_sha256: intentHash, verdict: "approve", debt, solvency,
      issued_at: Math.floor(Date.now() / 1000) });
    try {
      const supremeUrl = env.SUPREME ? "https://supreme-intelligence/mission"
        : env.SUPREME_INTELLIGENCE_URL.replace(/\/$/, "") + "/mission";
      const supremeFetch = env.SUPREME ? env.SUPREME.fetch.bind(env.SUPREME) : fetch;
      const r = await supremeFetch(supremeUrl, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, origin, credit, intent, atlas_verdict: atlasVerdict }),
      });
      const data = await r.json().catch(() => ({}));
      supremeVerdict = data.supreme_verdict || null;
      if (r.ok && await verifySupremeVerdict(env, supremeVerdict, id, intentHash)) {
        supremeStatus = "delivered_signed"; status = "routed_dual_verified";
      } else if (supremeVerdict && supremeVerdict.payload && supremeVerdict.payload.verdict === "reject") {
        supremeStatus = "supreme_signed_reject"; status = "dual_rejected"; httpStatus = 422;
      } else {
        supremeStatus = "supreme_signature_unverified"; status = "dual_unverified"; httpStatus = 502;
      }
    } catch { supremeStatus = "upstream_unreachable"; status = "dual_unverified"; httpStatus = 502; }
  }
  await env.DB.prepare(
    `INSERT INTO mesh_missions (id, actor, origin, credit, intent, targets, cra_debt, cra_solvency, status, supreme_status, atlas_verdict, supreme_verdict)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(id, auth.actor, origin, credit, intent, JSON.stringify(targets), debt, solvency, status, supremeStatus,
    atlasVerdict ? JSON.stringify(atlasVerdict) : null,
    supremeVerdict ? JSON.stringify(supremeVerdict) : null).run();
  await audit(env, auth.actor, "mesh.mission." + status, id + " supreme=" + supremeStatus);
  const metering = httpStatus === 201
    ? await meterUsage(env, { actor: auth.actor, offer_id: "api_run",
        unit: "mesh_mission", unit_price_cents: GOVERNED_RUN_CENTS, ref_id: id,
        idempotency_key: idempotencyKey(req, body).key })
    : null;
  const outcome = await recordOutcome(env, { operation: "mesh.mission", execution_id: id,
    status: status === "routed_dual_verified" ? "SUCCEEDED"
      : status === "accepted_queued" ? "PENDING"
      : status === "dual_rejected" ? "FAILED" : "UNKNOWN",
    stage: "E", authority: auth.actor, initiator: auth.actor,
    authorization: { authenticated: true, actor: auth.actor, scope: "mesh.mission" },
    verification: { valid: status === "routed_dual_verified", independent: true,
      method: "dual_ed25519_signature_verification", supreme_status: supremeStatus,
      checked_at: new Date().toISOString() },
    response: { status, supreme_status: supremeStatus, cra: { debt, solvency } },
    failure_reason: status === "routed_dual_verified" ? null
      : "mission " + status + " (" + supremeStatus + ")" });
  return json(req, { metering, outcome, mission: { id, targets, status, supreme_status: supremeStatus,
    dual_verified: status === "routed_dual_verified",
    verification_state: status === "routed_dual_verified" ? "dual verified (both signatures)"
      : "Atlas-enforced, dual verification in progress",
    cra: { debt, solvency }, atlas_verdict: atlasVerdict, supreme_verdict: supremeVerdict } }, httpStatus);
}
async function meshStatus(req, env) {
  const dual = meshDualConfigured(env);
  return json(req, { mesh: "atlas<->supreme-intelligence", cra_gate: "CPC/D/S C=1",
    supreme_endpoint_configured: Boolean(env.SUPREME || env.SUPREME_INTELLIGENCE_URL),
    signed_verdicts: dual, algorithm: "Ed25519",
    verification_state: dual ? "dual signature verification configured; per-mission dual_verified on both signatures"
      : "Atlas-enforced, dual verification in progress",
    permission_model: "mesh.dual", deny_by_default: true });
}
async function meshGet(req, env, id) {
  let auth = authenticate(req, env);
  if (!auth.ok) {
    const user = await sessionUser(req, env);
    if (user) auth = { ok: true, actor: "user:" + user.id };
    else return json(req, { error: "unauthorized" }, 401);
  }
  const row = await env.DB.prepare("SELECT * FROM mesh_missions WHERE id = ?").bind(id).first();
  if (!row) return json(req, { error: "not found" }, 404);
  return json(req, { mission: row });
}



// ---- Governance + audit + governed bots (Dec 13, 2026) ----
// Bots are deterministic, read-only workers. Every bot run is deny-by-default:
// a per-bot permission grant (model "bot.<id>", task "bot.run") is required
// for service/user actors; the human admin may run them directly and that is
// audited as human authority. Bots never move money, never publish, never
// apply moderation labels, and never store the content they inspect.
const BOT_CATALOG = [
  { id: "guardian", name: "Guardian Bot", capability: "Verifies the audit hash chain and flags open reports / denial spikes",
    mode: "read-only", inputs: [] },
  { id: "auditor", name: "Auditor Bot", capability: "Audit-ledger head, totals, and action histogram (labels only, no details)",
    mode: "read-only", inputs: [] },
  { id: "attribution", name: "Attribution Bot", capability: "Seals content by SHA-256 and applies the CPC origin/credit gate (D/S); content is never stored",
    mode: "deterministic", inputs: ["origin", "credit", "content"] },
  { id: "power", name: "Power Governor Bot", capability: "Reads today's governed-execution and denial counts and recommends normal / power_escalation / stop_and_review. Power escalation means more governance power applied — never a slower platform",
    mode: "read-only", inputs: [] },
  { id: "landscape", name: "Landscape Sensor Bot", capability: "Entire-landscape posture: internal platform, registered external agents/bots/proxies, signals, quarantine, power-escalation recommendation",
    mode: "read-only", inputs: [] },
  { id: "proxy", name: "Proxy Metric Auditor Bot", capability: "Audits claimed vs observed proxy metrics for inflation; deterministic ratio verdict, nothing stored",
    mode: "deterministic", inputs: ["claimed", "observed"] },
  { id: "sentinel", name: "External Agent Sentinel Bot", capability: "Classifies an outside agent/bot/proxy: CPC origin/credit, impersonation signals, risk score, register/quarantine/human-review recommendation; nothing stored",
    mode: "deterministic", inputs: ["kind", "label", "origin", "credit", "signals"] },
  { id: "moderation", name: "Moderation Labeler Bot", capability: "Suggests ok/warn/hold for text (links, shouting, repetition, hash blocklist); a human applies any label",
    mode: "deterministic", inputs: ["text"] },
];
// Internal-only legacy bot-id resolution for back-compat. Never serialized
// in the public catalog (power escalation wording only, publicly).
const BOT_LEGACY_IDS = { slowdown: "power" };
async function countRows(env, sql, ...binds) {
  try {
    const row = await env.DB.prepare(sql).bind(...binds).first();
    return row ? Number(row.n || 0) : 0;
  } catch { return 0; }
}
async function verifyChain(env, limit = 10000) {
  const r = await env.DB.prepare(
    "SELECT seq, prev_hash, entry_hash, actor, action, detail FROM audit_ledger ORDER BY seq ASC LIMIT ?"
  ).bind(limit).all();
  const rows = r.results || [];
  let prev = "GENESIS", firstBad = null, checked = 0, seqGaps = 0, lastSeq = 0;
  for (const row of rows) {
    if (lastSeq && row.seq > lastSeq + 1) seqGaps += row.seq - lastSeq - 1;
    lastSeq = row.seq;
    const expect = await sha256Hex(prev + "|" + row.actor + "|" + row.action + "|" + (row.detail || ""));
    if (row.prev_hash !== prev || row.entry_hash !== expect) { firstBad = row.seq; break; }
    prev = row.entry_hash; checked++;
  }
  const total = await countRows(env, "SELECT COUNT(*) AS n FROM audit_ledger");
  return { ok: firstBad === null, checked, total, first_bad_seq: firstBad,
    head_hash: firstBad === null ? prev : null, seq_gaps: seqGaps,
    truncated: total > rows.length };
}

// ---- Entire-landscape governance (Dec 13, 2026) ----
// The platform governs more than its own lanes: outside agents, bots,
// proxies and proxy metrics, integrations, and attribution claims are
// registered, signalled, risk-scored, and quarantined under the same
// deny-by-default + CPC rules. Evidence/content is hashed, never stored.
// Public surfaces publish aggregate counts and posture only.
const LANDSCAPE_KINDS = ["external_agent", "bot", "proxy", "model", "platform", "integration", "creator_stack", "other"];
const LANDSCAPE_SIGNAL_WEIGHTS = { credit_mismatch: 90, impersonation: 85,
  proxy_metric_inflation: 70, rate_spike: 65, attribution_claim: 60,
  scraping: 55, model_drift: 50, bot_activity: 35, proxy_metric: 25,
  integration: 20, observation: 10,
  credential_stuffing: 80, phishing: 85, malware_indicator: 90,
  exploit_attempt: 85, known_exploited_vulnerability: 80,
  ransomware_indicator: 95, data_exfiltration: 90,
  supply_chain_compromise: 90, account_takeover: 85, fraud: 75,
  denial_of_service: 70, command_and_control: 90,
  suspicious_domain: 45, vulnerability_exposure: 55 };
// Cyber landscape policing: clues are evidence-graded observations, never
// verdicts. A clue alone never proves an attack, identity, or guilt;
// corroboration + human review govern escalation (QPS-TRUTH-001).
const LANDSCAPE_CLUE_TYPES = ["credential_stuffing","phishing",
  "malware_indicator","exploit_attempt","known_exploited_vulnerability",
  "ransomware_indicator","data_exfiltration","supply_chain_compromise",
  "account_takeover","fraud","denial_of_service","command_and_control",
  "suspicious_domain","vulnerability_exposure","impersonation","scraping",
  "bot_activity","rate_spike","observation"];
const LANDSCAPE_CLUE_SOURCES = ["platform_telemetry","guardian_sweep",
  "creator_report","customer_report","partner_feed","public_advisory",
  "researcher_report","automated_sensor","other"];
const LANDSCAPE_COVERAGE = ["internal_platform", "external_agents", "bots",
  "proxies_and_proxy_metrics", "models", "integrations", "attribution_claims",
  "dual_runtime_mesh", "cyber_attack_clues", "malware_and_phishing",
  "credential_and_account_attacks", "supply_chain_and_vulnerabilities"];
async function ensureLandscapeTables(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS landscape_entities (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, label TEXT NOT NULL,
    origin TEXT, credit TEXT, capability TEXT, status TEXT NOT NULL DEFAULT 'observed',
    risk_score INTEGER NOT NULL DEFAULT 0, seen_count INTEGER NOT NULL DEFAULT 1,
    first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS landscape_signals (
    id TEXT PRIMARY KEY, entity_id TEXT NOT NULL, signal_type TEXT NOT NULL,
    risk_score INTEGER NOT NULL DEFAULT 0, evidence_sha256 TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS landscape_clues (
    id TEXT PRIMARY KEY, clue_type TEXT NOT NULL, indicator_sha256 TEXT NOT NULL,
    evidence_sha256 TEXT, source TEXT NOT NULL, confidence INTEGER NOT NULL DEFAULT 0,
    severity INTEGER NOT NULL DEFAULT 0, corroboration_count INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending', entity_id TEXT,
    first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(clue_type, indicator_sha256))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS landscape_clue_reports (
    id TEXT PRIMARY KEY, clue_id TEXT NOT NULL, source TEXT NOT NULL,
    reporter_sha256 TEXT NOT NULL, evidence_sha256 TEXT,
    confidence INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(clue_id, source, reporter_sha256))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS landscape_kev_entries (
    cve_id TEXT PRIMARY KEY, clue_id TEXT, vendor_project TEXT, product TEXT,
    vulnerability_name TEXT, date_added TEXT, due_date TEXT,
    known_ransomware_campaign_use TEXT, required_action TEXT,
    catalog_version TEXT, synced_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
}
function cleanLandscapeLabel(v, max = 120) {
  return sanitizeAuditText(String(v || "").trim()).slice(0, max);
}
async function landscapeEntityId(kind, label, origin) {
  return "ent_" + (await sha256Hex(kind + "|" + label.toLowerCase() + "|" +
    String(origin || "").toLowerCase())).slice(0, 24);
}
function landscapeImpersonation(label, origin) {
  const l = String(label || "").toLowerCase(), o = String(origin || "").toLowerCase();
  const claimsPlatform = /quickprompt|quick prompt|cra protocol|atlas|supreme intelligence/.test(l);
  const platformOrigin = /quickprompt|cory miller/.test(o);
  return claimsPlatform && !platformOrigin;
}
async function getLandscapeEntity(env, id) {
  try {
    return await env.DB.prepare("SELECT * FROM landscape_entities WHERE id = ?")
      .bind(String(id || "").slice(0, 80)).first();
  } catch { return null; }
}
async function landscapePosture(env) {
  try { await ensureLandscapeTables(env); } catch {}
  const [entities, quarantined, blocked, signals24, highSignals24, denialsToday, clues24, corroboratedClues] =
    await Promise.all([
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_entities"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_entities WHERE status = 'quarantined'"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_entities WHERE status = 'blocked'"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_signals WHERE created_at > datetime('now','-1 day')"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_signals WHERE created_at > datetime('now','-1 day') AND risk_score >= 70"),
      countRows(env, "SELECT COUNT(*) AS n FROM audit_ledger WHERE date(created_at) = date('now') AND (action LIKE '%.denied' OR action LIKE '%.cra_rejected')"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_clues WHERE last_seen_at > datetime('now','-1 day')"),
      countRows(env, "SELECT COUNT(*) AS n FROM landscape_clues WHERE status = 'corroborated'"),
    ]);
  const byKind = {}, byStatus = {}, signalsByType = {};
  try {
    const r = await env.DB.prepare(
      "SELECT kind, COUNT(*) AS n FROM landscape_entities GROUP BY kind").all();
    for (const x of r.results || []) if (LANDSCAPE_KINDS.includes(x.kind)) byKind[x.kind] = Number(x.n);
  } catch {}
  try {
    const r = await env.DB.prepare(
      "SELECT status, COUNT(*) AS n FROM landscape_entities GROUP BY status").all();
    for (const x of r.results || []) if (["observed","registered","verified","quarantined","blocked"].includes(x.status)) byStatus[x.status] = Number(x.n);
  } catch {}
  try {
    const r = await env.DB.prepare(
      "SELECT signal_type, COUNT(*) AS n FROM landscape_signals WHERE created_at > datetime('now','-1 day') GROUP BY signal_type").all();
    for (const x of r.results || []) if (x.signal_type in LANDSCAPE_SIGNAL_WEIGHTS) signalsByType[x.signal_type] = Number(x.n);
  } catch {}
  const posture = (blocked > 0 || highSignals24 >= 10 || denialsToday >= 50)
    ? "stop_and_review"
    : (quarantined > 0 || highSignals24 >= 3 || denialsToday >= 10)
      ? "power_escalation" : (signals24 > 0 || entities > 0) ? "elevated" : "normal";
  return { posture, power_semantics: "power_escalation means more governance power applied — more verification, audit, and human authority. It never means the platform slows down.", recommendation: posture === "normal" || posture === "elevated"
      ? "normal" : posture,
    coverage: LANDSCAPE_COVERAGE,
    counts: { landscape_entities: entities, quarantined, blocked,
      signals_24h: signals24, high_risk_signals_24h: highSignals24,
      denials_today: denialsToday, cyber_clues_24h: clues24,
      corroborated_clues: corroboratedClues },
    entities_by_kind: byKind, entities_by_status: byStatus,
    signals_24h_by_type: signalsByType };
}
async function landscapeGrant(req, env, model) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return { error: json(req, { error: "unauthorized" }, 401) };
  if (auth.human_admin) return { auth, budget: null };
  const perm = await checkPermission(env, auth.actor, model, "landscape.write");
  if (!perm.ok) {
    await audit(env, auth.actor, "landscape.denied", "model=" + model + " " + perm.reason);
    return { error: json(req, { error: perm.power_escalation
        ? "power escalation: daily budget cap reached — more governance power applied, platform does not slow down" : "no permission grant for " + model,
      permission_model: model, permission_task: "landscape.write" },
      perm.power_escalation ? 429 : 403) };
  }
  return { auth, budget: { used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day } };
}
async function landscapeRegister(req, env) {
  const g = await landscapeGrant(req, env, "landscape.register");
  if (g.error) return g.error;
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "invalid json" }, 400);
  const kind = LANDSCAPE_KINDS.includes(body.kind) ? body.kind : null;
  const label = cleanLandscapeLabel(body.label);
  const origin = cleanLandscapeLabel(body.origin);
  // CPC: A = Credit(O) must be stated. Omitted credit is never defaulted
  // to origin — that would manufacture D=0/S=1 and a clean registration
  // from silence.
  const credit = typeof body.credit === "string" ? cleanLandscapeLabel(body.credit) : "";
  const capability = cleanLandscapeLabel(body.capability, 200);
  if (!kind || !label || !origin)
    return json(req, { error: "kind (enum), label, and origin are required" }, 400);
  if (!credit)
    return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin", executed: false }, 400);
  const { debt } = cpcGate(origin, credit);
  const impersonation = landscapeImpersonation(label, origin);
  const risk = landscapeRiskScore({ debt, impersonation, kind });
  const status = (debt || impersonation) ? "quarantined" : "registered";
  await ensureLandscapeTables(env);
  const id = await landscapeEntityId(kind, label, origin);
  const existing = await getLandscapeEntity(env, id);
  if (existing) {
    const nextStatus = existing.status === "blocked" || existing.status === "quarantined"
      ? existing.status : status;
    await env.DB.prepare(`UPDATE landscape_entities SET seen_count = seen_count + 1,
      last_seen_at = datetime('now'), status = ?, risk_score = MAX(risk_score, ?),
      credit = ?, capability = ? WHERE id = ?`)
      .bind(nextStatus, risk, credit, capability || existing.capability, id).run();
  } else {
    await env.DB.prepare(`INSERT INTO landscape_entities
      (id, kind, label, origin, credit, capability, status, risk_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, kind, label, origin, credit, capability || null, status, risk).run();
  }
  const entity = await getLandscapeEntity(env, id);
  await audit(env, g.auth.actor, "landscape.register",
    "kind=" + kind + " status=" + (entity ? entity.status : status) + " D=" + debt);
  const metering = await meterUsage(env, { actor: g.auth.actor, offer_id: "api_run",
    unit: "landscape_register", unit_price_cents: GOVERNED_RUN_CENTS, ref_id: id,
    idempotency_key: idempotencyKey(req, body).key });
  return json(req, { entity: { id, kind, label, origin, credit,
      status: entity ? entity.status : status,
      risk_score: entity ? Number(entity.risk_score) : risk,
      seen_count: entity ? Number(entity.seen_count) : 1 },
    cra: { debt, solvency: craSolvency(debt) }, impersonation_signal: impersonation,
    governance: { deny_by_default: true, human_admin: g.auth.human_admin, budget: g.budget },
    metering }, existing ? 200 : 201);
}
async function landscapeSignal(req, env) {
  const g = await landscapeGrant(req, env, "landscape.signal");
  if (g.error) return g.error;
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "invalid json" }, 400);
  let signalType = String(body.signal_type || "");
  if (!(signalType in LANDSCAPE_SIGNAL_WEIGHTS))
    return json(req, { error: "signal_type (enum) is required",
      signal_types: Object.keys(LANDSCAPE_SIGNAL_WEIGHTS) }, 400);
  await ensureLandscapeTables(env);
  let entity = body.entity_id ? await getLandscapeEntity(env, body.entity_id) : null;
  if (!entity && body.kind && body.label && body.origin) {
    const kind = LANDSCAPE_KINDS.includes(body.kind) ? body.kind : "other";
    const label = cleanLandscapeLabel(body.label), origin = cleanLandscapeLabel(body.origin);
    // Creating an entity through a signal states a credit claim too:
    // omitted credit is never defaulted to origin (no manufactured D=0).
    const credit = typeof body.credit === "string" ? cleanLandscapeLabel(body.credit) : "";
    if (!credit)
      return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin", executed: false }, 400);
    const id = await landscapeEntityId(kind, label, origin);
    entity = await getLandscapeEntity(env, id);
    if (!entity) {
      const { debt } = cpcGate(origin, credit);
      const impersonation = landscapeImpersonation(label, origin);
      const risk = Math.max(10, landscapeRiskScore({ debt, impersonation, kind }));
      const status = (debt || impersonation) ? "quarantined" : "observed";
      await env.DB.prepare(`INSERT INTO landscape_entities
        (id, kind, label, origin, credit, status, risk_score) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .bind(id, kind, label, origin, credit, status, risk).run();
      entity = await getLandscapeEntity(env, id);
    }
  }
  if (!entity) return json(req, { error: "entity_id or kind+label+origin is required" }, 400);
  const proxyRatio = proxyRatioValue(body.claimed, body.observed);
  if (proxyRatio !== null && signalType === "proxy_metric" && proxyRatio > 1.5)
    signalType = "proxy_metric_inflation";
  const weight = LANDSCAPE_SIGNAL_WEIGHTS[signalType];
  const evidenceHash = body.evidence ? await sha256Hex(String(body.evidence).slice(0, 20000)) : null;
  const signalId = "sig_" + (await sha256Hex(entity.id + "|" + signalType + "|" +
    Date.now() + "|" + Math.random())).slice(0, 24);
  await env.DB.prepare(`INSERT INTO landscape_signals
    (id, entity_id, signal_type, risk_score, evidence_sha256) VALUES (?, ?, ?, ?, ?)`)
    .bind(signalId, entity.id, signalType, weight, evidenceHash).run();
  const nextStatus = entity.status === "blocked" ? "blocked"
    : weight >= 85 ? "quarantined" : entity.status;
  await env.DB.prepare(`UPDATE landscape_entities SET seen_count = seen_count + 1,
    last_seen_at = datetime('now'), status = ?, risk_score = MAX(risk_score, ?) WHERE id = ?`)
    .bind(nextStatus, weight, entity.id).run();
  await audit(env, g.auth.actor, "landscape.signal",
    "type=" + signalType + " status=" + nextStatus + " risk=" + weight);
  const metering = await meterUsage(env, { actor: g.auth.actor, offer_id: "api_run",
    unit: "landscape_signal", unit_price_cents: GOVERNED_RUN_CENTS, ref_id: signalId,
    idempotency_key: idempotencyKey(req, body).key });
  const posture = await landscapePosture(env);
  return json(req, { signal_id: signalId, entity_id: entity.id, signal_type: signalType,
    risk_score: weight, entity_status: nextStatus, proxy_ratio: proxyRatio,
    evidence_stored: false, evidence_sha256: evidenceHash,
    posture: posture.posture, recommendation: posture.recommendation,
    governance: { deny_by_default: true, human_admin: g.auth.human_admin, budget: g.budget },
    metering }, 201);
}

async function landscapeClue(req, env) {
  const g = await landscapeGrant(req, env, "landscape.signal");
  if (g.error) return g.error;
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "invalid json" }, 400);
  const clueType = LANDSCAPE_CLUE_TYPES.includes(body.clue_type) ? body.clue_type : null;
  const source = LANDSCAPE_CLUE_SOURCES.includes(body.source) ? body.source : null;
  const indicator = String(body.indicator || "").trim().slice(0, 500);
  if (!clueType || !source || !indicator)
    return json(req, { error: "clue_type (enum), source (enum), and indicator are required",
      clue_types: LANDSCAPE_CLUE_TYPES, sources: LANDSCAPE_CLUE_SOURCES }, 400);
  if (/(sk_live|sk_test|whsec_|BEGIN [A-Z ]*PRIVATE KEY|seed phrase|mnemonic)/i.test(indicator + " " + String(body.evidence || "")))
    return json(req, { error: "credential-shaped material refused; submit a hash or redacted indicator" }, 400);
  const confidence = clampConfidence(body.confidence);
  const severity = LANDSCAPE_SIGNAL_WEIGHTS[clueType] || 10;
  const indicatorHash = await sha256Hex(indicator.toLowerCase());
  const evidenceHash = body.evidence ? await sha256Hex(String(body.evidence).slice(0, 20000)) : null;
  await ensureLandscapeTables(env);
  let existing = null;
  try { existing = await env.DB.prepare(
    "SELECT * FROM landscape_clues WHERE clue_type = ? AND indicator_sha256 = ?")
    .bind(clueType, indicatorHash).first(); } catch {}
  const clueId = existing ? existing.id
    : "clue_" + (await sha256Hex(clueType + "|" + indicatorHash)).slice(0, 24);
  if (!existing) {
    await env.DB.prepare(`INSERT INTO landscape_clues
      (id, clue_type, indicator_sha256, evidence_sha256, source, confidence,
       severity, corroboration_count, status) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'pending')`)
      .bind(clueId, clueType, indicatorHash, evidenceHash, source, confidence, severity).run();
  }
  // Independent corroboration: only distinct (source, reporter) pairs count.
  // Same-source/same-reporter repeats never inflate corroboration.
  const reporterHash = await sha256Hex("reporter|" + String(g.auth.actor || "unknown"));
  const reportId = "rep_" + (await sha256Hex(clueId + "|" + source + "|" + reporterHash)).slice(0, 24);
  await env.DB.prepare(`INSERT OR IGNORE INTO landscape_clue_reports
    (id, clue_id, source, reporter_sha256, evidence_sha256, confidence)
    VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(reportId, clueId, source, reporterHash, evidenceHash, confidence).run();
  const corr = await clueCorroboration(env, clueId);
  const bestConfidence = Math.max(confidence, Number(existing ? existing.confidence || 0 : 0));
  const kevBacked = corr.sources.includes("public_advisory") &&
    clueType === "known_exploited_vulnerability";
  const status = clueCorroborated(bestConfidence, corr.independent_sources, kevBacked)
    ? "corroborated" : "pending";
  await env.DB.prepare(`UPDATE landscape_clues SET corroboration_count = ?,
    confidence = ?, status = ?, last_seen_at = datetime('now'),
    evidence_sha256 = COALESCE(?, evidence_sha256) WHERE id = ?`)
    .bind(corr.independent_sources, bestConfidence, status, evidenceHash, clueId).run();
  const corroboration = corr.independent_sources;
  await audit(env, g.auth.actor, "landscape.clue",
    "type=" + clueType + " status=" + status + " independent_sources=" + corroboration);
  const metering = await meterUsage(env, { actor: g.auth.actor, offer_id: "api_run",
    unit: "landscape_clue", unit_price_cents: GOVERNED_RUN_CENTS, ref_id: clueId,
    idempotency_key: idempotencyKey(req, body).key });
  return json(req, { clue_id: clueId, clue_type: clueType, source,
    status, outcome: status === "corroborated" ? "PENDING" : "UNKNOWN",
    confidence, severity, corroboration_count: corroboration,
    independent_sources: corr.independent_sources,
    independent_reporters: corr.independent_reporters,
    report_count: corr.report_count, sources: corr.sources,
    corroboration_rule: "distinct_sources_only_same_source_repeats_never_count",
    indicator_stored: false, indicator_sha256: indicatorHash,
    evidence_stored: false, evidence_sha256: evidenceHash,
    verdict: "clue_only_not_proof",
    escalation: status === "corroborated"
      ? "human_review_required_before_any_enforcement"
      : "awaiting_corroboration",
    safeguards: ["no_public_accusation", "no_auto_block_on_clue_alone",
      "human_authority_supreme", "qps_truth_001"],
    metering }, existing ? 200 : 201);
}

async function clueCorroboration(env, clueId) {
  let rows = [];
  try {
    const r = await env.DB.prepare(
      "SELECT source, reporter_sha256, evidence_sha256, confidence, created_at FROM landscape_clue_reports WHERE clue_id = ? ORDER BY created_at ASC")
      .bind(clueId).all();
    rows = r.results || [];
  } catch {}
  const sources = [...new Set(rows.map((x) => x.source))];
  const reporters = [...new Set(rows.map((x) => x.reporter_sha256))];
  return { report_count: rows.length, independent_sources: sources.length,
    independent_reporters: reporters.length, sources, reports: rows };
}
// CISA Known Exploited Vulnerabilities (KEV) adapter. Public CC0 feed, no key.
// Sync is idempotent: re-syncing the same catalog never inflates corroboration
// (one public_advisory report per CVE from the kev_adapter reporter identity).
const KEV_FEED_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";
async function kevSync(req, env) {
  const g = await landscapeGrant(req, env, "landscape.signal");
  if (g.error) return g.error;
  const body = await req.json().catch(() => ({}));
  const limit = Math.min(200, Math.max(1, Number(body && body.limit) || 50));
  const feedUrl = String(env.KEV_FEED_URL || KEV_FEED_URL);
  let feed;
  try {
    const res = await fetch(feedUrl, { headers: { accept: "application/json" } });
    if (!res.ok) return json(req, { error: "kev_feed_unavailable", status: res.status,
      outcome: "UNKNOWN" }, 502);
    feed = await res.json();
  } catch {
    return json(req, { error: "kev_feed_unreachable", outcome: "UNKNOWN" }, 502);
  }
  const vulns = Array.isArray(feed && feed.vulnerabilities) ? feed.vulnerabilities : null;
  if (!vulns) return json(req, { error: "kev_feed_malformed", outcome: "UNKNOWN" }, 502);
  const catalogVersion = cleanLandscapeLabel(feed.catalogVersion, 40);
  const sorted = vulns.filter((v) => /^CVE-\d{4}-\d{4,}$/i.test(String(v && v.cveID || "")))
    .sort((a, b) => String(b.dateAdded || "").localeCompare(String(a.dateAdded || "")))
    .slice(0, limit);
  await ensureLandscapeTables(env);
  let inserted = 0, updated = 0;
  for (const v of sorted) {
    const cve = String(v.cveID).toUpperCase();
    const ransomware = String(v.knownRansomwareCampaignUse || "Unknown") === "Known";
    const severity = ransomware ? 95 : 80;
    const indicatorHash = await sha256Hex(cve.toLowerCase());
    const clueId = "clue_" + (await sha256Hex(
      "known_exploited_vulnerability|" + indicatorHash)).slice(0, 24);
    const evidenceHash = await sha256Hex(JSON.stringify([cve, v.dateAdded || "",
      v.dueDate || "", v.knownRansomwareCampaignUse || "", catalogVersion]));
    let existing = null;
    try { existing = await env.DB.prepare(
      "SELECT id FROM landscape_clues WHERE clue_type = ? AND indicator_sha256 = ?")
      .bind("known_exploited_vulnerability", indicatorHash).first(); } catch {}
    if (existing) {
      updated++;
      await env.DB.prepare(`UPDATE landscape_clues SET severity = MAX(severity, ?),
        confidence = MAX(confidence, 95), last_seen_at = datetime('now'),
        evidence_sha256 = ? WHERE id = ?`)
        .bind(severity, evidenceHash, existing.id).run();
    } else {
      inserted++;
      await env.DB.prepare(`INSERT INTO landscape_clues
        (id, clue_type, indicator_sha256, evidence_sha256, source, confidence,
         severity, corroboration_count, status)
        VALUES (?, 'known_exploited_vulnerability', ?, ?, 'public_advisory', 95, ?, 1, 'pending')`)
        .bind(clueId, indicatorHash, evidenceHash, severity).run();
    }
    const reporterHash = await sha256Hex("reporter|kev_adapter:cisa");
    const reportId = "rep_" + (await sha256Hex(clueId +
      "|public_advisory|" + reporterHash)).slice(0, 24);
    await env.DB.prepare(`INSERT OR IGNORE INTO landscape_clue_reports
      (id, clue_id, source, reporter_sha256, evidence_sha256, confidence)
      VALUES (?, ?, 'public_advisory', ?, ?, 95)`)
      .bind(reportId, clueId, reporterHash, evidenceHash).run();
    await env.DB.prepare(`INSERT INTO landscape_kev_entries
      (cve_id, clue_id, vendor_project, product, vulnerability_name, date_added,
       due_date, known_ransomware_campaign_use, required_action, catalog_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(cve_id) DO UPDATE SET clue_id = excluded.clue_id,
        vendor_project = excluded.vendor_project, product = excluded.product,
        vulnerability_name = excluded.vulnerability_name,
        date_added = excluded.date_added, due_date = excluded.due_date,
        known_ransomware_campaign_use = excluded.known_ransomware_campaign_use,
        required_action = excluded.required_action,
        catalog_version = excluded.catalog_version, synced_at = datetime('now')`)
      .bind(cve, clueId, cleanLandscapeLabel(v.vendorProject),
        cleanLandscapeLabel(v.product), cleanLandscapeLabel(v.vulnerabilityName, 200),
        cleanLandscapeLabel(v.dateAdded, 20), cleanLandscapeLabel(v.dueDate, 20),
        cleanLandscapeLabel(v.knownRansomwareCampaignUse, 20),
        cleanLandscapeLabel(v.requiredAction, 300), catalogVersion).run();
  }
  await audit(env, g.auth.actor, "landscape.kev_sync",
    "catalog=" + catalogVersion + " processed=" + sorted.length +
    " inserted=" + inserted + " updated=" + updated);
  return json(req, { adapter: "cisa_kev", catalog_version: catalogVersion,
    feed_total: vulns.length, processed: sorted.length, inserted, updated,
    idempotent: true, corroboration_inflation: false,
    outcome: "PENDING",
    note: "KEV listing is CISA-confirmed exploitation of a vulnerability, not proof any specific system is compromised. Human review governs escalation." });
}
async function kevList(req, env, url) {
  await ensureLandscapeTables(env).catch(() => {});
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 25) || 25));
  let rows = [], total = 0, catalogVersion = null, lastSync = null;
  try {
    const r = await env.DB.prepare(`SELECT cve_id, vendor_project, product,
      vulnerability_name, date_added, due_date, known_ransomware_campaign_use,
      catalog_version, synced_at FROM landscape_kev_entries
      ORDER BY date_added DESC LIMIT ?`).bind(limit).all();
    rows = r.results || [];
    total = await countRows(env, "SELECT COUNT(*) AS n FROM landscape_kev_entries");
    if (rows.length) { catalogVersion = rows[0].catalog_version; lastSync = rows[0].synced_at; }
  } catch {}
  return json(req, { adapter: "cisa_kev", source: "CISA Known Exploited Vulnerabilities catalog (public feed)",
    catalog_version: catalogVersion, entries_stored: total, last_sync_at: lastSync,
    entries: rows,
    honest_state: total ? "KEV entries synced from CISA feed; listing confirms exploitation in the wild, not compromise of any specific system."
      : "KEV adapter live; no sync has run yet, so zero entries are claimed." });
}
// Referral packet: evidence-graded, human-review export for registrar /
// platform / law-enforcement referral. Generated, never auto-sent; a clue is
// never presented as proof of identity, guilt, or compromise.
async function adminReferralPacket(req, env, clueId) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  await ensureLandscapeTables(env);
  let clue = null;
  try { clue = await env.DB.prepare("SELECT * FROM landscape_clues WHERE id = ?")
    .bind(String(clueId || "").slice(0, 80)).first(); } catch {}
  if (!clue) return json(req, { error: "clue not found", outcome: "UNKNOWN" }, 404);
  const corr = await clueCorroboration(env, clue.id);
  let kev = null;
  try { kev = await env.DB.prepare(
    "SELECT cve_id, vendor_project, product, vulnerability_name, date_added, due_date, known_ransomware_campaign_use, required_action, catalog_version FROM landscape_kev_entries WHERE clue_id = ?")
    .bind(clue.id).first(); } catch {}
  const ready = clue.status === "corroborated";
  const packet = {
    packet_type: "cyber_landscape_referral",
    standard: "QPS-TRUTH-001",
    generated_at: new Date().toISOString(),
    readiness: ready ? "ready_for_human_review"
      : "not_ready_insufficient_independent_corroboration",
    outcome: "PENDING",
    clue: { clue_id: clue.id, clue_type: clue.clue_type, status: clue.status,
      confidence: Number(clue.confidence || 0), severity: Number(clue.severity || 0),
      indicator_sha256: clue.indicator_sha256,
      evidence_sha256: clue.evidence_sha256 || null,
      indicator_stored_raw: false,
      first_seen_at: clue.first_seen_at, last_seen_at: clue.last_seen_at },
    corroboration: { rule: "distinct_sources_only_same_source_repeats_never_count",
      independent_sources: corr.independent_sources,
      independent_reporters: corr.independent_reporters,
      report_count: corr.report_count, sources: corr.sources,
      reports: corr.reports.map((r) => ({ source: r.source,
        reporter_sha256: r.reporter_sha256,
        evidence_sha256: r.evidence_sha256 || null,
        confidence: Number(r.confidence || 0), created_at: r.created_at })) },
    kev_entry: kev || null,
    recommended_recipients: ["domain_registrar_abuse", "hosting_platform_abuse",
      "cisa_report", "law_enforcement_ic3"],
    human_actions_required: ["verify_indicator_out_of_band",
      "confirm_no_false_positive", "approve_recipient_and_wording",
      "send_manually_packet_is_never_auto_sent"],
    safeguards: ["clue_is_not_proof_of_identity_guilt_or_compromise",
      "no_public_accusation", "no_auto_block_on_clue_alone",
      "human_authority_supreme", "insufficient_evidence_is_unknown"],
  };
  packet.packet_sha256 = await sha256Hex(JSON.stringify(packet));
  await audit(env, "human_admin", "landscape.referral_packet",
    "clue=" + clue.id + " readiness=" + packet.readiness +
    " packet=" + packet.packet_sha256.slice(0, 16));
  return json(req, packet);
}
async function landscapePolicing(req, env) {
  const posture = await landscapePosture(env);
  return json(req, { policing: "cyber_landscape_clues",
    doctrine: "Containment Reflexion Audit (CRA Protocol) + QPS-TRUTH-001: clues are graded evidence, never verdicts; claimed success requires verified evidence, insufficient evidence is UNKNOWN.",
    clue_types: LANDSCAPE_CLUE_TYPES, sources: LANDSCAPE_CLUE_SOURCES,
    coverage: posture.coverage, posture: posture.posture, counts: posture.counts,
    pipeline: ["clue_intake_hashed", "dedupe_and_corroborate",
      "confidence_and_severity_grade", "human_review",
      "quarantine_or_block_only_on_verified_evidence",
      "kev_feed_adapter_cisa", "independent_source_corroboration", "referral_packet_for_registrar_platform_or_law_enforcement"],
    safeguards: ["indicator_and_evidence_hashed_never_stored",
      "no_public_labels_or_accusations", "no_auto_block_on_clue_alone",
      "credential_shaped_material_refused", "deny_by_default_grants",
      "hash_chained_audit", "human_authority_supreme"],
    honest_state: "Intake, grading, CISA KEV adapter, independent-source corroboration, and referral packet export live; takedown, cross-platform enforcement, and other feeds (NVD/abuse) are not connected and are never claimed as operational. Packets are generated for human review and never auto-sent." });
}
async function landscapeStatus(req, env) {
  const posture = await landscapePosture(env);
  const [missions, routed] = await Promise.all([
    countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions"),
    countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions WHERE status = 'routed_dual_verified'"),
  ]);
  return json(req, { governance: "deny-by-default", human_authority: "supreme",
    landscape: posture,
    internal: { mesh_missions: missions, dual_verified_missions: routed,
      governed_bots: BOT_CATALOG.length },
    dual_runtime: { configured: meshDualConfigured(env),
      verification_state: "Atlas-enforced, dual verification in progress" },
    note: "Aggregate counts and posture only; no entity labels or identifiers." });
}
async function adminLandscapeEntities(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  await ensureLandscapeTables(env);
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit") || 100) || 100));
  const r = await env.DB.prepare(`SELECT id, kind, label, origin, credit, capability,
    status, risk_score, seen_count, first_seen_at, last_seen_at
    FROM landscape_entities ORDER BY risk_score DESC, last_seen_at DESC LIMIT ?`)
    .bind(limit).all();
  return json(req, { entities: (r.results || []).map((e) => ({ ...e,
    label: cleanLandscapeLabel(e.label), origin: cleanLandscapeLabel(e.origin),
    credit: cleanLandscapeLabel(e.credit), capability: cleanLandscapeLabel(e.capability, 200) })),
    count: (r.results || []).length, limit });
}
async function adminLandscapeStatus(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const body = await req.json().catch(() => null);
  const status = body && ["observed","registered","verified","quarantined","blocked"].includes(body.status)
    ? body.status : null;
  if (!body || !body.entity_id || !status)
    return json(req, { error: "entity_id and status (enum) are required" }, 400);
  await ensureLandscapeTables(env);
  const entity = await getLandscapeEntity(env, body.entity_id);
  if (!entity) return json(req, { error: "not found" }, 404);
  await env.DB.prepare("UPDATE landscape_entities SET status = ? WHERE id = ?")
    .bind(status, entity.id).run();
  await audit(env, auth.actor, "landscape.status", "status=" + status + " human_admin");
  return json(req, { entity_id: entity.id, status, human_authority: "supreme" });
}

async function governanceStatus(req, env) {
  // Public transparency: aggregate counts and a truncated chain head only.
  // No actors, no details, no identifiers, no amounts.
  const [auditTotal, denials, missions, routed, labels, openReports, activeGrants, head] =
    await Promise.all([
      countRows(env, "SELECT COUNT(*) AS n FROM audit_ledger"),
      countRows(env, "SELECT COUNT(*) AS n FROM audit_ledger WHERE action LIKE '%.denied' OR action LIKE '%.cra_rejected'"),
      countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions"),
      countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions WHERE status = 'routed_dual_verified'"),
      countRows(env, "SELECT COUNT(*) AS n FROM labels"),
      countRows(env, "SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
      countRows(env, "SELECT COUNT(*) AS n FROM permissions WHERE revoked_at IS NULL AND (expires_at IS NULL OR expires_at > datetime('now'))"),
      env.DB ? env.DB.prepare("SELECT entry_hash FROM audit_ledger ORDER BY seq DESC LIMIT 1").first().catch(() => null) : null,
    ]);
  const landscape = await landscapePosture(env);
  return json(req, {
    governance: "deny-by-default", human_authority: "supreme",
    landscape_posture: landscape.posture, landscape_coverage: landscape.coverage,
    power_semantics: "power_escalation means more governance power applied — more verification, audit, and human authority. It never means the platform slows down.",
    guarantees: ["no conceptual laundering", "no credit hijacking", "no IP theft",
      "agents govern the models", "power escalation means more governance power, never a slower platform", "human authority supreme"],
    cra: { cpc: "A = Credit(O) and not Possess(E)", debt: "D=0 iff Credit=Origin",
      solvency: "S = 1/(D+1)" },
    counts: { audit_entries: auditTotal, denials, mesh_missions: missions,
      dual_verified_missions: routed, moderation_labels: labels,
      open_reports: openReports, active_permission_grants: activeGrants,
      governed_bots: BOT_CATALOG.length,
      landscape_entities: landscape.counts.landscape_entities,
      landscape_quarantined: landscape.counts.quarantined,
      landscape_signals_24h: landscape.counts.signals_24h,
      metered_executions: await countRows(env, "SELECT COUNT(*) AS n FROM usage_events"),
      audit_rail_reads: await countRows(env, "SELECT COALESCE(SUM(n),0) AS n FROM usage_counters") },
    audit_head: head ? String(head.entry_hash).slice(0, 16) : null,
  });
}
async function governanceEvaluate(req, env) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !body.model) return json(req, { error: "model is required" }, 400);
  const model = String(body.model).slice(0, 120);
  const task = String(body.task || "*").slice(0, 80);
  const origin = body.origin ? String(body.origin).slice(0, 120) : null;
  // Omitted credit is never defaulted to origin: an origin claim with no
  // stated credit fails the CPC gate (D=1); no claim at all stays
  // not_applicable via cpcGate.
  const credit = typeof body.credit === "string" && body.credit.trim()
    ? body.credit.slice(0, 120) : null;
  const gate = cpcGate(origin, credit);
  const debt = gate.debt, solvency = gate.solvency;
  const risk = ["low", "medium", "high", "critical"].includes(body.risk) ? body.risk : "low";
  const consequential = Boolean(body.consequential) || risk === "high" || risk === "critical";
  const checks = [];
  let verdict;
  const entityId = body.entity_id ? String(body.entity_id).slice(0, 80) : null;
  const landscapeEntity = entityId ? await getLandscapeEntity(env, entityId) : null;
  const landscapeBlocked = landscapeEntity &&
    ["quarantined", "blocked"].includes(landscapeEntity.status);
  const landscapeUnregistered = Boolean(body.external) && !landscapeEntity;
  if (debt > 0) {
    verdict = "deny_cpc";
    checks.push({ check: "cpc_origin_credit", result: "fail",
      detail: credit ? "credit must equal origin" : "credit is required explicitly — omitted credit is never defaulted to origin" });
  } else {
    checks.push({ check: "cpc_origin_credit", result: gate.applicable ? "pass" : "not_applicable" });
    if (auth.human_admin) {
      verdict = consequential ? "human_approval_required" : "allow";
      checks.push({ check: "permission_grant", result: "human_admin" });
    } else {
      const perm = await checkPermission(env, auth.actor, model, task);
      if (!perm.ok && perm.power_escalation) {
        verdict = "power_escalation";
        checks.push({ check: "daily_budget", result: "fail",
          used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day });
      } else if (!perm.ok) {
        verdict = "deny_no_grant";
        checks.push({ check: "permission_grant", result: "fail", detail: perm.reason });
      } else {
        verdict = consequential ? "human_approval_required" : "allow";
        checks.push({ check: "permission_grant", result: "pass",
          used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day });
      }
    }
  }
  checks.push({ check: "landscape_registry",
    result: landscapeBlocked ? "fail" : landscapeEntity ? "pass"
      : landscapeUnregistered ? "unregistered_external" : "not_applicable",
    entity_status: landscapeEntity ? landscapeEntity.status : null });
  if (landscapeBlocked && verdict !== "deny_cpc") verdict = "deny_landscape";
  else if (landscapeUnregistered && verdict === "allow") verdict = "human_approval_required";
  checks.push({ check: "consequential_action", result: consequential ? "human_approval_required" : "not_consequential", risk });
  await audit(env, auth.actor, "governance.evaluate",
    "model=" + model + " task=" + task + " verdict=" + verdict);
  const metering = (verdict === "allow" || verdict === "human_approval_required")
    ? await meterUsage(env, { actor: auth.actor, offer_id: "api_run",
        unit: "governance_evaluate", unit_price_cents: GOVERNED_RUN_CENTS,
        idempotency_key: idempotencyKey(req, body).key })
    : null;
  return json(req, { verdict, model, task, cra: { debt, solvency }, checks, metering,
    executes: false, note: "Evaluation only; nothing was executed." },
    verdict.startsWith("deny") ? 403 : verdict === "power_escalation" ? 429 : 200);
}
function botCatalog(req, env) {
  return json(req, { bots: BOT_CATALOG.map(({ aliases, ...b }) => ({ ...b,
      permission_model: "bot." + b.id, permission_task: "bot.run",
      deny_by_default: true, consequential: false })),
    run_endpoint: "POST /api/bots/<id>/run",
    governance: "per-bot grant required for service/user actors; human admin audited" });
}
async function runBotLogic(env, auth, bot, body) {
  if (bot.id === "guardian") {
    const chain = await verifyChain(env);
    const openReports = await countRows(env, "SELECT COUNT(*) AS n FROM reports WHERE status = 'open'");
    const denialsToday = await countRows(env,
      "SELECT COUNT(*) AS n FROM audit_ledger WHERE date(created_at) = date('now') AND (action LIKE '%.denied' OR action LIKE '%.cra_rejected')");
    return { verdict: chain.ok && openReports === 0 ? "clean" : "attention",
      audit_chain_ok: chain.ok, audit_checked: chain.checked, audit_total: chain.total,
      open_reports: openReports, denials_today: denialsToday };
  }
  if (bot.id === "auditor") {
    const chain = await verifyChain(env);
    let histogram = [];
    try {
      const r = await env.DB.prepare(
        "SELECT action, COUNT(*) AS n FROM audit_ledger GROUP BY action ORDER BY n DESC LIMIT 20").all();
      histogram = (r.results || []).map((x) => ({ action: x.action, count: Number(x.n) }));
    } catch {}
    return { verdict: chain.ok ? "chain_intact" : "chain_broken", audit_total: chain.total,
      checked: chain.checked, head_hash: chain.head_hash, seq_gaps: chain.seq_gaps,
      truncated: chain.truncated, action_histogram: histogram };
  }
  if (bot.id === "attribution") {
    const origin = String(body.origin || "").trim().slice(0, 120);
    const credit = typeof body.credit === "string" ? body.credit.trim().slice(0, 120) : "";
    const content = String(body.content || "");
    if (!origin || !content || content.length > 100000) {
      return { error: "origin and content (<=100000 chars) are required", status: 400 };
    }
    if (!credit) return { error: "credit is required explicitly — omitted credit is never defaulted to origin", status: 400 };
    const debt = craDebt(origin, credit);
    return { verdict: debt === 0 ? "credited_to_origin" : "cpc_rejected",
      sealed_sha256: await sha256Hex(origin + "|" + content),
      origin, credit, cra: { debt, solvency: craSolvency(debt) }, content_stored: false };
  }
  if (bot.id === "power") {
    const executions = await countRows(env,
      `SELECT COUNT(*) AS n FROM audit_ledger WHERE date(created_at) = date('now')
       AND action IN ('agent.chat.execute','bot.run','mesh.mission.routed_dual_verified','mesh.mission.accepted_queued','landscape.register','landscape.signal')`);
    const denials = await countRows(env,
      "SELECT COUNT(*) AS n FROM audit_ledger WHERE date(created_at) = date('now') AND (action LIKE '%.denied' OR action LIKE '%.cra_rejected')");
    const recommendation = denials >= 50 ? "stop_and_review" : denials >= 10 ? "power_escalation" : "normal";
    return { verdict: recommendation, executions_today: executions, denials_today: denials,
      thresholds: { power_escalation_at_denials: 10, stop_at_denials: 50 },
      power_semantics: "power_escalation means more governance power applied — more verification, audit, and human authority. It never means the platform slows down." };
  }
  if (bot.id === "landscape") {
    const [missions, routed, labels, reports, submissions, creations, posts, posture] =
      await Promise.all([
        countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions"),
        countRows(env, "SELECT COUNT(*) AS n FROM mesh_missions WHERE status = 'routed_dual_verified'"),
        countRows(env, "SELECT COUNT(*) AS n FROM labels"),
        countRows(env, "SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
        countRows(env, "SELECT COUNT(*) AS n FROM submissions WHERE status = 'open'"),
        countRows(env, "SELECT COUNT(*) AS n FROM creations"),
        countRows(env, "SELECT COUNT(*) AS n FROM posts"),
        landscapePosture(env),
      ]);
    return { verdict: posture.posture, recommendation: posture.recommendation,
      coverage: posture.coverage, landscape: posture.counts,
      entities_by_kind: posture.entities_by_kind,
      entities_by_status: posture.entities_by_status,
      signals_24h_by_type: posture.signals_24h_by_type,
      mesh_missions: missions, dual_verified_missions: routed,
      moderation_labels: labels, open_reports: reports, open_submissions: submissions,
      creations, posts, dual_runtime_configured: meshDualConfigured(env) };
  }
  if (bot.id === "proxy") {
    const claimed = Number(body.claimed), observed = Number(body.observed);
    if (!Number.isFinite(claimed) || !Number.isFinite(observed) || claimed < 0 || observed < 0)
      return { error: "claimed and observed (numbers >= 0) are required", status: 400 };
    if (observed === 0)
      return { verdict: claimed > 0 ? "no_observation" : "consistent",
        claimed, observed, ratio: null, content_stored: false };
    const ratio = proxyRatioValue(claimed, observed);
    const verdict = ratio > 1.5 ? "inflated" : ratio < 0.67 ? "underreported" : "consistent";
    return { verdict, claimed, observed, ratio,
      deviation_pct: Math.round(Math.abs(claimed - observed) / observed * 1000) / 10,
      thresholds: { inflated_above_ratio: 1.5, underreported_below_ratio: 0.67 },
      content_stored: false };
  }
  if (bot.id === "sentinel") {
    const kind = LANDSCAPE_KINDS.includes(body.kind) ? body.kind : null;
    const label = cleanLandscapeLabel(body.label);
    const origin = cleanLandscapeLabel(body.origin);
    const credit = typeof body.credit === "string" ? cleanLandscapeLabel(body.credit) : "";
    if (!kind || !label || !origin)
      return { error: "kind (enum), label, and origin are required", status: 400 };
    if (!credit) return { error: "credit is required explicitly — omitted credit is never defaulted to origin", status: 400 };
    const debt = craDebt(origin, credit);
    const impersonation = landscapeImpersonation(label, origin);
    const signalTypes = Array.isArray(body.signals)
      ? body.signals.filter((x) => x in LANDSCAPE_SIGNAL_WEIGHTS).slice(0, 20) : [];
    const risk = landscapeRiskScore({ debt, impersonation, kind,
      signals: signalTypes, weights: LANDSCAPE_SIGNAL_WEIGHTS });
    const recommendation = risk >= 85 ? "quarantine"
      : risk >= 50 ? "human_review" : "register";
    return { verdict: recommendation, kind, risk_score: risk,
      cra: { debt, solvency: craSolvency(debt) }, impersonation_signal: impersonation,
      signals: signalTypes, content_stored: false,
      note: "Classification only; registration/quarantine is a separate governed action." };
  }
  if (bot.id === "moderation") {
    const text = String(body.text || "");
    if (!text || text.length > 20000) return { error: "text (<=20000 chars) is required", status: 400 };
    const links = (text.match(/https?:\/\//gi) || []).length;
    const letters = text.replace(/[^A-Za-z]/g, "");
    const capsRatio = letters.length ? letters.replace(/[^A-Z]/g, "").length / letters.length : 0;
    const repeated = /(.)\1{7,}/.test(text);
    const hash = await sha256Hex(text);
    const blocked = await countRows(env, "SELECT COUNT(*) AS n FROM hash_blocklist WHERE sha256 = ?", hash);
    const suggestion = blocked ? "hold" : links >= 5 || repeated ? "warn" : capsRatio > 0.8 && letters.length > 40 ? "warn" : "ok";
    return { verdict: "label_suggested", suggested_label: suggestion, human_applies_label: true,
      signals: { links, caps_ratio: Math.round(capsRatio * 100) / 100, repeated_chars: repeated,
        hash_blocklisted: Boolean(blocked) }, content_stored: false };
  }
  return { error: "unknown bot", status: 404 };
}
async function botRun(req, env, botId) {
  const bot = BOT_CATALOG.find((b) => b.id === (BOT_LEGACY_IDS[botId] || botId));
  if (!bot) return json(req, { error: "unknown bot" }, 404);
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  let budget = null;
  if (!auth.human_admin) {
    let perm = await checkPermission(env, auth.actor, "bot." + bot.id, "bot.run");
    if (!perm.ok && bot.id === "power" && !perm.power_escalation) {
      const legacy = await checkPermission(env, auth.actor, "bot.slowdown", "bot.run");
      if (legacy.ok) perm = legacy;
    }
    if (!perm.ok) {
      await audit(env, auth.actor, "bot.denied", "bot=" + bot.id + " " + perm.reason);
      return json(req, { error: perm.power_escalation ? "power escalation: daily budget cap reached — more governance power applied, platform does not slow down"
          : "no permission grant for bot." + bot.id,
        permission_model: "bot." + bot.id, permission_task: "bot.run" },
        perm.power_escalation ? 429 : 403);
    }
    budget = { used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day };
  }
  const body = await req.json().catch(() => ({}));
  const result = await runBotLogic(env, auth, bot, body || {});
  if (result.error) return json(req, { error: result.error }, result.status || 400);
  const runId = "botrun_" + (await sha256Hex(auth.actor + "|" + bot.id + "|" + Date.now() + "|" + Math.random())).slice(0, 24);
  await audit(env, auth.actor, "bot.run",
    "bot=" + bot.id + " verdict=" + result.verdict + (auth.human_admin ? " human_admin" : ""));
  const metering = await meterUsage(env, { actor: auth.actor, offer_id: "api_run",
    unit: "bot_run", unit_price_cents: GOVERNED_RUN_CENTS, ref_id: runId,
    idempotency_key: idempotencyKey(req, body).key });
  const outcome = await recordOutcome(env, { operation: "bot.run", execution_id: runId,
    status: "PENDING", stage: "V", authority: auth.actor, initiator: auth.actor,
    authorization: { authenticated: true, actor: auth.actor, scope: "bot.run" },
    verification: { valid: false, independent: false,
      method: "deterministic_bot_result_pending_independent_verification",
      verdict: result.verdict },
    response: { bot: bot.id, verdict: result.verdict } });
  return json(req, { run_id: runId, bot: bot.id, name: bot.name, result, metering, outcome,
    governance: { deny_by_default: true, permission_model: "bot." + bot.id,
      human_admin: auth.human_admin, budget, consequential: false } });
}
// ---- Graph engineering: harness -> loops -> graphs -> hundreds of agents
// -> self-improving system (Dec 13, 2026) ----
// One agent is a tool. Dozens of agents are a team. A graph is how one
// human directs hundreds of governed agent slots without losing control:
// every node is a deny-by-default governed bot, every edge is declared,
// fan-out is capped and metered per node execution, a verifier node
// checks the fan-in, and the improvement loop PROPOSES changes that only
// a human can approve. The system never self-modifies code, permissions,
// money, or policy. Human authority remains supreme; credit = origin
// (CPC D=0) or the graph does not run at all.
const GRAPH_MAX_FANOUT = 256;      // agent slots per run (hundreds, capped)
const GRAPH_BATCH = 16;            // parallel nodes per batch
const GRAPH_MAX_ITERATIONS = 3;    // loop cap: observe->act->verify->propose
const GRAPH_CATALOG = [
  { id: "platform_health", name: "Platform Health Graph",
    purpose: "Parallel health sweep: audit chain, ledger, power posture, landscape",
    nodes: ["guardian", "auditor", "power", "landscape"] },
  { id: "attribution_audit", name: "Attribution Audit Graph",
    purpose: "Credit integrity: seal + CPC gate, outside-agent classification, proxy-metric check",
    nodes: ["attribution", "sentinel", "proxy"] },
  { id: "landscape_defense", name: "Landscape Defense Graph",
    purpose: "Outside-intelligence defense: landscape posture, sentinel, proxy, guardian",
    nodes: ["landscape", "sentinel", "proxy", "guardian"] },
  { id: "full_sweep", name: "Full Sweep Graph",
    purpose: "All eight governed bots in parallel, verified fan-in, improvement proposals",
    nodes: ["guardian", "auditor", "attribution", "power", "landscape", "proxy", "sentinel", "moderation"] },
];
const GRAPH_LAYERS = [
  { layer: 1, name: "harness", what: "One governed agent: deny-by-default grant, budget cap, hash-chained audit, metered execution" },
  { layer: 2, name: "loops", what: "Observe -> fan-out -> verify -> propose -> human approves -> re-measure, capped at " + GRAPH_MAX_ITERATIONS + " iterations" },
  { layer: 3, name: "graphs", what: "Declared nodes and edges: parallel fan-out, verifier fan-in, no hidden paths" },
  { layer: 4, name: "hundreds_of_agents", what: "Work items sharded across up to " + GRAPH_MAX_FANOUT + " governed agent slots per run, batched " + GRAPH_BATCH + " at a time, metered per node" },
  { layer: 5, name: "self_improving", what: "Every run scores itself and files improvement proposals; a human approves or rejects — the system never self-modifies" },
];
async function ensureGraphTables(env) {
  if (!env.DB) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS graph_runs (
    id TEXT PRIMARY KEY, graph_id TEXT NOT NULL, actor TEXT NOT NULL,
    origin TEXT, credit TEXT, goal_sha256 TEXT, node_count INTEGER NOT NULL DEFAULT 0,
    ok_count INTEGER NOT NULL DEFAULT 0, verdict TEXT, duration_ms INTEGER,
    result_sha256 TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS graph_improvements (
    id TEXT PRIMARY KEY, run_id TEXT, graph_id TEXT, kind TEXT NOT NULL,
    proposal TEXT NOT NULL, evidence TEXT, status TEXT NOT NULL DEFAULT 'pending_human',
    decided_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), decided_at TEXT)`).run();
}
function graphNodeInput(botId, body, item, origin, credit) {
  const text = String((item && (item.text || item.content || item.label)) ||
    body.goal || body.text || body.content || "quickprompt graph run").slice(0, 20000);
  if (botId === "attribution") return { origin, credit, content: text };
  if (botId === "moderation") return { text };
  if (botId === "proxy") return {
    claimed: Number(item && item.claimed != null ? item.claimed : body.claimed != null ? body.claimed : 1),
    observed: Number(item && item.observed != null ? item.observed : body.observed != null ? body.observed : 1) };
  if (botId === "sentinel") return {
    kind: (item && item.kind) || body.kind || "external_agent",
    label: String((item && item.label) || body.label || "graph-probe").slice(0, 120),
    origin, credit, signals: Array.isArray(item && item.signals) ? item.signals : [] };
  return {};
}
function graphProposals(graph, nodeResults) {
  // Deterministic self-improvement rules over verified fan-in. Proposals
  // only — approval is a separate human act; nothing auto-applies.
  const out = [];
  const byBot = {};
  for (const r of nodeResults) (byBot[r.bot] = byBot[r.bot] || []).push(r);
  const any = (bot, fn) => (byBot[bot] || []).some((r) => r.result && fn(r.result));
  if (any("guardian", (x) => x.audit_chain_ok === false) || any("auditor", (x) => x.verdict === "chain_broken"))
    out.push({ kind: "critical_integrity", proposal: "Audit chain break detected: halt governed execution and have a human verify the ledger before further runs.", evidence: "guardian/auditor chain verdict" });
  if (any("guardian", (x) => Number(x.open_reports || 0) > 0))
    out.push({ kind: "moderation_queue", proposal: "Open reports are waiting: route them to human moderation review; bots suggest labels, humans decide.", evidence: "guardian open_reports > 0" });
  if (any("power", (x) => x.verdict === "stop_and_review"))
    out.push({ kind: "power_escalation", proposal: "Denial spike at stop_and_review threshold: apply more governance power — review grants and landscape signals before widening fan-out.", evidence: "power governor verdict" });
  else if (any("power", (x) => x.verdict === "power_escalation"))
    out.push({ kind: "power_escalation", proposal: "Denials elevated: tighten verification on new external agents while keeping the platform at full speed.", evidence: "power governor verdict" });
  if (any("landscape", (x) => x.landscape && Number(x.landscape.quarantined || 0) > 0))
    out.push({ kind: "landscape_quarantine", proposal: "Quarantined landscape entities exist: human review of credit/origin and impersonation signals; release only on proof.", evidence: "landscape quarantined > 0" });
  if (any("sentinel", (x) => x.verdict === "quarantine"))
    out.push({ kind: "sentinel_quarantine", proposal: "Sentinel classified an outside agent for quarantine: register the signal and keep it out of routing until a human rules.", evidence: "sentinel verdict quarantine" });
  if (any("proxy", (x) => x.verdict === "inflated"))
    out.push({ kind: "proxy_metric", proposal: "Proxy metric inflation detected: publish observed counts only and flag the claimant in the landscape registry.", evidence: "proxy ratio > 1.5" });
  if (any("attribution", (x) => x.verdict === "cpc_rejected"))
    out.push({ kind: "attribution", proposal: "Credit did not equal origin on a sealed item: keep D=1, S=0.5, do not route, and credit the origin.", evidence: "attribution CPC gate" });
  if (any("moderation", (x) => x.suggested_label === "hold" || x.suggested_label === "warn"))
    out.push({ kind: "moderation_label", proposal: "Moderation bot suggested warn/hold: a human applies or dismisses the label.", evidence: "moderation suggestion" });
  if (!out.length)
    out.push({ kind: "scale_up", proposal: "Graph verified clean: safe to widen fan-out toward " + GRAPH_MAX_FANOUT + " slots or run " + graph.id + " on a tighter loop; every added node stays deny-by-default and metered.", evidence: "all node verdicts clean" });
  return out;
}
function graphCatalog(req, env) {
  return json(req, {
    graph_engineering: true,
    layers: GRAPH_LAYERS,
    graphs: GRAPH_CATALOG.map((g) => ({ ...g,
      permission_model: "graph." + g.id, permission_task: "graph.run",
      deny_by_default: true, consequential: false,
      edges: g.nodes.map((n) => ({ from: "harness", to: n }))
        .concat(g.nodes.map((n) => ({ from: n, to: "verifier" })))
        .concat([{ from: "verifier", to: "improvement_proposals" },
                 { from: "improvement_proposals", to: "human_approval" }]) })),
    nodes: BOT_CATALOG.map((b) => ({ id: b.id, name: b.name, capability: b.capability, mode: b.mode })),
    limits: { max_fanout: GRAPH_MAX_FANOUT, parallel_batch: GRAPH_BATCH,
      max_iterations: GRAPH_MAX_ITERATIONS, metered_per_node_cents: GOVERNED_RUN_CENTS },
    self_improving: "propose_only_human_approves",
    run_endpoint: "POST /api/graph/run",
    governance: "per-graph grant required for service/user actors; human admin audited; credit must equal origin (CPC D=0) or the graph does not run; proposals never auto-apply",
  });
}
async function graphStatus(req, env) {
  try { await ensureGraphTables(env); } catch {}
  const [runs, nodes, okNodes, pending, approved, rejected] = await Promise.all([
    countRows(env, "SELECT COUNT(*) AS n FROM graph_runs"),
    countRows(env, "SELECT COALESCE(SUM(node_count),0) AS n FROM graph_runs"),
    countRows(env, "SELECT COALESCE(SUM(ok_count),0) AS n FROM graph_runs"),
    countRows(env, "SELECT COUNT(*) AS n FROM graph_improvements WHERE status = 'pending_human'"),
    countRows(env, "SELECT COUNT(*) AS n FROM graph_improvements WHERE status = 'approved'"),
    countRows(env, "SELECT COUNT(*) AS n FROM graph_improvements WHERE status = 'rejected'"),
  ]);
  return json(req, { graph_engineering: true, layers: GRAPH_LAYERS.map((l) => l.name),
    graphs: GRAPH_CATALOG.map((g) => g.id), governed_bots: BOT_CATALOG.length,
    limits: { max_fanout: GRAPH_MAX_FANOUT, parallel_batch: GRAPH_BATCH, max_iterations: GRAPH_MAX_ITERATIONS },
    counts: { graph_runs: runs, node_executions: nodes, node_ok: okNodes,
      node_success_rate: nodes ? Math.round((okNodes / nodes) * 1000) / 1000 : null,
      improvements_pending_human: pending, improvements_approved: approved,
      improvements_rejected: rejected },
    self_improving: "propose_only_human_approves", human_authority: "supreme",
    note: "Aggregate counts only; no goals, content, or actor identifiers." });
}
async function graphRun(req, env) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "invalid json" }, 400);
  const graph = GRAPH_CATALOG.find((g) => g.id === String(body.graph_id || "full_sweep"));
  if (!graph) return json(req, { error: "unknown graph_id", graphs: GRAPH_CATALOG.map((g) => g.id) }, 400);
  const origin = String(body.origin || "").trim().slice(0, 120);
  const credit = typeof body.credit === "string" ? body.credit.trim().slice(0, 120) : "";
  if (!origin) return json(req, { error: "origin is required" }, 400);
  if (!credit) return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin", executed: false }, 400);
  const gate = cpcGate(origin, credit);
  if (gate.debt > 0) {
    await audit(env, auth.actor, "graph.cra_rejected", "graph=" + graph.id + " D=1 S=0.5 credit!=origin");
    return json(req, { error: "CPC gate: credit must equal origin; graph not run",
      cra: { debt: gate.debt, solvency: gate.solvency }, executed: false }, 422);
  }
  const items = Array.isArray(body.items) ? body.items.slice(0, GRAPH_MAX_FANOUT) : null;
  if (Array.isArray(body.items) && body.items.length > GRAPH_MAX_FANOUT)
    return json(req, { error: "fan-out cap is " + GRAPH_MAX_FANOUT + " agent slots per run" }, 400);
  const iterations = graphIterations(body.iterations, GRAPH_MAX_ITERATIONS);
  // Work plan: items shard across graph nodes; without items, one slot per node.
  const plan = items && items.length
    ? items.map((item, i) => ({ bot: graph.nodes[i % graph.nodes.length], item, slot: i }))
    : graph.nodes.map((bot, i) => ({ bot, item: null, slot: i }));
  const nodeCount = plan.length * iterations;
  let budget = null;
  if (!auth.human_admin) {
    const perm = await checkPermission(env, auth.actor, "graph." + graph.id, "graph.run");
    if (!perm.ok) {
      await audit(env, auth.actor, "graph.denied", "graph=" + graph.id + " " + perm.reason);
      return json(req, { error: perm.power_escalation
          ? "power escalation: daily budget cap reached — more governance power applied, platform does not slow down"
          : "no permission grant for graph." + graph.id,
        permission_model: "graph." + graph.id, permission_task: "graph.run" },
        perm.power_escalation ? 429 : 403);
    }
    if (perm.used_today + nodeCount > perm.max_calls_per_day) {
      await audit(env, auth.actor, "graph.denied",
        "graph=" + graph.id + " fanout=" + nodeCount + " exceeds daily budget");
      return json(req, { error: "power escalation: fan-out of " + nodeCount +
          " node executions exceeds remaining daily budget — more governance power applied, platform does not slow down",
        used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day,
        requested_node_executions: nodeCount }, 429);
    }
    budget = { used_today: perm.used_today, max_calls_per_day: perm.max_calls_per_day };
  }
  // Reserve the fan-out in graph_runs BEFORE executing: checkPermission
  // sums node_count, so this row makes concurrent runs see the budget
  // already committed. Fail closed if the reservation cannot be recorded.
  const runId = "graphrun_" + (await sha256Hex(auth.actor + "|" + graph.id + "|" +
    Date.now() + "|" + Math.random())).slice(0, 24);
  const goalHash = await sha256Hex(String(body.goal || ""));
  try {
    await ensureGraphTables(env);
    await env.DB.prepare(`INSERT INTO graph_runs
      (id, graph_id, actor, origin, credit, goal_sha256, node_count, ok_count, verdict, duration_ms, result_sha256)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'running', 0, '')`)
      .bind(runId, graph.id, auth.actor, origin, credit, goalHash, nodeCount).run();
  } catch {
    return json(req, { error: "graph budget reservation could not be recorded; not executed", executed: false }, 503);
  }
  const started = Date.now();
  const nodeResults = [];
  for (let iter = 1; iter <= iterations; iter++) {
    for (let i = 0; i < plan.length; i += GRAPH_BATCH) {
      const batch = plan.slice(i, i + GRAPH_BATCH);
      const settled = await Promise.all(batch.map(async (slot) => {
        const bot = BOT_CATALOG.find((b) => b.id === slot.bot);
        try {
          const result = await runBotLogic(env, auth, bot,
            graphNodeInput(slot.bot, body, slot.item, origin, credit));
          return { slot: slot.slot, iteration: iter, bot: slot.bot,
            ok: !result.error, verdict: result.verdict || null,
            result: result.error ? { error: result.error } : result };
        } catch {
          return { slot: slot.slot, iteration: iter, bot: slot.bot, ok: false,
            verdict: "node_error", result: { error: "node execution failed" } };
        }
      }));
      nodeResults.push(...settled);
    }
  }
  const okCount = nodeResults.filter((r) => r.ok).length;
  const proposals = graphProposals(graph, nodeResults);
  const verdict = okCount === nodeResults.length
    ? (proposals.some((p) => p.kind === "critical_integrity") ? "attention" : "verified")
    : "partial";
  const resultHash = await sha256Hex(JSON.stringify(nodeResults.map(
    (r) => [r.slot, r.iteration, r.bot, r.ok, r.verdict])));
  const durationMs = Date.now() - started;
  try {
    await env.DB.prepare(`UPDATE graph_runs
      SET ok_count = ?, verdict = ?, duration_ms = ?, result_sha256 = ?
      WHERE id = ?`)
      .bind(okCount, verdict, durationMs, resultHash, runId).run();
    for (const p of proposals) {
      const pid = "improve_" + (await sha256Hex(runId + "|" + p.kind)).slice(0, 24);
      p.id = pid; p.status = "pending_human";
      await env.DB.prepare(`INSERT OR IGNORE INTO graph_improvements
        (id, run_id, graph_id, kind, proposal, evidence) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(pid, runId, graph.id, p.kind, p.proposal, p.evidence).run();
    }
  } catch {}
  await audit(env, auth.actor, "graph.run",
    "graph=" + graph.id + " nodes=" + nodeResults.length + " ok=" + okCount +
    " verdict=" + verdict + " proposals=" + proposals.length +
    (auth.human_admin ? " human_admin" : ""));
  const outcome = await recordOutcome(env, { operation: "graph.run", execution_id: runId,
    status: verdict === "verified" ? "SUCCEEDED" : "FAILED", stage: "E",
    authority: auth.actor, initiator: auth.actor,
    authorization: { authenticated: true, actor: auth.actor, scope: "graph.run" },
    discrepancy: verdict === "verified" ? null
      : "graph_verdict_" + verdict + "_" + okCount + "_of_" + nodeResults.length,
    verification: { valid: verdict === "verified", independent: true,
      method: "graph_node_postconditions", ok_count: okCount,
      node_count: nodeResults.length, result_sha256: resultHash,
      checked_at: new Date().toISOString() },
    response: { graph: graph.id, verdict, ok_count: okCount,
      node_count: nodeResults.length, result_sha256: resultHash },
    failure_reason: verdict === "verified" ? null
      : "graph verdict " + verdict + ": " + okCount + "/" + nodeResults.length + " nodes ok" });
  const metering = await meterUsage(env, { actor: auth.actor, offer_id: "api_run",
    unit: "graph_node", quantity: nodeResults.length,
    unit_price_cents: GOVERNED_RUN_CENTS, ref_id: runId,
    idempotency_key: idempotencyKey(req, body).key });
  return json(req, { run_id: runId, graph: graph.id, verdict,
    cra: { debt: gate.debt, solvency: gate.solvency }, origin, credit,
    fanout: { slots: plan.length, iterations, node_executions: nodeResults.length,
      parallel_batch: GRAPH_BATCH, max_fanout: GRAPH_MAX_FANOUT },
    nodes: nodeResults, ok_count: okCount, duration_ms: durationMs,
    result_sha256: resultHash, goal_stored: false, content_stored: false,
    improvement_proposals: proposals, outcome,
    self_improving: "proposals filed pending_human; nothing auto-applied — a human approves",
    metering,
    governance: { deny_by_default: true, permission_model: "graph." + graph.id,
      human_admin: auth.human_admin, budget, consequential: false } });
}
async function graphRunGet(req, env, id) {
  const auth = await authenticateAny(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, 401);
  try { await ensureGraphTables(env); } catch {}
  const row = await env.DB.prepare("SELECT * FROM graph_runs WHERE id = ?")
    .bind(String(id || "").slice(0, 80)).first().catch(() => null);
  if (!row) return json(req, { error: "not found" }, 404);
  if (!auth.human_admin && row.actor !== auth.actor)
    return json(req, { error: "not found" }, 404);
  const { actor, ...pub } = row;
  return json(req, { run: pub });
}
async function adminGraphImprovements(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  try { await ensureGraphTables(env); } catch {}
  const status = ["pending_human", "approved", "rejected"].includes(url.searchParams.get("status"))
    ? url.searchParams.get("status") : "pending_human";
  const r = await env.DB.prepare(`SELECT id, run_id, graph_id, kind, proposal, evidence, status, created_at
    FROM graph_improvements WHERE status = ? ORDER BY created_at DESC LIMIT 100`)
    .bind(status).all().catch(() => ({ results: [] }));
  return json(req, { improvements: r.results || [], status,
    note: "Approval authorizes a human/operator to apply; the system never self-modifies." });
}
async function adminGraphImproveDecide(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const body = await req.json().catch(() => null);
  const status = body && ["approved", "rejected"].includes(body.status) ? body.status : null;
  if (!body || !body.id || !status)
    return json(req, { error: "id and status (approved|rejected) are required" }, 400);
  try { await ensureGraphTables(env); } catch {}
  const row = await env.DB.prepare("SELECT * FROM graph_improvements WHERE id = ?")
    .bind(String(body.id).slice(0, 80)).first().catch(() => null);
  if (!row) return json(req, { error: "not found" }, 404);
  if (row.status !== "pending_human")
    return json(req, { error: "already decided", status: row.status }, 409);
  await env.DB.prepare(`UPDATE graph_improvements
    SET status = ?, decided_by = ?, decided_at = datetime('now') WHERE id = ?`)
    .bind(status, auth.actor, row.id).run();
  await audit(env, auth.actor, "graph.improvement." + status,
    "kind=" + row.kind + " graph=" + row.graph_id + " human_admin");
  return json(req, { id: row.id, status, human_authority: "supreme",
    applied_by_system: false,
    note: status === "approved"
      ? "Approved: a human/operator applies it; the graph does not self-modify."
      : "Rejected: proposal closed, nothing applied." });
}
async function adminAuditHead(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const chain = await verifyChain(env);
  return json(req, { audit_total: chain.total, checked: chain.checked, ok: chain.ok,
    head_hash: chain.head_hash, first_bad_seq: chain.first_bad_seq,
    seq_gaps: chain.seq_gaps, truncated: chain.truncated });
}
async function adminAuditEvents(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 50) || 50));
  const action = url.searchParams.get("action");
  const actor = url.searchParams.get("actor");
  let sql = "SELECT seq, actor, action, detail, entry_hash, created_at FROM audit_ledger";
  const where = [], binds = [];
  if (action) { where.push("action = ?"); binds.push(action.slice(0, 120)); }
  if (actor) { where.push("actor = ?"); binds.push(actor.slice(0, 120)); }
  if (where.length) sql += " WHERE " + where.join(" AND ");
  sql += " ORDER BY seq DESC LIMIT ?";
  binds.push(limit);
  const r = await env.DB.prepare(sql).bind(...binds).all();
  const events = (r.results || []).map((e) => ({ seq: e.seq,
    actor: sanitizeAuditText(e.actor), action: e.action,
    detail: e.detail ? sanitizeAuditText(e.detail) : null,
    entry_hash: e.entry_hash, created_at: e.created_at }));
  return json(req, { events, count: events.length, limit });
}
async function adminListPermissions(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const r = await env.DB.prepare(
    `SELECT id, actor, model, task, max_calls_per_day, expires_at, revoked_at, created_at
     FROM permissions ORDER BY created_at DESC LIMIT 200`).all();
  return json(req, { permissions: (r.results || []).map((x) => ({ ...x,
    actor: sanitizeAuditText(x.actor) })) });
}
async function adminRevokeApproval(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: auth.message }, auth.status);
  const body = await req.json().catch(() => null);
  if (!body || !body.id) return json(req, { error: "id is required" }, 400);
  const res = await env.DB.prepare(
    "UPDATE approvals SET used_at = datetime('now') WHERE id = ? AND used_at IS NULL"
  ).bind(String(body.id)).run();
  const changed = res && res.meta ? Number(res.meta.changes || 0) : null;
  await audit(env, auth.actor, "approval.revoked", "revoked=" + (changed === null ? "unknown" : changed > 0));
  return json(req, { revoked: changed === null ? true : changed > 0 });
}


// ---- Maximum monetization (Dec 13, 2026) ----
// Market-priced architecture from monetization research Dec 13, 2026:
// audits first for fast cash, enterprise governance for large recurring,
// creator terms + API credits for scale, OEM/protocol licensing
// for leverage. Creator/Team checkout uses the existing live Stripe links
// on quickprompt.solutions/pricing; Dec 13, 2026 Stripe reconnected and
// 27 fixed-price offers got live payment links (checkout_url in catalog);
// from-price/contract/usage offers stay quote via lead capture. No payment
// is taken by this API. BYOK keeps provider COGS with the customer.
const MONETIZATION_CATALOG = [
  { id: "free", name: "Free", category: "tier", price_usd: 0, unit: "forever", billing: "free", checkout: "self_serve",
    summary: "Run your stack, seal creations, credited to you. The wedge." },
  { id: "creator_pro", name: "Creator Pro", category: "tier", price_usd: 19, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/14A3cp7P5gZMaNW3IQ8IU0b",
    summary: "Creator platform, BYOK models, sealed creations, own payout links." },
  { id: "creator_pro_annual", name: "Creator Pro Annual", category: "tier", price_usd: 190, unit: "year", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/bJe8wJc5ldNA3lua7e8IU03",
    summary: "Creator Pro, two months free on annual billing." },
  { id: "team", name: "Team", category: "tier", price_usd: 79, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/bJeaERd9pbFsg8g0wE8IU01",
    summary: "Atlas + Supreme dual-signed missions (both signatures must verify), 8 governed bots, landscape registry for a team." },
  { id: "team_annual", name: "Team Annual", category: "tier", price_usd: 790, unit: "year", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/eVqcMZ0mDfVI6xGbbi8IU02",
    summary: "Team, two months free on annual billing." },
  { id: "business", name: "Business", category: "tier", price_usd: 499, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/14AeV7d9p7pcaNWenu8IU0d",
    summary: "Per governed system + seats, policy packs, audit exports, landscape posture." },
  { id: "business_annual", name: "Business Annual", category: "tier", price_usd: 4990, unit: "year", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/6oUbIVglB4d0g8gdjq8IU0e",
    summary: "Business, two months free on annual billing." },
  { id: "enterprise", name: "Enterprise Governance", category: "tier", price_usd: 75000, unit: "year_from", billing: "contract", checkout: "quote",
    summary: "Annual license from this price: dual runtime, landscape governance, SLA, private deployment." },
  { id: "cra_audit", name: "CRA Audit", category: "audit", price_usd: 999, unit: "audit", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/3cIeV7edtaBo5tC0wE8IU0c",
    summary: "48-hour Containment Reflexion Audit: registry, CPC D/S, attribution, power-escalation plan. Credited toward a license." },
  { id: "cra_audit_pro", name: "CRA Audit Pro", category: "audit", price_usd: 7500, unit: "engagement", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/eVqcMZedt5h409i1AI8IU0f",
    summary: "Deep 1-2 week audit + remediation roadmap. Credited toward a license." },
  { id: "governance_retainer", name: "Fractional Governance Retainer", category: "service", price_usd: 4500, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/eVqfZb0mD7pc8FOdjq8IU0g",
    summary: "Monthly governance office: audits, power-escalation calls, board reports." },
  { id: "implementation", name: "Implementation / Onboarding", category: "service", price_usd: 15000, unit: "project_from", billing: "one_time", checkout: "quote",
    summary: "Integration, policy packs, migration, training. From this price." },
  { id: "api_run", name: "Governed API Run", category: "api", price_usd: 0.25, unit: "run", billing: "usage", checkout: "quote",
    summary: "Governed bot run / evaluate / attribution seal / landscape signal, BYOK provider pass-through." },
  { id: "api_pack_10k", name: "API Credit Pack 10k", category: "api", price_usd: 2000, unit: "10000_runs", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/14A4gtd9p24S8FO4MU8IU0h",
    summary: "10,000 governed runs at $0.20/run." },
  { id: "api_pack_100k", name: "API Credit Pack 100k", category: "api", price_usd: 15000, unit: "100000_runs", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/eVq28l8T9bFs2hqdjq8IU0i",
    summary: "100,000 governed runs at $0.15/run." },
  { id: "oem", name: "OEM / White-Label License", category: "license", price_usd: 2500, unit: "month_plus_20pct_rev_share", billing: "contract", checkout: "quote",
    summary: "Embed governance + bots under a partner brand; 20% revenue share, annual minimums apply." },
  { id: "protocol_license", name: "CRA / SAEL Protocol License", category: "license", price_usd: 25000, unit: "year_per_platform", billing: "contract", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/9B6fZbedtgZMf4cfry8IU0C",
    summary: "Protocol license + certification + compliance mark, with recurring audit attach." },
  { id: "certification", name: "CRA Practitioner Certification", category: "training", price_usd: 499, unit: "seat", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/eVqaERc5lbFs4pyenu8IU0j",
    summary: "Course + exam + badge, per seat." },
  { id: "landscape_report", name: "Landscape Posture Report", category: "data", price_usd: 2500, unit: "report", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/8x27sF1qHeREbS01AI8IU0k",
    summary: "Quarterly landscape posture + proxy-metric integrity report. Aggregate only, never user data." },
  { id: "sponsorship", name: "Advertising / Sponsorship", category: "media", price_usd: 30, unit: "cpm_from", billing: "quote", checkout: "quote",
    summary: "Podcast host-read, site, newsletter, showcase placements. From this CPM." },
  // Revenue expansion Dec 13, 2026: every note/file/connector/work lane
  // mapped to a priced offer. Fixed-price lanes got live Stripe links Dec 13;
  // digital lanes are Gumroad-ready, community is Slack-ready, brand
  // packs Canva-ready, repo lanes GitHub-ready. No private notes,
  // secrets, wallet data, or user data in any offer.
  { id: "audit_playbook", name: "CRA Audit Playbook (Digital)", category: "digital", price_usd: 49, unit: "download", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/8x2eV78T9gZMaNWfry8IU0l",
    summary: "Self-serve Containment Reflexion Audit playbook: checklists, CPC D/S worksheets, power-escalation templates. Digital delivery." },
  { id: "template_pack", name: "Creator Template Pack", category: "digital", price_usd: 99, unit: "pack", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/7sY3cp1qH5h4aNW5QY8IU0m",
    summary: "HTML / social-card / structured-content templates from the platform archive, credited and licensed for creator use." },
  { id: "brand_kit", name: "Governance Brand Kit", category: "digital", price_usd: 149, unit: "kit", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/fZu8wJ6L17pc09i3IQ8IU0n",
    summary: "Canva-ready brand and audit-report templates: covers, badges, board decks, social cards under your marks." },
  { id: "pythonista_toolkit", name: "Pythonista Governance Toolkit", category: "digital", price_usd: 79, unit: "toolkit", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/7sYaER8T910Of4c0wE8IU0o",
    summary: "On-device Pythonista 3 scripts: asset inventory, notes-to-website mapping, keychain secret handling. Read-only, redaction-first." },
  { id: "policy_pack", name: "Policy Pack (EU / NIST / ISO)", category: "license", price_usd: 999, unit: "pack", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/cNi3cp3yPfVI4py6V28IU0p",
    summary: "Ready policy packs mapping CRA controls to EU AI Act, NIST AI RMF, and ISO 42001 language for Business/Enterprise." },
  { id: "bot_pack", name: "Governed Bot Pack", category: "license", price_usd: 499, unit: "pack", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/fZu00dfhx38WcW40wE8IU0q",
    summary: "Prebuilt governed-bot configurations: guardian, auditor, attribution, power, sentinel. Deny-by-default included." },
  { id: "archive_syndication", name: "Research Archive Syndication", category: "media", price_usd: 2500, unit: "year", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/6oU4gtglB7pc09i2EM8IU0r",
    summary: "Licensed syndication of the recorded 386-entry research archive with attribution carried on every piece." },
  { id: "research_briefing", name: "Landscape Research Briefing", category: "data", price_usd: 99, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/cNiaER5GX9xk4py1AI8IU0s",
    summary: "Monthly briefing on agent governance, proxy-metric integrity, and attribution risk. Aggregate analysis only." },
  { id: "paid_community", name: "Governance Community", category: "community", price_usd: 29, unit: "month", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/8x28wJ1qHfVI4py1AI8IU0t",
    summary: "Paid practitioner community (Slack-ready): audit clinics, policy reviews, creator credit protection." },
  { id: "cohort_training", name: "CRA Cohort Training", category: "training", price_usd: 1499, unit: "seat", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/6oU28lglBbFsaNWa7e8IU0u",
    summary: "Live cohort: run a full Containment Reflexion Audit on your own stack, reviewed, with certification path." },
  { id: "executive_briefing", name: "Executive / Board Briefing", category: "service", price_usd: 2500, unit: "session", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/aFa14hc5lgZM2hqgvC8IU0v",
    summary: "Board-level briefing on governing superintelligence, agents, and creator IP risk. Speaking engagements by quote." },
  { id: "forensic_audit", name: "Forensic AI Diagnostic", category: "audit", price_usd: 15000, unit: "engagement_from", billing: "one_time", checkout: "quote",
    summary: "Deep forensic diagnostic of an AI system or corpus: provenance, attribution, containment failure modes. From this price." },
  { id: "due_diligence", name: "AI Due-Diligence Data Room", category: "service", price_usd: 10000, unit: "engagement", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/bJe5kx2uL8tgcW42EM8IU0w",
    summary: "Investor/acquirer diligence pack: governance posture, IP attribution chain, audit ledger evidence, risk register." },
  { id: "insurance_readiness", name: "AI Insurance Readiness", category: "service", price_usd: 7500, unit: "engagement", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/3cI3cp3yPfVI4py5QY8IU0x",
    summary: "Evidence pack for AI liability underwriting: controls, power-escalation policy, audit trail, incident posture." },
  { id: "vendor_risk", name: "Vendor / Model Risk Assessment", category: "audit", price_usd: 5000, unit: "vendor", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/bJecMZ7P54d07BKcfm8IU0y",
    summary: "Per-vendor or per-model governance assessment with CPC scoring and landscape registration." },
  { id: "integration_build", name: "Connector Integration Build", category: "service", price_usd: 5000, unit: "integration_from", billing: "one_time", checkout: "quote",
    summary: "Governance integration for your channel stack (Slack, Canva, Gumroad, GitHub, Stripe, Cloudflare). From this price plus revenue share where applicable." },
  { id: "creator_launch", name: "Creator Launch Package", category: "media", price_usd: 1500, unit: "launch", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/5kQaER6L19xk5tC3IQ8IU0z",
    summary: "Podcast + social + showcase launch for a creator stack, sealed and credited, with 0% direct platform take-rate on sales." },
  { id: "podcast_production", name: "Podcast Production", category: "media", price_usd: 750, unit: "episode", billing: "one_time", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/00w7sF8T9cJw09i4MU8IU0A",
    summary: "Episode production and distribution (Apple / Spotify-ready RSS), sponsorship-ready, credited to the creator." },
  { id: "repo_license_support", name: "Repo License + Support", category: "license", price_usd: 250, unit: "month_per_repo", billing: "recurring", checkout: "live_stripe_link", checkout_url: "https://buy.stripe.com/6oUeV77P5eREaNW93a8IU0B",
    summary: "Commercial license and support for CRAprotocol and platform repositories. Sponsorship tiers available." },
  { id: "private_deploy", name: "Private Edge Deployment", category: "service", price_usd: 25000, unit: "deployment_from", billing: "one_time", checkout: "quote",
    summary: "Private Cloudflare-edge deployment of Atlas + Supreme dual runtime in your account. From this price." },
];
const MONETIZATION_TERMS = {
  creator_take_rate_pct: PLATFORM_FEE_PERCENT, creator_take_rate_status: "published_not_operational_automatic_split_fail_closed_zero_sales",
  marketplace_direct_pct: PLATFORM_FEE_PERCENT,
  marketplace_discovery_pct: DISCOVERY_FEE_PERCENT,
  oem_rev_share_pct: 20,
  audit_credit_toward_license: true,
  byok: "Customer provider keys are per-request only, never persisted or logged.",
  payments: "Card checkout through Stripe hosted links/invoices; processors handle regulatory matters. This API takes no payment and stores no card data.",
  qps_truth_001: true,
  truth_disclosure: "SIMULATED/test evidence is never a real payment or success. A quote, lead, checkout link, or metered_unbilled usage is not collected revenue. Settlement pending/failed/disputed/unknown are distinguished and never read as settled. Unimplemented is not operational: Stripe Connect split and x402 are not operational until their gates pass and settlement is verified.",
  settlement_states: SETTLEMENT_STATES,
  contact: "info@quickprompt.solutions",
  pages: { plans: "https://quickprompt.solutions/plans",
    audits: "https://quickprompt.solutions/audits",
    api_pricing: "https://quickprompt.solutions/api-pricing",
    revenue: "https://quickprompt.solutions/revenue",
    pricing: "https://quickprompt.solutions/pricing" },
};
async function ensureMonetizationTables(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS monetization_leads (
    id TEXT PRIMARY KEY, offer_id TEXT NOT NULL, email TEXT NOT NULL,
    name TEXT, company TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
}
function monetizationCatalog(req, env) {
  const connectEnabled = AUTOMATIC_SPLITS && Boolean(env.STRIPE_SECRET_KEY);
  return json(req, { offers: MONETIZATION_CATALOG, terms: MONETIZATION_TERMS,
    qps_truth_001: true, standard: QPS_TRUTH_STANDARD,
    invariant: QPS_TRUTH_INVARIANT, settlement_states: SETTLEMENT_STATES,
    direct_stripe_links: { operational: null,
      count: MONETIZATION_CATALOG.filter((o) => o.checkout === "live_stripe_link" && o.checkout_url).length,
      note: "Provider verification required. Links and quotes do not establish settlement." },
    stripe_connect_split: { operational: connectEnabled,
      stripe_enabled: connectEnabled,
      status: connectEnabled ? "configured"
        : "unimplemented_not_operational_fail_closed_pending_secret_and_webhook" },
    x402: { operational: false, x402_enabled: false,
      status: "unimplemented_not_operational_gated_off" },
    quote_endpoint: "POST /api/monetization/quote",
    lead_endpoint: "POST /api/monetization/lead",
    usage_endpoint: "GET /api/me/usage",
    creator_export_endpoint: "GET /api/me/export",
    creator_control_endpoint: "GET|PATCH /api/me/control",
    metering: "Governed executions (bot run, evaluate, agent chat, mesh mission, landscape register/signal, attribution seal) are accounted per actor at the api_run price as metered_unbilled until settled by credit pack, invoice, or Stripe split. Verify/proof-pack/manifest/self-check are counted audit-rail reads, included. Quotes persist 30 days with checkout links; send Idempotency-Key to quote/checkout/tip to avoid duplicates. x402 is gated off.",
    note: "Prices in USD. Enterprise/implementation/sponsorship are from-prices; final scope by quote." });
}
function apiRunUnitPrice(runs) { return apiRunUnitPriceUsd(runs); }
async function monetizationQuote(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "JSON body is required" }, 400);
  const lines = [];
  let total = 0;
  const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  for (const item of items) {
    const itemId = String((item && (item.id || item.offer_id)) || "");
    const offer = MONETIZATION_CATALOG.find((o) => o.id === itemId);
    if (!offer) return json(req, { error: "unknown offer id: " + itemId.slice(0, 60) }, 400);
    if (item.quantity !== undefined && (!Number.isFinite(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 10000))
      return json(req, { error: "quantity must be 1-10000" }, 400);
    const qty = Math.floor(Number(item.quantity) || 1);
    const lineTotal = Math.round(offer.price_usd * qty * 100) / 100;
    total += lineTotal;
    lines.push({ id: offer.id, name: offer.name, unit_price_usd: offer.price_usd,
      unit: offer.unit, quantity: qty, line_total_usd: lineTotal, checkout: offer.checkout,
      checkout_url: offer.checkout_url || null });
  }
  const runs = Math.min(100000000, Math.max(0, Math.floor(Number(body.api_runs) || 0)));
  if (runs > 0) {
    const unit = apiRunUnitPrice(runs);
    const lineTotal = Math.round(runs * unit * 100) / 100;
    total += lineTotal;
    const pack = MONETIZATION_CATALOG.find((o) =>
      o.id === (runs >= 100000 ? "api_pack_100k" : runs >= 10000 ? "api_pack_10k" : ""));
    lines.push({ id: "api_runs", name: "Governed API runs", unit_price_usd: unit,
      unit: "run", quantity: runs, line_total_usd: lineTotal,
      checkout: pack ? "live_stripe_link" : "quote",
      checkout_url: pack ? pack.checkout_url : null,
      credit_pack_offer_id: pack ? pack.id : null });
  }
  const gmv = Math.min(1e12, Math.max(0, Number(body.creator_gmv_usd) || 0));
  if (gmv > 0) {
    const fee = pctFeeUsd(gmv, MONETIZATION_TERMS.creator_take_rate_pct);
    total += fee;
    lines.push({ id: "creator_take_rate", name: "Direct creator sales platform fee",
      unit_price_usd: null, unit: "pct_of_gmv", quantity: gmv,
      line_total_usd: fee, checkout: "stripe_connect", checkout_url: null,
      settlement_status: "unknown", operational: false,
      note: "Connect split is not operational until stripe_enabled and settlement is verified; this line is an estimate, not collected revenue." });
  }
  const sales = Math.min(1e12, Math.max(0, Number(body.marketplace_sales_usd) || 0));
  if (sales > 0) {
    const pct = body.marketplace_discovery
      ? MONETIZATION_TERMS.marketplace_discovery_pct
      : MONETIZATION_TERMS.marketplace_direct_pct;
    const fee = pctFeeUsd(sales, pct);
    total += fee;
    lines.push({ id: "marketplace_fee", name: "Marketplace fee " + pct + "% of sales",
      unit_price_usd: null, unit: "pct_of_sales", quantity: sales,
      line_total_usd: fee, checkout: "stripe_connect", checkout_url: null,
      settlement_status: "unknown", operational: false,
      note: "Connect split is not operational until stripe_enabled and settlement is verified; this line is an estimate, not collected revenue." });
  }
  if (!lines.length) return json(req, { error: "items, api_runs, creator_gmv_usd, or marketplace_sales_usd is required" }, 400);
  const idem = idempotencyKey(req, body);
  if (idem.invalid) return json(req, { error: "Idempotency-Key must be 8-128 chars [A-Za-z0-9._:-]" }, 400);
  const totalUsd = Math.round(total * 100) / 100;
  const user = await sessionUser(req, env).catch(() => null);
  const actor = user ? "user:" + user.id : "public";
  const scopedKey = idem.key ? actor + "|quote|" + idem.key : null;
  const quoteId = "quote_" + (await sha256Hex(scopedKey ||
    (actor + "|" + totalUsd + "|" + Date.now() + "|" + Math.random()))).slice(0, 24);
  const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
  let persisted = false, duplicate = false, outLines = lines, outTotal = totalUsd;
  try {
    await ensureUsageTables(env);
    if (scopedKey) {
      const existing = await env.DB.prepare(
        "SELECT id, lines_json, total_cents FROM monetization_quotes WHERE idempotency_key = ?")
        .bind(scopedKey).first();
      if (existing && existing.id) {
        duplicate = true; persisted = true;
        outLines = JSON.parse(existing.lines_json);
        outTotal = Number(existing.total_cents) / 100;
      }
    }
    if (!duplicate) {
      const res = await env.DB.prepare(
        `INSERT OR IGNORE INTO monetization_quotes
         (id, actor, lines_json, total_cents, currency, status, idempotency_key, expires_at)
         VALUES (?, ?, ?, ?, 'USD', 'quoted', ?, datetime('now','+30 days'))`)
        .bind(quoteId, actor, JSON.stringify(lines), Math.round(totalUsd * 100),
          scopedKey).run();
      persisted = !res || !res.meta || Number(res.meta.changes || 0) > 0;
      if (!persisted && scopedKey) duplicate = true;
    }
  } catch { persisted = false; }
  return json(req, { quote_id: quoteId, lines: outLines, total_usd: outTotal,
    currency: "USD", estimate_only: true, payment_taken: false,
    qps_truth_001: true, mode: "production", simulated: false,
    outcome_status: "PENDING", settlement_status: "pending",
    settlement_note: "Quote only: no payment taken, nothing settled. PENDING never auto-promotes to SUCCEEDED; verified settlement evidence is required.",
    persisted, duplicate, expires_at: expiresAt,
    checkout_links: outLines.filter((l) => l.checkout_url)
      .map((l) => ({ offer_id: l.id, checkout_url: l.checkout_url })),
    next_step: "Pay a checkout_link now, or POST /api/monetization/lead with this quote_id, or email info@quickprompt.solutions",
    terms: MONETIZATION_TERMS });
}
async function monetizationLead(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "JSON body is required" }, 400);
  if (body.website_url) return json(req, { ok: true, received: true }); // honeypot: silent drop
  const offer = MONETIZATION_CATALOG.find((o) => o.id === String(body.offer_id || ""));
  if (!offer) return json(req, { error: "offer_id must be a catalog id" }, 400);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return json(req, { error: "a valid email is required" }, 400);
  const name = cleanLandscapeLabel(body.name, 120) || null;
  const company = cleanLandscapeLabel(body.company, 160) || null;
  const message = body.message ? sanitizeAuditText(String(body.message)).slice(0, 2000) : null;
  await ensureMonetizationTables(env);
  await ensureUsageTables(env);
  const quoteId = body.quote_id ? String(body.quote_id).slice(0, 80) : null;
  if (quoteId) {
    const q = await env.DB.prepare(
      "SELECT id FROM monetization_quotes WHERE id = ?").bind(quoteId).first().catch(() => null);
    if (!q || q.id !== quoteId) return json(req, { error: "unknown quote_id" }, 400);
  }
  const id = "lead_" + (await sha256Hex(email + "|" + offer.id + "|" + Date.now() + "|" + Math.random())).slice(0, 24);
  await env.DB.prepare(`INSERT INTO monetization_leads
    (id, offer_id, email, name, company, message, quote_id) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, offer.id, email, name, company, message, quoteId).run();
  await audit(env, "public:lead", "monetization.lead",
    "offer=" + offer.id + (quoteId ? " quote=" + quoteId : ""));
  return json(req, { ok: true, lead_id: id, offer_id: offer.id, quote_id: quoteId,
    qps_truth_001: true, payment_taken: false, outcome_status: "REQUESTED",
    settlement_status: "unknown",
    next_step: "QuickPrompt Solutions will reply by email with scope and a Stripe invoice/link. No payment has been taken.",
    contact: "info@quickprompt.solutions" }, 201);
}
async function adminMonetizationLeads(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  await ensureMonetizationTables(env);
  await ensureUsageTables(env);
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit") || 100) || 100));
  const r = await env.DB.prepare(`SELECT id, offer_id, email, name, company, message, status, quote_id, created_at
    FROM monetization_leads ORDER BY created_at DESC LIMIT ?`).bind(limit).all();
  return json(req, { leads: r.results || [], count: (r.results || []).length, limit });
}


// ---- Investor ROI room: verified-investor passkey only ----
// Public /investors is the teaser. The ROI path itself is never public:
// normal user/business sign-in never opens it. A separate vetted intake
// grants nothing; a human admin approves and issues an expiring, revocable
// passkey (SHA-256 hash stored only). Every step is hash-chain audited.
// No securities offer is made by this endpoint.
async function ensureInvestorTables(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS investor_access (
    user_id TEXT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'pending',
    organization TEXT, role TEXT, investor_type TEXT, capital_band TEXT,
    focus TEXT, message TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')), decided_at TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS investor_intake (
    id TEXT PRIMARY KEY, name TEXT, email TEXT NOT NULL, organization TEXT,
    role TEXT, investor_type TEXT, capital_band TEXT, focus TEXT, message TEXT,
    website TEXT, proof_url TEXT, email_domain TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')), decided_at TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS investor_passkeys (
    id TEXT PRIMARY KEY, key_hash TEXT UNIQUE NOT NULL, label TEXT, email TEXT,
    intake_id TEXT, status TEXT NOT NULL DEFAULT 'active', expires_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), last_used_at TEXT,
    revoked_at TEXT)`).run();
  for (const col of ["website TEXT", "proof_url TEXT", "eligibility TEXT",
                     "email_domain TEXT", "attested_at TEXT", "approved_expires_at TEXT"]) {
    try { await env.DB.prepare(`ALTER TABLE investor_access ADD COLUMN ${col}`).run(); }
    catch (e) { /* column already exists */ }
  }
  try { await env.DB.prepare("ALTER TABLE investor_intake ADD COLUMN attested_at TEXT").run(); }
  catch (e) { /* column already exists */ }
}
// Strict legit-investor gate (Cory directive Dec 13, 2026): normal user and
// business/customer accounts cannot enter the investor room. Only accredited,
// institutional, family-office, fund, private-equity, or strategic investors
// with a firm-domain account email matching their organization website, a
// public proof link, a minimum capital band, and signed attestations may
// apply; a human admin must still approve, and approval expires in 90 days.
const INVESTOR_TYPES = ["accredited_angel", "family_office", "venture_fund",
  "private_equity", "strategic_investor", "institutional"];
const INVESTOR_CAPITAL_BANDS = ["100k_500k", "500k_2m", "2m_10m", "10m_plus"];
const FREE_EMAIL_DOMAINS = new Set(["gmail.com","googlemail.com","yahoo.com",
  "ymail.com","hotmail.com","outlook.com","live.com","msn.com","icloud.com",
  "me.com","mac.com","aol.com","proton.me","protonmail.com","gmx.com",
  "mail.com","yandex.com","qq.com","163.com","126.com","zoho.com","fastmail.com"]);
const INVESTOR_ELIGIBILITY = {
  legit_investors_only: true,
  normal_users_and_businesses: "cannot access the investor room",
  investor_types: INVESTOR_TYPES,
  capital_bands_usd: INVESTOR_CAPITAL_BANDS,
  requirements: [
    "Verified-investor passkey issued after vetting; standard user/business sign-in never opens the investor room",
    "Intake email domain must match the organization website domain (free/personal domains rejected)",
    "Organization, decision-maker role, organization website, and public proof link (firm bio, LinkedIn, Crunchbase, or registry) are required",
    "Attest accredited/institutional status, authority to invest, confidentiality, and truthful identity",
    "Human admin approval is required; an approved investor receives a passkey (90-day expiry, revocable) — intake is separate from portal login",
  ],
};
function investorDomainOf(value) {
  try {
    const u = new URL(String(value || ""));
    if (u.protocol !== "https:") return null;
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch (e) { return null; }
}
function investorDomainMatches(emailDomain, siteDomain) {
  return !!emailDomain && !!siteDomain &&
    (emailDomain === siteDomain || emailDomain.endsWith("." + siteDomain) ||
     siteDomain.endsWith("." + emailDomain));
}
const INVESTOR_ROI = {
  // REDACTED FOR PUBLIC REPO: the passkey-gated investor presentation,
  // scenario model and founder statement live only in the private source
  // and are served by Atlas after passkey verification. This public copy
  // intentionally carries no scenario figures or presentation content.
  title: "Path to ROI \u2014 QuickPrompt Solutions",
  disclaimer: "Scenario model with stated assumptions, not a forecast, not an offer to sell securities, and not a promise of returns. Terms are private, under diligence, in a signed written agreement only.",
  actuals: { sales: 0, collected_revenue_usd: 0, note: "No sales yet." },
  truth_disclosure: "Actuals are zero sales and zero collected revenue; offers are not sales and earnings are not settled funds.",
  operational_status: { direct_stripe_checkout_links: { operational: true },
    stripe_connect_automatic_split: { operational: false, stripe_enabled: false },
    x402_crypto_rail: { operational: false, x402_enabled: false } },
  unimplemented_not_operational: ["stripe_connect_automatic_split", "x402_crypto_rail"],
  slides: [],
  redacted_for_public_repo: true,
};

async function investorAccessStatus(req, env) {
  return json(req, { error: "Verified investors only. There is no standard sign-in for the investor room, and normal user/business accounts cannot enter it.",
    access: "verified_investors_only",
    intake: "POST /api/investors/intake (separate vetted intake; grants nothing by itself)",
    portal: "Approved investors enter with an issued passkey via GET /api/investors/roi (Bearer passkey header)",
    eligibility: INVESTOR_ELIGIBILITY }, 403);
}
async function investorAccessApply(req, env) {
  return json(req, { error: "Verified investors only. There is no standard sign-in for the investor room, and normal user/business accounts cannot enter it.",
    access: "verified_investors_only",
    intake: "POST /api/investors/intake (separate vetted intake; grants nothing by itself)",
    portal: "Approved investors enter with an issued passkey via GET /api/investors/roi (Bearer passkey header)",
    eligibility: INVESTOR_ELIGIBILITY }, 403);
}
async function requireVerifiedInvestor(req, env) {
  const header = req.headers.get("Authorization") || "";
  const key = (req.headers.get("X-Investor-Passkey") ||
    (header.startsWith("Bearer ") ? header.slice(7) : "")).trim();
  if (!key || key.length < 16 || key.length > 200) {
    await audit(env, "investor:anonymous", "investor.gate.denied", "no passkey presented");
    return { ok: false, status: 403, error: "Verified investors only. Standard user and business sign-in does not open the investor room; an approved investor passkey is required." };
  }
  if (!env.DB) return { ok: false, status: 503,
    error: "Investor gate unavailable (audit store not configured); access fails closed." };
  const hash = await sha256Hex(key);
  // Env allowlist is a break-glass alternative: hashes only, audited like any
  // grant; it has no per-key expiry/revoke, so rotation of the env value is
  // the revocation. Issued DB passkeys (expiring, revocable) are preferred.
  const allow = String(env.INVESTOR_ACCESS_KEY_HASHES || "").split(",")
    .map((x) => x.trim().toLowerCase()).filter((x) => /^[0-9a-f]{64}$/.test(x));
  if (allow.some((h) => timingSafeEqual(h, hash))) {
    await audit(env, "investor:allowlist", "investor.gate.granted", "env allowlist passkey");
    return { ok: true, actor: "investor:allowlist", label: "allowlisted investor" };
  }
  await ensureInvestorTables(env);
  const row = await env.DB.prepare(
    "SELECT id, label, email, status, expires_at FROM investor_passkeys WHERE key_hash = ?").bind(hash).first();
  // Fail closed on expiry: missing or unparseable expires_at denies.
  // SQLite datetime('now', ...) is UTC without a zone suffix; normalize it.
  const expRaw = row && row.expires_at ? String(row.expires_at).trim() : "";
  const expMs = expRaw ? Date.parse(/Z$|[+-]\d{2}:?\d{2}$/.test(expRaw)
    ? expRaw : expRaw.replace(" ", "T") + "Z") : NaN;
  if (!row || row.status !== "active" || !Number.isFinite(expMs) || expMs <= Date.now()) {
    await audit(env, "investor:anonymous", "investor.gate.denied", "invalid, revoked, or expired passkey");
    return { ok: false, status: 403, error: "Invalid, revoked, or expired investor passkey. Verified investors only." };
  }
  await env.DB.prepare("UPDATE investor_passkeys SET last_used_at = datetime('now') WHERE id = ?").bind(row.id).run();
  await audit(env, "investor:" + row.id, "investor.gate.granted", "passkey accepted");
  return { ok: true, actor: "investor:" + row.id, label: row.label || "verified investor" };
}
async function investorRoi(req, env) {
  const gate = await requireVerifiedInvestor(req, env);
  if (!gate.ok) return json(req, { error: gate.error, access: "verified_investors_only",
    intake: "POST /api/investors/intake (separate vetted intake; grants nothing by itself)",
    eligibility: INVESTOR_ELIGIBILITY }, gate.status);
  await audit(env, gate.actor, "investor.roi.view", "roi room opened by verified investor");
  return json(req, { ok: true, access: "verified_investor", investor: gate.label,
    qps_truth_001: true, standard: QPS_TRUTH_STANDARD,
    disclosure: INVESTOR_ROI.truth_disclosure,
    operational_status: INVESTOR_ROI.operational_status, roi: INVESTOR_ROI,
    frameworks: ["Containment Reflexion Audit (CRA Protocol)",
      "Sovereign Authorship Enforced License (SAEL)", "Coin Possession Cascade (CPC)"] });
}
// Separate vetted intake: no account, no sign-in, no portal access. A human
// reviews; approval issues a passkey the admin hands to the investor directly.
async function investorIntake(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "JSON body is required" }, 400);
  if (body.website_hp) return json(req, { ok: true, access: "pending" }, 201); // honeypot
  const ts = await verifyTurnstile(req, env, body);
  if (!ts.ok) return json(req, { error: ts.error }, 403);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(req, { error: "a valid firm email is required" }, 400);
  const investorType = INVESTOR_TYPES.includes(String(body.investor_type || "")) ? String(body.investor_type) : null;
  if (!investorType) return json(req, { error: "legit investors only: investor_type must be one of: " + INVESTOR_TYPES.join(", ") + ". Normal users and general businesses use Join, Verify, or creator/API onboarding instead.", eligibility: INVESTOR_ELIGIBILITY }, 403);
  const capitalBand = INVESTOR_CAPITAL_BANDS.includes(String(body.capital_band || "")) ? String(body.capital_band) : null;
  if (!capitalBand) return json(req, { error: "capital_band must be one of: " + INVESTOR_CAPITAL_BANDS.join(", ") }, 400);
  const name = cleanLandscapeLabel(body.name, 120);
  const organization = cleanLandscapeLabel(body.organization, 160);
  const role = cleanLandscapeLabel(body.role, 120);
  const focus = cleanLandscapeLabel(body.focus, 200);
  const message = body.message ? sanitizeAuditText(String(body.message)).slice(0, 2000) : "";
  if (name.length < 2) return json(req, { error: "your name is required" }, 400);
  if (organization.length < 2) return json(req, { error: "organization (fund / family office / institution) is required" }, 400);
  if (role.length < 2) return json(req, { error: "your decision-maker role is required" }, 400);
  if (focus.length < 8) return json(req, { error: "investment focus is required" }, 400);
  if (message.length < 40) return json(req, { error: "why QuickPrompt and why now (at least 40 characters) is required for vetting" }, 400);
  const website = String(body.website || "").slice(0, 300);
  const proofUrl = String(body.proof_url || "").slice(0, 300);
  const siteDomain = investorDomainOf(website);
  if (!siteDomain) return json(req, { error: "organization website must be a valid https URL" }, 400);
  if (!investorDomainOf(proofUrl)) return json(req, { error: "proof_url must be a valid https link (firm bio, LinkedIn, Crunchbase, or registry)" }, 400);
  const emailDomain = email.split("@")[1] || "";
  if (FREE_EMAIL_DOMAINS.has(emailDomain))
    return json(req, { error: "legit investors only: use your firm email address; free/personal email domains are not accepted for investor intake" }, 403);
  if (!investorDomainMatches(emailDomain, siteDomain))
    return json(req, { error: "intake email domain must match your organization website domain" }, 403);
  const att = body.attestations || {};
  if (att.accredited_or_institutional !== true || att.authority_to_invest !== true ||
      att.confidentiality !== true || att.truthful_identity !== true)
    return json(req, { error: "all attestations are required: accredited_or_institutional, authority_to_invest, confidentiality, truthful_identity" }, 400);
  await ensureInvestorTables(env);
  const id = "inv_" + [...crypto.getRandomValues(new Uint8Array(9))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare(`INSERT INTO investor_intake
    (id, name, email, organization, role, investor_type, capital_band, focus, message, website, proof_url, email_domain, attested_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`)
    .bind(id, name, email, organization, role, investorType, capitalBand, focus, message, website, proofUrl, emailDomain).run();
  await audit(env, "investor:intake", "investor.intake.submit", "type=" + investorType + " band=" + capitalBand);
  return json(req, { ok: true, access: "pending", intake_id: id,
    next_step: "Intake received. A human reviewer vets identity, organization, and investor status. If approved, an investor passkey is issued to you directly; this form does not sign you in." }, 201);
}
async function issueInvestorPasskey(env, { label, email, intakeId, days }) {
  const raw = "qp_inv_" + [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const id = "ipk_" + [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const expDays = Math.min(365, Math.max(1, Number(days) || 90));
  await env.DB.prepare(`INSERT INTO investor_passkeys (id, key_hash, label, email, intake_id, expires_at)
    VALUES (?, ?, ?, ?, ?, datetime('now', '+' || ? || ' days'))`)
    .bind(id, await sha256Hex(raw), label || null, email || null, intakeId || null, expDays).run();
  return { passkey_id: id, passkey: raw, expires_in_days: expDays,
    note: "Shown once. Hand it to the verified investor directly; only its SHA-256 hash is stored." };
}
async function adminInvestorIntakeList(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  await ensureInvestorTables(env);
  const status = String(url.searchParams.get("status") || "");
  const q = status
    ? env.DB.prepare("SELECT * FROM investor_intake WHERE status = ? ORDER BY created_at DESC LIMIT 200").bind(status)
    : env.DB.prepare("SELECT * FROM investor_intake ORDER BY created_at DESC LIMIT 200");
  const r = await q.all();
  const keys = await env.DB.prepare(
    "SELECT id, label, email, intake_id, status, expires_at, created_at, last_used_at FROM investor_passkeys ORDER BY created_at DESC LIMIT 200").all();
  return json(req, { intakes: r.results || [], passkeys: keys.results || [] });
}
async function adminInvestorIntakeDecide(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const body = await req.json().catch(() => null);
  const intakeId = String((body && body.intake_id) || "");
  const status = String((body && body.status) || "");
  if (!intakeId || !["approved", "denied", "pending"].includes(status))
    return json(req, { error: "intake_id and status (approved|denied|pending) are required" }, 400);
  await ensureInvestorTables(env);
  const row = await env.DB.prepare("SELECT * FROM investor_intake WHERE id = ?").bind(intakeId).first();
  if (!row) return json(req, { error: "no intake for that intake_id" }, 404);
  await env.DB.prepare("UPDATE investor_intake SET status = ?, decided_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
    .bind(status, intakeId).run();
  await audit(env, auth.actor, "investor.intake.decide", "intake=" + intakeId + " status=" + status);
  // Any decision revokes prior active passkeys for this intake: deny/pending
  // closes access, and re-approval rotates to exactly one fresh passkey.
  const revoked = await env.DB.prepare(
    "UPDATE investor_passkeys SET status = 'revoked', revoked_at = datetime('now') WHERE intake_id = ? AND status = 'active'")
    .bind(intakeId).run();
  const revokedCount = (revoked.meta && revoked.meta.changes) || 0;
  if (revokedCount) await audit(env, auth.actor, "investor.passkey.revoke",
    "intake=" + intakeId + " revoked=" + revokedCount + " on decide " + status);
  if (status !== "approved") return json(req, { ok: true, intake_id: intakeId, access: status, passkeys_revoked: revokedCount });
  const issued = await issueInvestorPasskey(env, {
    label: (row.organization || "investor") + " — " + (row.name || ""), email: row.email,
    intakeId, days: body.expires_days });
  await audit(env, auth.actor, "investor.passkey.issue", "intake=" + intakeId + " passkey=" + issued.passkey_id);
  return json(req, { ok: true, intake_id: intakeId, access: "approved", ...issued });
}
async function adminInvestorPasskey(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const body = await req.json().catch(() => null) || {};
  await ensureInvestorTables(env);
  if (body.action === "revoke") {
    const id = String(body.passkey_id || "");
    if (!id) return json(req, { error: "passkey_id is required" }, 400);
    const r = await env.DB.prepare("UPDATE investor_passkeys SET status = 'revoked', revoked_at = datetime('now') WHERE id = ?").bind(id).run();
    if (!r.meta || !r.meta.changes) return json(req, { error: "no passkey for that passkey_id" }, 404);
    await audit(env, auth.actor, "investor.passkey.revoke", "passkey=" + id);
    return json(req, { ok: true, passkey_id: id, status: "revoked" });
  }
  const issued = await issueInvestorPasskey(env, {
    label: cleanLandscapeLabel(body.label, 160) || "verified investor",
    email: String(body.email || "").slice(0, 200) || null, days: body.expires_days });
  await audit(env, auth.actor, "investor.passkey.issue", "direct passkey=" + issued.passkey_id);
  return json(req, { ok: true, ...issued }, 201);
}
async function adminInvestorList(req, env, url) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  await ensureInvestorTables(env);
  const status = String(url.searchParams.get("status") || "");
  const q = status
    ? env.DB.prepare(`SELECT ia.*, u.email, u.display_name FROM investor_access ia
        JOIN users u ON u.id = ia.user_id WHERE ia.status = ? ORDER BY ia.created_at DESC LIMIT 200`).bind(status)
    : env.DB.prepare(`SELECT ia.*, u.email, u.display_name FROM investor_access ia
        JOIN users u ON u.id = ia.user_id ORDER BY ia.created_at DESC LIMIT 200`);
  const r = await q.all();
  return json(req, { applications: r.results || [], count: (r.results || []).length });
}
async function adminInvestorDecide(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const body = await req.json().catch(() => null);
  const userId = String((body && body.user_id) || "");
  const status = String((body && body.status) || "");
  if (!userId || !["approved", "denied", "revoked", "pending"].includes(status))
    return json(req, { error: "user_id and status (approved|denied|revoked|pending) are required" }, 400);
  await ensureInvestorTables(env);
  const r = await env.DB.prepare(
    "UPDATE investor_access SET status = ?, decided_at = datetime('now'), updated_at = datetime('now'), approved_expires_at = CASE WHEN ? = 'approved' THEN datetime('now', '+90 days') ELSE NULL END WHERE user_id = ?")
    .bind(status, status, userId).run();
  if (!r.meta || !r.meta.changes) return json(req, { error: "no application for that user_id" }, 404);
  await audit(env, auth.actor, "investor.access.decide", "user=" + userId + " status=" + status);
  return json(req, { ok: true, user_id: userId, access: status, grants_portal_access: false,
    note: "Legacy signed-in application record only. Portal access requires an issued investor passkey (admin intake decide or POST /api/admin/investors/passkeys); normal user/business sign-in never opens the room." });
}

// Audit-chain verification: recompute every entry hash in seq order.
async function auditVerify(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const chain = await verifyChain(env);
  return json(req, { ok: chain.ok, checked: chain.checked, total: chain.total,
    total_returned: chain.checked, first_bad_seq: chain.first_bad_seq,
    head_hash: chain.head_hash, seq_gaps: chain.seq_gaps, truncated: chain.truncated });
}
// Backup/export (admin only): governance records, never credentials,
// sessions, password hashes, payout profiles, or connect accounts.
async function adminExport(req, env) {
  const auth = authenticateAdmin(req, env);
  if (!auth.ok) return json(req, { error: "unauthorized" }, auth.status);
  const tables = ["audit_ledger", "mesh_missions", "creations", "permissions", "submissions", "posts", "labels", "landscape_entities", "landscape_signals"];
  const data = {};
  for (const t of tables) {
    try { const r = await env.DB.prepare(`SELECT * FROM ${t} ORDER BY rowid ASC LIMIT 10000`).all(); data[t] = r.results || [];
      if (t === "audit_ledger") data[t] = data[t].map((e) => ({ ...e,
        actor: sanitizeAuditText(e.actor), detail: e.detail ? sanitizeAuditText(e.detail) : null }));
      if (t === "landscape_entities") data[t] = data[t].map((e) => ({ ...e,
        label: cleanLandscapeLabel(e.label), origin: cleanLandscapeLabel(e.origin),
        credit: cleanLandscapeLabel(e.credit), capability: cleanLandscapeLabel(e.capability, 200) })); }
    catch { data[t] = []; }
  }
  await audit(env, auth.actor, "admin.export", "tables=" + tables.join(","));
  return json(req, { exported_at: new Date().toISOString(), service: "atlas",
    excluded: ["investor_access", "users", "sessions", "login_attempts", "payout_profiles", "connect_accounts", "approvals", "monetization_leads", "media", "push_subscriptions", "oauth_states", "oauth_identities"],
    counts: Object.fromEntries(tables.map((t) => [t, data[t].length])), data },
    200, { "Content-Disposition": "attachment; filename=\"atlas-export.json\"" });
}

// ---- Social parity P0 (Dec 13, 2026) ----
// Media/reels, rich profiles, repost/quote/bookmark, hashtags/mentions/
// trending/search, groups, stories, polls, mute/restrict/close-friends,
// TOTP 2FA, OAuth (fail-closed until provider credentials are configured),
// realtime poll + WebSocket + typing/read/reactions, Web Push subscriptions,
// creator tiers/tips/subscriptions, analytics, suggestions, appeals, status.
// Power semantics: outside scaling gives the platform and workers more power;
// escalation is more governance power, never a slower platform.
const socialSchemas = new WeakMap();
async function ensureSocialTables(env) {
  if (!env.DB) return;
  if (socialSchemas.has(env.DB)) return socialSchemas.get(env.DB);
  const ready = (async () => {
    const marker=await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='qps_social_20261226'").first();
    if (marker) return;
    const alters = [
      "ALTER TABLE users ADD COLUMN username TEXT",
      "ALTER TABLE users ADD COLUMN consent_versions TEXT",
      "ALTER TABLE users ADD COLUMN bio TEXT",
      "ALTER TABLE users ADD COLUMN avatar_url TEXT",
      "ALTER TABLE users ADD COLUMN banner_url TEXT",
      "ALTER TABLE users ADD COLUMN website_url TEXT",
      "ALTER TABLE users ADD COLUMN location TEXT",
      "ALTER TABLE users ADD COLUMN verified_tier TEXT",
      "ALTER TABLE users ADD COLUMN totp_secret TEXT",
      "ALTER TABLE users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE posts ADD COLUMN media_ids TEXT",
      "ALTER TABLE posts ADD COLUMN quoted_post_id TEXT",
      "ALTER TABLE posts ADD COLUMN group_id TEXT",
      "ALTER TABLE posts ADD COLUMN kind TEXT NOT NULL DEFAULT 'post'",
      "ALTER TABLE messages ADD COLUMN media_id TEXT",
      "ALTER TABLE messages ADD COLUMN reply_to_id TEXT",
      "ALTER TABLE comments ADD COLUMN parent_id TEXT",
    ];
    for (const sql of alters) {
      try { await env.DB.prepare(sql).run(); }
      catch (err) { if (!/duplicate column name/i.test(err.message)) throw err; }
    }
    const tables = [
      `CREATE TABLE IF NOT EXISTS stack_versions (creation_id TEXT NOT NULL, version INTEGER NOT NULL CHECK(version>1),
       author_id TEXT, body TEXT, created_at TEXT DEFAULT (datetime('now')), PRIMARY KEY(creation_id,version))`,
      `CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, kind TEXT NOT NULL, mime TEXT NOT NULL, data_url TEXT NOT NULL, alt_text TEXT, byte_size INTEGER NOT NULL DEFAULT 0, sha256 TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS reposts (post_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS bookmarks (post_id TEXT NOT NULL, user_id TEXT NOT NULL, collection TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS post_hashtags (post_id TEXT NOT NULL, tag TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, tag))`,
      `CREATE TABLE IF NOT EXISTS post_mentions (post_id TEXT NOT NULL, mentioned_user_id TEXT NOT NULL, username TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, mentioned_user_id))`,
      `CREATE TABLE IF NOT EXISTS post_views (post_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS post_shares (id TEXT PRIMARY KEY, post_id TEXT NOT NULL, user_id TEXT NOT NULL, channel TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS groups (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE, description TEXT, privacy TEXT NOT NULL DEFAULT 'public', owner_id TEXT NOT NULL, rules TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS group_members (group_id TEXT NOT NULL, user_id TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', status TEXT NOT NULL DEFAULT 'active', joined_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (group_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS stories (id TEXT PRIMARY KEY, author_id TEXT NOT NULL, body TEXT, media_id TEXT, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS story_views (story_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (story_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS polls (post_id TEXT PRIMARY KEY, ends_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS poll_options (id TEXT PRIMARY KEY, post_id TEXT NOT NULL, label TEXT NOT NULL, position INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS poll_votes (post_id TEXT NOT NULL, user_id TEXT NOT NULL, option_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS mutes (muter_id TEXT NOT NULL, muted_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (muter_id, muted_id))`,
      `CREATE TABLE IF NOT EXISTS restricts (restricter_id TEXT NOT NULL, restricted_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (restricter_id, restricted_id))`,
      `CREATE TABLE IF NOT EXISTS close_friends (user_id TEXT NOT NULL, friend_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (user_id, friend_id))`,
      `CREATE TABLE IF NOT EXISTS oauth_states (state TEXT PRIMARY KEY, provider TEXT NOT NULL, birth_month INTEGER, birth_year INTEGER, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS oauth_identities (provider TEXT NOT NULL, provider_user_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (provider, provider_user_id))`,
      `CREATE TABLE IF NOT EXISTS typing_indicators (conversation_id TEXT NOT NULL, user_id TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (conversation_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS message_reads (message_id TEXT NOT NULL, user_id TEXT NOT NULL, read_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (message_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS message_reactions (message_id TEXT NOT NULL, user_id TEXT NOT NULL, emoji TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (message_id, user_id, emoji))`,
      `CREATE TABLE IF NOT EXISTS push_subscriptions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, endpoint TEXT NOT NULL UNIQUE, p256dh TEXT, auth TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS push_queue (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT, detail TEXT, status TEXT NOT NULL DEFAULT 'queued', created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS creator_tiers (id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, name TEXT NOT NULL, price_cents INTEGER NOT NULL, perks TEXT, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS creator_subscriptions (id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, subscriber_id TEXT NOT NULL, tier_id TEXT, status TEXT NOT NULL DEFAULT 'pending', amount_cents INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(creator_id, subscriber_id))`,
      `CREATE TABLE IF NOT EXISTS tips (id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, tipper_id TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS appeals (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, target_type TEXT, target_id TEXT, reason TEXT, status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
      `CREATE TABLE IF NOT EXISTS event_rsvps (hangout_id TEXT NOT NULL, user_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'going', created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (hangout_id, user_id))`,
      `CREATE TABLE IF NOT EXISTS provenance_seals (id TEXT PRIMARY KEY, title TEXT, origin TEXT NOT NULL, credit TEXT NOT NULL, content_sha256 TEXT NOT NULL, sealed_hash TEXT NOT NULL, cra_debt REAL NOT NULL, cra_solvency REAL NOT NULL, owner_id TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))` ,`CREATE INDEX IF NOT EXISTS idx_seals_hash ON provenance_seals(sealed_hash)`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_handle_ci ON users(lower(username)) WHERE username IS NOT NULL`,
      `CREATE INDEX IF NOT EXISTS idx_hashtags_tag ON post_hashtags(tag, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_audit_action_time ON audit_ledger(action,created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_posts_group ON posts(group_id, created_at DESC)`,
    ];
    const creates = tables.filter((sql) => !/CREATE (UNIQUE )?INDEX/.test(sql));
    const indexes = tables.filter((sql) => /CREATE (UNIQUE )?INDEX/.test(sql));
    for (const sql of [...creates,...indexes]) await env.DB.prepare(sql).run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS qps_social_20261226 (version INTEGER)").run();
  })();
  socialSchemas.set(env.DB, ready);
  try { return await ready; }
  catch (err) { socialSchemas.delete(env.DB); throw err; }
}
const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;
function parseHashtags(text) {
  return [...new Set((String(text || "").match(/#([A-Za-z0-9_]{1,50})/g) || []).map((t) => t.slice(1).toLowerCase()))].slice(0, 20);
}
function parseMentions(text) {
  return [...new Set((String(text || "").match(/@([A-Za-z0-9_]{3,30})/g) || []).map((t) => t.slice(1).toLowerCase()))].slice(0, 20);
}
async function indexPostText(env, postId, authorId, text) {
  for (const tag of parseHashtags(text)) {
    await env.DB.prepare("INSERT OR IGNORE INTO post_hashtags (post_id, tag) VALUES (?, ?)").bind(postId, tag).run();
  }
  for (const name of parseMentions(text)) {
    const u = await env.DB.prepare("SELECT id FROM users WHERE lower(username) = ?").bind(name).first();
    if (u && u.id !== authorId) {
      await env.DB.prepare("INSERT OR IGNORE INTO post_mentions (post_id, mentioned_user_id, username) VALUES (?, ?, ?)").bind(postId, u.id, name).run();
      await notify(env, u.id, "mention", "post=" + postId);
    }
  }
}
async function mediaForIds(env, ids) {
  const list = Array.isArray(ids) ? ids : [];
  const out = [];
  for (const id of list.slice(0, 10)) {
    const m = await env.DB.prepare("SELECT id, kind, mime, data_url, alt_text, byte_size FROM media WHERE id = ?").bind(id).first();
    if (m) out.push(m);
  }
  return out;
}
async function pollForPost(env, postId, userId) {
  const poll = await env.DB.prepare("SELECT post_id, ends_at FROM polls WHERE post_id = ?").bind(postId).first();
  if (!poll) return null;
  const opts = await env.DB.prepare(
    `SELECT o.id, o.label, (SELECT COUNT(*) FROM poll_votes v WHERE v.option_id = o.id) AS votes
     FROM poll_options o WHERE o.post_id = ? ORDER BY o.position`).bind(postId).all();
  const mine = userId ? await env.DB.prepare("SELECT option_id FROM poll_votes WHERE post_id = ? AND user_id = ?").bind(postId, userId).first() : null;
  const options = opts.results || [];
  return { ends_at: poll.ends_at, options, total_votes: options.reduce((a, o) => a + o.votes, 0), my_vote: mine ? mine.option_id : null };
}
async function enrichPosts(env, user, posts) {
  const out = [];
  for (const p of posts || []) {
    let extra = {};
    try {
      extra = await env.DB.prepare(
        `SELECT media_ids, quoted_post_id, group_id, kind,
          (SELECT COUNT(*) FROM reposts r WHERE r.post_id = posts.id) AS repost_count,
          (SELECT COUNT(*) FROM bookmarks b WHERE b.post_id = posts.id) AS bookmark_count,
          (SELECT COUNT(*) FROM comments c WHERE c.post_id = posts.id) AS comment_count,
          (SELECT COUNT(*) FROM post_views v WHERE v.post_id = posts.id) AS view_count,
          (SELECT COUNT(*) FROM post_shares s WHERE s.post_id = posts.id) AS share_count
         FROM posts WHERE id = ?`).bind(p.id).first() || {};
    } catch {}
    let flags = {};
    if (user) {
      try {
        flags = await env.DB.prepare(
          `SELECT EXISTS(SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?) AS liked,
                  EXISTS(SELECT 1 FROM reposts WHERE post_id = ? AND user_id = ?) AS reposted,
                  EXISTS(SELECT 1 FROM bookmarks WHERE post_id = ? AND user_id = ?) AS bookmarked`)
          .bind(p.id, user.id, p.id, user.id, p.id, user.id).first() || {};
      } catch {}
    }
    let mediaIds = [];
    try { mediaIds = JSON.parse(extra.media_ids || p.media_ids || "[]"); } catch {}
    const tags = await env.DB.prepare("SELECT tag FROM post_hashtags WHERE post_id = ?").bind(p.id).all().catch(() => ({ results: [] }));
    let quoted = null;
    const qid = extra.quoted_post_id || p.quoted_post_id;
    if (qid && user) quoted = await env.DB.prepare(
      `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username
       FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = ?1 AND ${visiblePost("?2")}`).bind(qid,user.id).first().catch(() => null);
    out.push({ ...p, kind: extra.kind || p.kind || "post", group_id: extra.group_id || p.group_id || null,
      media: await mediaForIds(env, mediaIds), hashtags: (tags.results || []).map((t) => t.tag),
      repost_count: extra.repost_count || 0, bookmark_count: extra.bookmark_count || 0,
      comment_count: p.comment_count ?? extra.comment_count ?? 0,
      view_count: extra.view_count || 0, share_count: extra.share_count || 0,
      liked: Boolean(flags.liked), reposted: Boolean(flags.reposted), bookmarked: Boolean(flags.bookmarked),
      quoted_post: quoted, poll: await pollForPost(env, p.id, user ? user.id : null).catch(() => null),
      sealed_hash: await sha256Hex(p.id + "|" + p.author_id + "|" + p.body) });
  }
  return out;
}
async function updateProfile(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body) return json(req, { error: "body required" }, 400);
  const fields = {};
  if (body.display_name !== undefined) fields.display_name = String(body.display_name).trim().slice(0, 80) || null;
  if (body.username !== undefined) {
    const un = String(body.username).trim().replace(/^@/, "");
    if (un && !USERNAME_RE.test(un)) return json(req, { error: "username must be 3-30 letters, numbers, underscores" }, 400);
    if (un) {
      const taken = await env.DB.prepare("SELECT id FROM users WHERE lower(username) = ? AND id != ?").bind(un.toLowerCase(), user.id).first();
      if (taken) return json(req, { error: "username taken" }, 409);
    }
    fields.username = un || null;
  }
  if (body.bio !== undefined) fields.bio = String(body.bio).slice(0, 500) || null;
  if (body.location !== undefined) fields.location = String(body.location).slice(0, 120) || null;
  for (const k of ["avatar_url", "banner_url", "website_url"]) {
    if (body[k] !== undefined) {
      const v = String(body[k] || "").trim().slice(0, 500);
      if (v && !/^https:\/\//.test(v) && !v.startsWith("data:image/")) return json(req, { error: k + " must be https or data:image" }, 400);
      fields[k] = v || null;
    }
  }
  if (user.is_teen && (body.profile_private === false || body.search_opt_in))
    return json(req,{error:"Teen accounts must stay private"},403);
  if (body.profile_private !== undefined) fields.profile_private = user.is_teen || body.profile_private ? 1 : 0;
  if (body.search_opt_in !== undefined) fields.search_opt_in = body.search_opt_in ? 1 : 0;
  const keys = Object.keys(fields);
  if (!keys.length) return json(req, { error: "no profile fields" }, 400);
  await env.DB.prepare(`UPDATE users SET ${keys.map((k) => k + " = ?").join(", ")}, updated_at = datetime('now') WHERE id = ?`)
    .bind(...keys.map((k) => fields[k]), user.id).run();
  await audit(env, "user:" + user.id, "profile.updated", keys.join(","));
  return json(req, { profile: await profilePayload(env, user.id, user.id) });
}
async function profilePayload(env, targetId, viewerId) {
  const row = await env.DB.prepare(
    `SELECT id, display_name, username, bio, avatar_url, banner_url, website_url, location,
            verified_tier, profile_private, created_at FROM users WHERE id = ?`).bind(targetId).first();
  if (!row) return null;
  const counts = await env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM follows WHERE followee_id = ?) AS followers,
            (SELECT COUNT(*) FROM follows WHERE follower_id = ?) AS following,
            (SELECT COUNT(*) FROM posts WHERE author_id = ?) AS posts,
            (SELECT COUNT(*) FROM friends WHERE status = 'accepted' AND (requester_id = ? OR addressee_id = ?)) AS friends`)
    .bind(targetId, targetId, targetId, targetId, targetId).first();
  let following = false, isFriend = false;
  if (viewerId && viewerId !== targetId) {
    following = Boolean(await env.DB.prepare("SELECT 1 AS x FROM follows WHERE follower_id = ? AND followee_id = ?").bind(viewerId, targetId).first());
    isFriend = await areFriends(env, viewerId, targetId);
  }
  return { ...row, profile_private: Boolean(row.profile_private), verified: Boolean(row.verified_tier),
    ...counts, following, is_friend: isFriend };
}
async function uploadMedia(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (await rateLimited(env, user.id, "social.media", 60)) return json(req, { error: "power escalation: media rate limit — more governance power applied, platform does not slow down" }, 429);
  const body = await req.json().catch(() => null);
  const dataUrl = body && typeof body.data_url === "string" ? body.data_url : "";
  const m = dataUrl.match(/^data:((?:image\/(?:png|jpeg|jpg|gif|webp))|(?:video\/(?:mp4|webm|quicktime))|(?:audio\/(?:mpeg|mp4|ogg|webm)));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return json(req, { error: "data_url must be base64 image/video/audio (png, jpeg, gif, webp, mp4, webm, mov, mp3)" }, 400);
  const mime = m[1], b64 = m[2];
  const byteSize = Math.floor(b64.length * 3 / 4);
  // D1 row ceiling: cap decoded media ~1.4MB until an R2 bucket is bound.
  // Short vertical reels fit; long video needs R2/Stream (documented gate).
  if (byteSize > 1400000) return json(req, { error: "media too large: 1.4MB max per upload until R2 media storage is bound; compress or trim the clip" }, 413);
  const kind = mime.startsWith("video/") ? (body.format === "reel" ? "reel" : "video") : mime.startsWith("audio/") ? "audio" : "photo";
  const hash = await sha256Hex(b64.slice(0, 4096) + "|" + byteSize);
  const blocked = await env.DB.prepare("SELECT sha256 FROM hash_blocklist WHERE sha256 = ?").bind(hash).first();
  if (blocked) return json(req, { error: "content blocked by hash match" }, 403);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO media (id, owner_id, kind, mime, data_url, alt_text, byte_size, sha256) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, user.id, kind, mime, dataUrl, body.alt_text ? String(body.alt_text).slice(0, 300) : null, byteSize, hash).run();
  await audit(env, "user:" + user.id, "social.media", kind + " bytes=" + byteSize);
  return json(req, { media: { id, kind, mime, byte_size: byteSize, alt_text: body.alt_text || null } }, 201);
}
async function getMedia(req, env, id) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const m = await env.DB.prepare("SELECT id, owner_id, kind, mime, data_url, alt_text, byte_size, created_at FROM media WHERE id = ?").bind(id).first();
  if (!m) return json(req, { error: "media not found" }, 404);
  return json(req, { media: m });
}
async function toggleRow(req, env, table, cols, vals, onStatus) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (req.method === "DELETE") {
    await env.DB.prepare(`DELETE FROM ${table} WHERE ${cols.map((c) => c + " = ?").join(" AND ")}`).bind(...vals(user)).run();
    return json(req, { active: false });
  }
  await env.DB.prepare(`INSERT OR IGNORE INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).bind(...vals(user)).run();
  return json(req, { active: true }, onStatus || 201);
}
async function repostPost(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const post = await readablePost(env,user,postId);
  if (!post) return json(req, { error: "post not found" }, 404);
  if (req.method === "DELETE") {
    await env.DB.prepare("DELETE FROM reposts WHERE post_id = ? AND user_id = ?").bind(postId, user.id).run();
    return json(req, { reposted: false });
  }
  await env.DB.prepare("INSERT OR IGNORE INTO reposts (post_id, user_id) VALUES (?, ?)").bind(postId, user.id).run();
  if (post.author_id !== user.id) await notify(env, post.author_id, "repost", "post=" + postId);
  await audit(env, "user:" + user.id, "social.repost", "post=" + postId);
  return json(req, { reposted: true }, 201);
}
async function bookmarkPost(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const post = await readablePost(env,user,postId);
  if (!post) return json(req, { error: "post not found" }, 404);
  if (req.method === "DELETE") {
    await env.DB.prepare("DELETE FROM bookmarks WHERE post_id = ? AND user_id = ?").bind(postId, user.id).run();
    return json(req, { bookmarked: false });
  }
  const body = await req.json().catch(() => ({}));
  await env.DB.prepare("INSERT OR REPLACE INTO bookmarks (post_id, user_id, collection) VALUES (?, ?, ?)")
    .bind(postId, user.id, body && body.collection ? String(body.collection).slice(0, 80) : null).run();
  return json(req, { bookmarked: true }, 201);
}
async function listBookmarks(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username, b.collection
     FROM bookmarks b JOIN posts p ON p.id = b.post_id JOIN users u ON u.id = p.author_id
     WHERE b.user_id = ? ORDER BY b.created_at DESC LIMIT 100`).bind(user.id).all();
  return json(req, { posts: await enrichPosts(env, user, rows.results || []) });
}
async function sharePost(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  await env.DB.prepare("INSERT INTO post_shares (id, post_id, user_id, channel) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), postId, user.id, body && body.channel ? String(body.channel).slice(0, 40) : "link").run();
  return json(req, { shared: true, url: "https://quickprompt.solutions/social#post/" + postId }, 201);
}
async function viewPost(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await env.DB.prepare("INSERT OR IGNORE INTO post_views (post_id, user_id) VALUES (?, ?)").bind(postId, user.id).run();
  return json(req, { viewed: true });
}
async function trending(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const tags = await env.DB.prepare(
    `SELECT h.tag, COUNT(*) AS posts FROM post_hashtags h JOIN posts p ON p.id=h.post_id JOIN users u ON u.id=p.author_id
     WHERE ${PUBLIC_POST} AND ${visiblePost("?1")} AND h.created_at > datetime('now', '-7 days') GROUP BY h.tag ORDER BY posts DESC LIMIT 25`).bind(user.id).all();
  const topics = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.display_name AS author_name, u.username AS author_username, u.id AS author_id,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count
     FROM posts p JOIN users u ON u.id = p.author_id
     WHERE ${PUBLIC_POST} AND ${visiblePost("?1")} AND p.created_at > datetime('now', '-7 days')
     ORDER BY like_count DESC, p.created_at DESC LIMIT 25`).bind(user.id).all();
  return json(req, { hashtags: tags.results || [], posts: await enrichPosts(env, user, topics.results || []) });
}
async function hashtagPosts(req, env, tag) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username
     FROM post_hashtags h JOIN posts p ON p.id = h.post_id JOIN users u ON u.id = p.author_id
     WHERE h.tag = ? AND ${PUBLIC_POST} AND ${visiblePost("?2")} ORDER BY p.created_at DESC LIMIT 100`)
    .bind(String(tag).replace(/^#/, "").toLowerCase(),user.id).all();
  return json(req, { tag: String(tag).toLowerCase(), posts: await enrichPosts(env, user, rows.results || []) });
}
async function contentSearch(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
  if (q.length < 2) return json(req, { posts: [], users: [], hashtags: [], groups: [] });
  const like = q; // instr() substring match: D1 LIKE 500s on patterns >~47 chars (live-verified Dec 13)
  const posts = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username
     FROM posts p JOIN users u ON u.id = p.author_id
     WHERE instr(lower(p.body), lower(?)) > 0 AND ${PUBLIC_POST} AND ${visiblePost("?2")}
     ORDER BY p.created_at DESC LIMIT 50`).bind(like, user.id).all();
  const users = await env.DB.prepare(
    `SELECT id, display_name, username, bio, avatar_url, verified_tier FROM users u
     WHERE ${PUBLIC_USER} AND NOT EXISTS(SELECT 1 FROM blocks WHERE (blocker_id=?1 AND blocked_id=u.id) OR (blocked_id=?1 AND blocker_id=u.id)) AND (instr(lower(display_name), lower(?)) > 0 OR instr(lower(username), lower(?)) > 0 OR instr(lower(bio), lower(?)) > 0)
     LIMIT 25`).bind(user.id,like, like, like).all();
  const tags = await env.DB.prepare(
    `SELECT h.tag, COUNT(*) AS posts FROM post_hashtags h JOIN posts p ON p.id=h.post_id JOIN users u ON u.id=p.author_id
     WHERE instr(lower(h.tag),lower(?))>0 AND ${PUBLIC_POST} AND ${visiblePost("?2")} GROUP BY h.tag ORDER BY posts DESC LIMIT 25`)
    .bind(like,user.id).all();
  const groups = await env.DB.prepare(
    `SELECT g.id, g.name, g.slug, g.description, g.privacy,
            (SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id AND m.status = 'active') AS member_count
     FROM groups g WHERE g.privacy='public' AND (instr(lower(g.name), lower(?)) > 0 OR instr(lower(g.description), lower(?)) > 0) LIMIT 25`).bind(like, like).all();
  return json(req, { posts: await enrichPosts(env, user, posts.results || []), users: users.results || [],
    hashtags: tags.results || [], groups: groups.results || [] });
}
async function forYou(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const limit = Math.max(1,Math.min(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 100));
  const rows = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
            (SELECT COUNT(*) FROM reposts r WHERE r.post_id = p.id) AS repost_count,
            EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.followee_id = p.author_id) AS followed,
            (SELECT COUNT(*) FROM post_hashtags h WHERE h.post_id = p.id AND h.tag IN
              (SELECT h2.tag FROM post_hashtags h2 JOIN posts p2 ON p2.id = h2.post_id
               JOIN likes l2 ON l2.post_id = p2.id WHERE l2.user_id = ?)) AS interest_match,
            EXISTS(SELECT 1 FROM labels WHERE target_type='post' AND target_id=p.id) AS warned,
            (julianday('now') - julianday(p.created_at)) AS age_days
     FROM posts p JOIN users u ON u.id = p.author_id
     WHERE ${visiblePost("?1")} AND ${PUBLIC_POST}
       AND (?=0 OR EXISTS(SELECT 1 FROM group_members gm WHERE gm.group_id=p.group_id AND gm.user_id=?1 AND gm.status='active'))
     ORDER BY p.created_at DESC,p.id LIMIT 100`).bind(user.id,user.id,url.searchParams.get("mode")==="communities"?1:0).all();
  const weights={};
  for (const k of Object.keys(defaults))
    if (url.searchParams.has(k)) weights[k]=Number(url.searchParams.get(k));
  const seen=new Map();
  const ranked=(rows.results || []).map(p=>{
    const repeats=seen.get(p.author_id)||0;
    seen.set(p.author_id,repeats+1);
    const signals={
      R:unit((p.followed+p.interest_match)/2),
      F:1/(1+Math.max(0,p.age_days)),
      Q:unit(p.like_count/10),
      D:1/(1+repeats),
      C:unit(p.comment_count/5),
      H:p.warned,
      N:unit(repeats/4)
    };
    const reason=[p.followed && "You follow this creator",p.interest_match && "Shared interests",
      !repeats && "First recent post from this creator",p.warned && "Content warning"]
      .filter(Boolean).join(" · ") || "Recent public post";
    return {...p,...rankSignals(signals,weights),signals,reason};
  }).sort((a,b)=>b.score-a.score).slice(0,limit);
  return json(req,{posts:await enrichPosts(env,user,ranked),defaults});
}
async function createGroup(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const name = body && typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  if (!name) return json(req, { error: "group name required" }, 400);
  const privacy = ["public", "private"].includes(body.privacy) ? body.privacy : "public";
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) + "-" + randomHex(3);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO groups (id, name, slug, description, privacy, owner_id, rules) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(id, name, slug, body.description ? String(body.description).slice(0, 1000) : null, privacy, user.id,
      body.rules ? String(body.rules).slice(0, 2000) : null).run();
  await env.DB.prepare("INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, 'owner')").bind(id, user.id).run();
  await audit(env, "user:" + user.id, "group.created", slug);
  return json(req, { group: { id, name, slug, privacy, owner_id: user.id, member_count: 1, my_role: "owner" } }, 201);
}
async function listGroups(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const mine = url.searchParams.get("mine") === "1";
  const rows = await env.DB.prepare(
    `SELECT g.id, g.name, g.slug, g.description, g.privacy, g.owner_id, g.created_at,
            (SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id AND m.status = 'active') AS member_count,
            (SELECT role FROM group_members m WHERE m.group_id = g.id AND m.user_id = ? AND m.status = 'active') AS my_role
     FROM groups g WHERE ${mine ? "EXISTS(SELECT 1 FROM group_members m WHERE m.group_id = g.id AND m.user_id = ? AND m.status = 'active')" : "(g.privacy = 'public' OR EXISTS(SELECT 1 FROM group_members m WHERE m.group_id = g.id AND m.user_id = ?))"}
     ORDER BY member_count DESC, g.created_at DESC LIMIT 100`).bind(user.id, user.id).all();
  return json(req, { groups: rows.results || [] });
}
async function groupAction(req, env, groupId, action) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const group = await env.DB.prepare("SELECT * FROM groups WHERE id = ? OR slug = ?").bind(groupId, groupId).first();
  if (!group) return json(req, { error: "group not found" }, 404);
  const member = await env.DB.prepare("SELECT role, status FROM group_members WHERE group_id = ? AND user_id = ?").bind(group.id, user.id).first();
  if (action === "get") {
    if (group.privacy === "private" && (!member || member.status !== "active")) return json(req, { error: "private group" }, 403);
    const members = await env.DB.prepare(
      `SELECT u.id, u.display_name, u.username, u.avatar_url, m.role FROM group_members m
       JOIN users u ON u.id = m.user_id WHERE m.group_id = ? AND m.status = 'active' LIMIT 200`).bind(group.id).all();
    return json(req, { group: { ...group, my_role: member && member.status === "active" ? member.role : null },
      members: members.results || [] });
  }
  if (action === "join") {
    const status = group.privacy === "private" ? "pending" : "active";
    await env.DB.prepare("INSERT OR REPLACE INTO group_members (group_id, user_id, role, status) VALUES (?, ?, 'member', ?)")
      .bind(group.id, user.id, status).run();
    if (status === "pending") await notify(env, group.owner_id, "group_join_request", "group=" + group.id);
    return json(req, { joined: status === "active", status }, status === "active" ? 201 : 202);
  }
  if (action === "leave") {
    if (group.owner_id === user.id) return json(req, { error: "owner cannot leave; transfer or delete" }, 400);
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ? AND user_id = ?").bind(group.id, user.id).run();
    return json(req, { left: true });
  }
  if (action === "posts") {
    if (group.privacy === "private" && (!member || member.status !== "active")) return json(req, { error: "private group" }, 403);
    const rows = await env.DB.prepare(
      `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author_name, u.username AS author_username
       FROM posts p JOIN users u ON u.id = p.author_id WHERE p.group_id = ?
       ORDER BY p.created_at DESC LIMIT 100`).bind(group.id).all();
    return json(req, { group: { id: group.id, name: group.name }, posts: await enrichPosts(env, user, rows.results || []) });
  }
  if (action === "approve") {
    if (!member || !["owner", "admin", "moderator"].includes(member.role)) return json(req, { error: "moderator role required" }, 403);
    const body = await req.json().catch(() => null);
    if (!body || !body.user_id) return json(req, { error: "user_id required" }, 400);
    await env.DB.prepare("UPDATE group_members SET status = 'active' WHERE group_id = ? AND user_id = ?").bind(group.id, body.user_id).run();
    return json(req, { approved: true });
  }
  return json(req, { error: "unknown group action" }, 400);
}
async function createStory(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const text = body && typeof body.body === "string" ? body.body.trim().slice(0, 1000) : "";
  const mediaId = body && body.media_id ? String(body.media_id) : null;
  if (!text && !mediaId) return json(req, { error: "story body or media_id required" }, 400);
  if (mediaId) {
    const m = await env.DB.prepare("SELECT id FROM media WHERE id = ? AND owner_id = ?").bind(mediaId, user.id).first();
    if (!m) return json(req, { error: "media not found" }, 404);
  }
  const id = crypto.randomUUID();
  const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);
  await env.DB.prepare("INSERT INTO stories (id, author_id, body, media_id, expires_at) VALUES (?, ?, ?, ?, ?)")
    .bind(id, user.id, text || null, mediaId, expires).run();
  await audit(env, "user:" + user.id, "social.story", "story=" + id);
  return json(req, { story: { id, author_id: user.id, body: text || null, media_id: mediaId, expires_at: expires } }, 201);
}
async function listStories(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT s.id, s.body, s.media_id, s.expires_at, s.created_at, u.id AS author_id,
            u.display_name AS author_name, u.username AS author_username, u.avatar_url AS author_avatar,
            (SELECT COUNT(*) FROM story_views v WHERE v.story_id = s.id) AS view_count
     FROM stories s JOIN users u ON u.id = s.author_id
     WHERE s.expires_at > datetime('now')
       AND (s.author_id = ? OR s.author_id IN (SELECT followee_id FROM follows WHERE follower_id = ?)
            OR s.author_id IN (SELECT friend_id FROM close_friends WHERE user_id = ?))
       AND s.author_id NOT IN (SELECT blocked_id FROM blocks WHERE blocker_id = ?)
     ORDER BY s.created_at DESC LIMIT 100`).bind(user.id, user.id, user.id, user.id).all();
  const stories = [];
  for (const s of rows.results || []) {
    stories.push({ ...s, media: s.media_id ? (await mediaForIds(env, [s.media_id]))[0] || null : null });
  }
  return json(req, { stories });
}
async function viewStory(req, env, storyId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await env.DB.prepare("INSERT OR IGNORE INTO story_views (story_id, user_id) VALUES (?, ?)").bind(storyId, user.id).run();
  return json(req, { viewed: true });
}
async function votePoll(req, env, postId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !body.option_id) return json(req, { error: "option_id required" }, 400);
  const opt = await env.DB.prepare("SELECT id FROM poll_options WHERE id = ? AND post_id = ?").bind(body.option_id, postId).first();
  if (!opt) return json(req, { error: "poll option not found" }, 404);
  const poll = await env.DB.prepare("SELECT ends_at FROM polls WHERE post_id = ?").bind(postId).first();
  if (poll && poll.ends_at && poll.ends_at <= new Date().toISOString().replace("T", " ").slice(0, 19)) {
    return json(req, { error: "poll ended" }, 409);
  }
  await env.DB.prepare("INSERT OR REPLACE INTO poll_votes (post_id, user_id, option_id) VALUES (?, ?, ?)")
    .bind(postId, user.id, body.option_id).run();
  return json(req, { poll: await pollForPost(env, postId, user.id) });
}
// TOTP (RFC 6238) 2FA
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Encode(bytes) {
  let bits = 0, val = 0, out = "";
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
function base32Decode(str) {
  let bits = 0, val = 0; const out = [];
  for (const ch of String(str).toUpperCase().replace(/=+$/, "")) {
    const i = B32.indexOf(ch); if (i < 0) continue;
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function totpCode(secret, counter) {
  const key = await crypto.subtle.importKey("raw", base32Decode(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new Uint8Array(8);
  let c = counter;
  for (let i = 7; i >= 0; i--) { msg[i] = c & 255; c = Math.floor(c / 256); }
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const off = sig[sig.length - 1] & 15;
  const code = (((sig[off] & 127) << 24) | (sig[off + 1] << 16) | (sig[off + 2] << 8) | sig[off + 3]) % 1000000;
  return String(code).padStart(6, "0");
}
async function verifyTotp(secret, code) {
  if (!secret || !/^\d{6}$/.test(String(code || ""))) return false;
  const counter = Math.floor(Date.now() / 30000);
  for (const delta of [-1, 0, 1]) {
    if (timingSafeEqual(await totpCode(secret, counter + delta), String(code))) return true;
  }
  return false;
}
async function totpSetup(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const secret = base32Encode(crypto.getRandomValues(new Uint8Array(20)));
  await env.DB.prepare("UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?").bind(secret, user.id).run();
  const label = encodeURIComponent("QuickPrompt:" + (user.email || user.id));
  return json(req, { totp_secret: secret,
    otpauth_url: `otpauth://totp/${label}?secret=${secret}&issuer=QuickPrompt&digits=6&period=30`,
    note: "Add to your authenticator app, then POST /api/auth/2fa/enable with a current code. Shown once to you only." });
}
async function totpEnable(req, env, enable) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const row = await env.DB.prepare("SELECT totp_secret, totp_enabled FROM users WHERE id = ?").bind(user.id).first();
  if (!row || !row.totp_secret) return json(req, { error: "run 2fa setup first" }, 400);
  if (!(await verifyTotp(row.totp_secret, body && body.code))) return json(req, { error: "invalid code" }, 401);
  await env.DB.prepare("UPDATE users SET totp_enabled = ? WHERE id = ?").bind(enable ? 1 : 0, user.id).run();
  await audit(env, "user:" + user.id, enable ? "auth.2fa_enabled" : "auth.2fa_disabled", "totp");
  return json(req, { totp_enabled: enable });
}
// OAuth Google / Apple / Facebook — fail-closed until provider credentials
// are configured as Worker secrets. Age gate still applies to new accounts.
const OAUTH_PROVIDERS = {
  google: { idEnv: "GOOGLE_CLIENT_ID", secretEnv: "GOOGLE_CLIENT_SECRET",
    auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token",
    scope: "openid email profile" },
  facebook: { idEnv: "FACEBOOK_CLIENT_ID", secretEnv: "FACEBOOK_CLIENT_SECRET",
    auth: "https://www.facebook.com/v19.0/dialog/oauth", token: "https://graph.facebook.com/v19.0/oauth/access_token",
    scope: "email public_profile" },
  apple: { idEnv: "APPLE_CLIENT_ID", secretEnv: "APPLE_CLIENT_SECRET",
    auth: "https://appleid.apple.com/auth/authorize", token: "https://appleid.apple.com/auth/token",
    scope: "name email" },
};
function oauthRedirect(env, provider) {
  return (env.OAUTH_REDIRECT_BASE || "https://api.quickprompt.solutions") +
    "/api/auth/oauth/" + provider + "/callback";
}
async function oauthStart(req, env, provider, url) {
  const cfg = OAUTH_PROVIDERS[provider];
  if (!cfg) return json(req, { error: "unknown provider" }, 404);
  if (!env[cfg.idEnv] || !env[cfg.secretEnv]) {
    return json(req, { error: provider + " sign-in not configured", configured: false,
      detail: "provider client credentials pending secure entry; email/password + TOTP remain live" }, 503);
  }
  const state = randomHex(24);
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19);
  const bm = parseInt(url.searchParams.get("birth_month") || "", 10) || null;
  const by = parseInt(url.searchParams.get("birth_year") || "", 10) || null;
  await env.DB.prepare("INSERT INTO oauth_states (state, provider, birth_month, birth_year, expires_at) VALUES (?, ?, ?, ?, ?)")
    .bind(state, provider, bm, by, expires).run();
  const params = new URLSearchParams({ client_id: env[cfg.idEnv], redirect_uri: oauthRedirect(env, provider),
    response_type: "code", scope: cfg.scope, state });
  if (provider === "apple") params.set("response_mode", "query");
  return Response.redirect(cfg.auth + "?" + params.toString(), 302);
}
async function oauthCallback(req, env, provider, url) {
  const cfg = OAUTH_PROVIDERS[provider];
  if (!cfg) return json(req, { error: "unknown provider" }, 404);
  if (!env[cfg.idEnv] || !env[cfg.secretEnv]) return json(req, { error: provider + " sign-in not configured" }, 503);
  const code = url.searchParams.get("code"), state = url.searchParams.get("state");
  if (!code || !state) return json(req, { error: "code and state required" }, 400);
  const st = await env.DB.prepare("SELECT * FROM oauth_states WHERE state = ? AND provider = ? AND expires_at > datetime('now')")
    .bind(state, provider).first();
  if (!st) return json(req, { error: "invalid or expired state" }, 400);
  await env.DB.prepare("DELETE FROM oauth_states WHERE state = ?").bind(state).run();
  const tokenRes = await fetch(cfg.token, { method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env[cfg.idEnv], client_secret: env[cfg.secretEnv],
      code, grant_type: "authorization_code", redirect_uri: oauthRedirect(env, provider) }).toString() });
  const tok = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tok.access_token) return json(req, { error: "provider token exchange failed" }, 502);
  let providerId = null, email = null, name = null;
  if (provider === "google") {
    const info = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: "Bearer " + tok.access_token } })).json().catch(() => ({}));
    providerId = info.sub; email = info.email; name = info.name;
  } else if (provider === "facebook") {
    const info = await (await fetch("https://graph.facebook.com/me?fields=id,name,email&access_token=" +
      encodeURIComponent(tok.access_token))).json().catch(() => ({}));
    providerId = info.id; email = info.email; name = info.name;
  } else if (provider === "apple" && tok.id_token) {
    try {
      const payload = JSON.parse(atob(tok.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      providerId = payload.sub; email = payload.email;
    } catch {}
  }
  if (!providerId) return json(req, { error: "provider identity missing" }, 502);
  let userId = null;
  const linked = await env.DB.prepare("SELECT user_id FROM oauth_identities WHERE provider = ? AND provider_user_id = ?")
    .bind(provider, String(providerId)).first();
  if (linked) userId = linked.user_id;
  else if (email) {
    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(String(email).toLowerCase()).first();
    if (existing) return json(req,{error:"Sign in using your existing method to link accounts"},409);
  }
  if (!userId) {
    // New account: same 13+ age gate as email registration. Birth date never stored.
    const now = new Date();
    if (!st.birth_month || !st.birth_year || st.birth_month<1 || st.birth_month>12 || st.birth_year<1900) {
      return json(req, { error: "date of birth (month and year) required to create an account; restart sign-in with birth_month and birth_year" }, 400);
    }
    let age = now.getUTCFullYear() - st.birth_year;
    if (st.birth_month >= now.getUTCMonth() + 1) age -= 1;
    if (age < 13) return json(req, { error: "QuickPrompt is for ages 13 and up." }, 403);
    const isTeen = age < 18;
    userId = crypto.randomUUID();
    await env.DB.prepare(
      `INSERT INTO users (id, email, display_name, age_verified_13plus, age_verified_at, is_teen,
         profile_private, dms_from_strangers, search_opt_in)
       VALUES (?, ?, ?, 1, datetime('now'), ?, ?, ?, ?)`)
      .bind(userId, email ? String(email).toLowerCase() : null, name || null,
        isTeen ? 1 : 0, isTeen ? 1 : 0, isTeen ? 0 : 1, isTeen ? 0 : 1).run();
  }
  await env.DB.prepare("INSERT OR IGNORE INTO oauth_identities (provider, provider_user_id, user_id) VALUES (?, ?, ?)")
    .bind(provider, String(providerId), userId).run();
  const account=await env.DB.prepare("SELECT totp_enabled FROM users WHERE id=?").bind(userId).first();
  if (!account || account.totp_enabled) return json(req,{error:"Use password and second factor"},403);
  const session = await createSession(env, userId);
  await audit(env, "user:" + userId, "account.oauth_login", provider);
  return new Response(null, { status: 302, headers: {
    Location: "https://quickprompt.solutions/social",
    "Set-Cookie": sessionCookieHeader(session.token),
    "Cache-Control": "no-store", ...SEC_HEADERS } });
}
// Realtime: poll + typing + read receipts + reactions + WebSocket (per-isolate)
async function realtimePoll(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const since = url.searchParams.get("since") || "1970-01-01 00:00:00";
  const msgs = await env.DB.prepare(
    `SELECT msg.id, msg.conversation_id, msg.sender_id, msg.body, msg.media_id, msg.created_at
     FROM messages msg JOIN conversation_members m ON m.conversation_id = msg.conversation_id AND m.user_id = ?
     WHERE msg.created_at > ? AND msg.sender_id != ? ORDER BY msg.created_at ASC LIMIT 100`)
    .bind(user.id, since, user.id).all();
  const notes = await env.DB.prepare(
    "SELECT id, kind, detail, created_at FROM notifications WHERE user_id = ? AND created_at > ? ORDER BY created_at ASC LIMIT 50")
    .bind(user.id, since).all();
  const typing = await env.DB.prepare(
    `SELECT t.conversation_id, t.user_id FROM typing_indicators t
     JOIN conversation_members m ON m.conversation_id = t.conversation_id AND m.user_id = ?
     WHERE t.user_id != ? AND t.updated_at > datetime('now', '-15 seconds')`).bind(user.id, user.id).all();
  return json(req, { messages: msgs.results || [], notifications: notes.results || [],
    typing: typing.results || [], server_time: new Date().toISOString().replace("T", " ").slice(0, 19) });
}
async function typingIndicator(req, env, conversationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) return json(req, { error: "not a member" }, 403);
  await env.DB.prepare(
    `INSERT INTO typing_indicators (conversation_id, user_id, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(conversation_id, user_id) DO UPDATE SET updated_at = datetime('now')`)
    .bind(conversationId, user.id).run();
  return json(req, { typing: true });
}
async function readMessages(req, env, conversationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) return json(req, { error: "not a member" }, 403);
  const rows = await env.DB.prepare("SELECT id FROM messages WHERE conversation_id = ? AND sender_id != ?")
    .bind(conversationId, user.id).all();
  for (const r of rows.results || []) {
    await env.DB.prepare("INSERT OR IGNORE INTO message_reads (message_id, user_id) VALUES (?, ?)").bind(r.id, user.id).run();
  }
  return json(req, { read: (rows.results || []).length });
}
async function reactMessage(req, env, messageId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const msg = await env.DB.prepare("SELECT conversation_id FROM messages WHERE id = ?").bind(messageId).first();
  if (!msg) return json(req, { error: "message not found" }, 404);
  if (!(await conversationMember(env, msg.conversation_id, user.id))) return json(req, { error: "not a member" }, 403);
  const body = await req.json().catch(() => null);
  const emoji = body && typeof body.emoji === "string" ? body.emoji.slice(0, 8) : "";
  if (!emoji) return json(req, { error: "emoji required" }, 400);
  if (req.method === "DELETE") {
    await env.DB.prepare("DELETE FROM message_reactions WHERE message_id = ? AND user_id = ? AND emoji = ?")
      .bind(messageId, user.id, emoji).run();
    return json(req, { reacted: false });
  }
  await env.DB.prepare("INSERT OR IGNORE INTO message_reactions (message_id, user_id, emoji) VALUES (?, ?, ?)")
    .bind(messageId, user.id, emoji).run();
  return json(req, { reacted: true, emoji }, 201);
}
const _wsRooms = new Map();
async function websocketChat(req, env, url) {
  if (req.headers.get("Upgrade") !== "websocket") return json(req, { error: "websocket upgrade required" }, 426);
  if (typeof WebSocketPair === "undefined") return json(req, { error: "websocket unavailable in this runtime; use /api/realtime/poll" }, 501);
  const token = url.searchParams.get("token") || "";
  const conversationId = url.searchParams.get("conversation_id") || "";
  const fakeReq = new Request(req.url, { headers: { Authorization: "Bearer " + token } });
  const user = await sessionUser(fakeReq, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) return json(req, { error: "not a member" }, 403);
  const pair = new WebSocketPair();
  const client = pair[0], server = pair[1];
  server.accept();
  if (!_wsRooms.has(conversationId)) _wsRooms.set(conversationId, new Set());
  _wsRooms.get(conversationId).add(server);
  server.addEventListener("message", async (event) => {
    try {
      const data = JSON.parse(String(event.data || "{}"));
      if (data.type === "typing") {
        await env.DB.prepare(
          `INSERT INTO typing_indicators (conversation_id, user_id, updated_at) VALUES (?, ?, datetime('now'))
           ON CONFLICT(conversation_id, user_id) DO UPDATE SET updated_at = datetime('now')`)
          .bind(conversationId, user.id).run();
      } else if (data.type === "message" && typeof data.body === "string" && data.body.trim()) {
        const id = crypto.randomUUID();
        const text = data.body.trim().slice(0, 4000);
        await env.DB.prepare("INSERT INTO messages (id, conversation_id, sender_id, body) VALUES (?, ?, ?, ?)")
          .bind(id, conversationId, user.id, text).run();
        const payload = JSON.stringify({ type: "message", message: { id, sender_id: user.id, body: text } });
        for (const sock of _wsRooms.get(conversationId) || []) { try { sock.send(payload); } catch {} }
        return;
      }
      const payload = JSON.stringify({ type: data.type || "event", user_id: user.id });
      for (const sock of _wsRooms.get(conversationId) || []) {
        if (sock !== server) { try { sock.send(payload); } catch {} }
      }
    } catch {}
  });
  const cleanup = () => { const room = _wsRooms.get(conversationId); if (room) room.delete(server); };
  server.addEventListener("close", cleanup);
  server.addEventListener("error", cleanup);
  return new Response(null, { status: 101, webSocket: client });
}
// Web Push subscriptions (delivery activates when VAPID keys are configured)
async function pushConfig(req, env) {
  return json(req, { configured: Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY),
    vapid_public_key: env.VAPID_PUBLIC_KEY || null,
    detail: env.VAPID_PUBLIC_KEY ? "web push ready" : "subscriptions are stored and queued; VAPID keys pending secure entry for delivery" });
}
async function pushSubscribe(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (req.method === "DELETE") {
    const body = await req.json().catch(() => ({}));
    await env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?")
      .bind(user.id, body && body.endpoint ? String(body.endpoint) : "").run();
    return json(req, { subscribed: false });
  }
  const body = await req.json().catch(() => null);
  const sub = body && body.subscription ? body.subscription : body;
  if (!sub || !sub.endpoint || !/^https:\/\//.test(String(sub.endpoint))) {
    return json(req, { error: "push subscription endpoint required" }, 400);
  }
  const keys = sub.keys || {};
  await env.DB.prepare(
    `INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`)
    .bind(crypto.randomUUID(), user.id, String(sub.endpoint).slice(0, 1000),
      keys.p256dh ? String(keys.p256dh).slice(0, 300) : null, keys.auth ? String(keys.auth).slice(0, 200) : null).run();
  return json(req, { subscribed: true, delivery_configured: Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) }, 201);
}
// Creator tiers / tips / subscriptions (Connect split when configured,
// direct payout links otherwise; teen creators blocked 403 as everywhere)
async function creatorTiers(req, env, creatorId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT id, creator_id, name, price_cents, perks, active FROM creator_tiers WHERE creator_id = ? AND active = 1 ORDER BY price_cents")
      .bind(creatorId).all();
    return json(req, { tiers: rows.results || [] });
  }
  if (creatorId !== user.id) return json(req, { error: "only the creator can set tiers" }, 403);
  if (user.is_teen) return json(req, { error: "monetization is available for adult accounts (18+)" }, 403);
  const body = await req.json().catch(() => null);
  const price = Number(body && body.price_cents);
  if (!body || !body.name || !Number.isInteger(price) || price < 100 || price > 10000000) {
    return json(req, { error: "name and price_cents (100..10000000) required" }, 400);
  }
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO creator_tiers (id, creator_id, name, price_cents, perks) VALUES (?, ?, ?, ?, ?)")
    .bind(id, user.id, String(body.name).slice(0, 80), price, body.perks ? String(body.perks).slice(0, 1000) : null).run();
  await audit(env, "user:" + user.id, "creator.tier_created", "price_cents=" + price);
  return json(req, { tier: { id, creator_id: user.id, name: String(body.name).slice(0, 80), price_cents: price } }, 201);
}
async function creatorPay(req, env, creatorId, kind) {
  const buyer = await requireUser(req, env);
  if (!buyer) return json(req, { error: "unauthorized" }, 401);
  const creator = await env.DB.prepare("SELECT id, is_teen FROM users WHERE id = ?").bind(creatorId).first();
  if (!creator || creator.is_teen) return json(req, { error: "creator not available" }, 404);
  const body = await req.json().catch(() => ({}));
  let amount = Number(body && body.amount_cents), tierId = null;
  if (kind === "subscribe") {
    const tier = body && body.tier_id
      ? await env.DB.prepare("SELECT * FROM creator_tiers WHERE id = ? AND creator_id = ? AND active = 1").bind(body.tier_id, creatorId).first()
      : await env.DB.prepare("SELECT * FROM creator_tiers WHERE creator_id = ? AND active = 1 ORDER BY price_cents LIMIT 1").bind(creatorId).first();
    if (!tier) return json(req, { error: "creator has no subscription tier" }, 404);
    amount = tier.price_cents; tierId = tier.id;
  }
  if (!Number.isInteger(amount) || amount < 100 || amount > 10000000) {
    return json(req, { error: "amount_cents must be an integer 100..10000000" }, 400);
  }
  if (!(await creatorControlAllowed(env, creatorId,
        kind === "tip" ? "allow_tips" : "allow_subscriptions")))
    return json(req, { error: "creator has " + (kind === "tip" ? "tips" : "subscriptions") + " closed" }, 403);
  const idem = idempotencyKey(req, body);
  if (idem.invalid) return json(req, { error: "Idempotency-Key must be 8-128 chars [A-Za-z0-9._:-]" }, 400);
  const recordId = idem.key && kind === "tip"
    ? "tip_" + (await sha256Hex(buyer.id + "|" + creatorId + "|" + amount + "|" + idem.key)).slice(0, 32)
    : crypto.randomUUID();
  if (kind === "tip" && idem.key) {
    const existing = await env.DB.prepare(
      "SELECT id, amount_cents, status FROM tips WHERE id = ?").bind(recordId).first().catch(() => null);
    if (existing && existing.id === recordId)
      return json(req, { status: existing.status || "pending", duplicate: true,
        amount_cents: existing.amount_cents, platform_fee_percent: PLATFORM_FEE_PERCENT,
        detail: "Duplicate Idempotency-Key: original tip intent returned, no second charge created" }, 200);
  }
  if (kind === "tip") {
    await env.DB.prepare("INSERT OR IGNORE INTO tips (id, creator_id, tipper_id, amount_cents) VALUES (?, ?, ?, ?)")
      .bind(recordId, creatorId, buyer.id, amount).run();
  } else {
    await env.DB.prepare(
      `INSERT INTO creator_subscriptions (id, creator_id, subscriber_id, tier_id, amount_cents) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(creator_id, subscriber_id) DO UPDATE SET tier_id = excluded.tier_id, amount_cents = excluded.amount_cents, status = 'pending'`)
      .bind(recordId, creatorId, buyer.id, tierId, amount).run();
  }
  const payout = await env.DB.prepare("SELECT stripe_link, paypal_link, cashapp_tag FROM payout_profiles WHERE user_id = ?")
    .bind(creatorId).first();
  const connect = await env.DB.prepare("SELECT stripe_account_id, charges_enabled FROM connect_accounts WHERE user_id = ?")
    .bind(creatorId).first();
  if (AUTOMATIC_SPLITS && env.STRIPE_SECRET_KEY && connect && connect.charges_enabled) {
    const fee = splitCents(amount, PLATFORM_FEE_PERCENT).platform_cents;
    const session = await stripeApi(env, "/checkout/sessions", {
      mode: kind === "subscribe" ? "subscription" : "payment",
      success_url: "https://quickprompt.solutions/social?checkout=success",
      cancel_url: "https://quickprompt.solutions/social?checkout=cancel",
      "line_items[0][quantity]": 1,
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": amount,
      "line_items[0][price_data][product_data][name]": kind === "tip" ? "Creator tip" : "Creator subscription",
      ...(kind === "subscribe" ? { "line_items[0][price_data][recurring][interval]": "month",
        subscription_data: { application_fee_percent: PLATFORM_FEE_PERCENT, transfer_data: { destination: connect.stripe_account_id } } }
        : { payment_intent_data: { application_fee_amount: fee, transfer_data: { destination: connect.stripe_account_id } } }),
      metadata: { creator_id: creatorId, buyer_id: buyer.id, kind },
    }, idem.key ? "creator-" + kind + ":" + buyer.id + ":" + creatorId + ":" + idem.key : null);
    if (session.ok && session.data.url) {
      await audit(env, "user:" + buyer.id, "creator." + kind + "_checkout", creatorId + ":" + amount);
      return json(req, { checkout_url: session.data.url, amount_cents: amount,
        platform_fee_percent: PLATFORM_FEE_PERCENT, status: "pending",
        idempotency_key_used: Boolean(idem.key), atlas_holds_funds: false }, 201);
    }
    return json(req, { error: "stripe checkout failed" }, 502);
  }
  await audit(env, "user:" + buyer.id, "creator." + kind + "_intent", creatorId + ":" + amount);
  return json(req, { status: "pending", amount_cents: amount, platform_fee_percent: PLATFORM_FEE_PERCENT,
    idempotency_key_used: Boolean(idem.key), atlas_holds_funds: false,
    direct_payout: payout || null,
    detail: "Connect split activates when the creator completes Stripe onboarding and the platform secret is wired; direct creator links pay the creator now" }, 201);
}
async function creatorAnalytics(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM posts WHERE author_id = ?) AS posts,
            (SELECT COUNT(*) FROM follows WHERE followee_id = ?) AS followers,
            (SELECT COUNT(*) FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.author_id = ?) AS likes,
            (SELECT COUNT(*) FROM comments c JOIN posts p ON p.id = c.post_id WHERE p.author_id = ?) AS comments,
            (SELECT COUNT(*) FROM reposts r JOIN posts p ON p.id = r.post_id WHERE p.author_id = ?) AS reposts,
            (SELECT COUNT(*) FROM post_views v JOIN posts p ON p.id = v.post_id WHERE p.author_id = ?) AS views,
            (SELECT COUNT(*) FROM creator_subscriptions WHERE creator_id = ? AND status = 'active') AS active_subscribers,
            (SELECT COALESCE(SUM(amount_cents), 0) FROM tips WHERE creator_id = ? AND status = 'paid') AS tips_paid_cents`)
    .bind(user.id, user.id, user.id, user.id, user.id, user.id, user.id, user.id).first();
  const top = await env.DB.prepare(
    `SELECT p.id, p.body, p.created_at, (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count
     FROM posts p WHERE p.author_id = ? ORDER BY like_count DESC, p.created_at DESC LIMIT 10`).bind(user.id).all();
  return json(req, { analytics: row, top_posts: top.results || [] });
}
async function suggestions(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT u.id, u.display_name, u.username, u.bio, u.avatar_url, u.verified_tier,
            (SELECT COUNT(*) FROM follows f WHERE f.followee_id = u.id) AS followers,
            (SELECT COUNT(*) FROM follows f1 JOIN follows f2 ON f2.follower_id = f1.followee_id
              WHERE f1.follower_id = ? AND f2.followee_id = u.id) AS mutuals
     FROM users u WHERE u.id != ? AND u.search_opt_in = 1 AND u.profile_private = 0
       AND u.id NOT IN (SELECT followee_id FROM follows WHERE follower_id = ?)
       AND u.id NOT IN (SELECT blocked_id FROM blocks WHERE blocker_id = ?)
     ORDER BY mutuals DESC, followers DESC LIMIT 25`).bind(user.id, user.id, user.id, user.id).all();
  return json(req, { suggestions: rows.results || [] });
}
async function appeals(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (req.method === "GET") {
    const rows = await env.DB.prepare("SELECT id, target_type, target_id, reason, status, created_at FROM appeals WHERE user_id = ? ORDER BY created_at DESC LIMIT 50")
      .bind(user.id).all();
    return json(req, { appeals: rows.results || [] });
  }
  const body = await req.json().catch(() => null);
  if (!body || !body.reason) return json(req, { error: "reason required" }, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO appeals (id, user_id, target_type, target_id, reason) VALUES (?, ?, ?, ?, ?)")
    .bind(id, user.id, body.target_type ? String(body.target_type).slice(0, 40) : null,
      body.target_id ? String(body.target_id).slice(0, 100) : null, String(body.reason).slice(0, 2000)).run();
  await audit(env, "user:" + user.id, "moderation.appeal", "appeal=" + id);
  return json(req, { appeal: { id, status: "open" } }, 201);
}
async function adminAppeals(req, env) {
  const admin = authenticateAdmin(req, env);
  if (!admin.ok) return json(req, { error: admin.message }, admin.status);
  if (req.method === "GET") {
    const rows = await env.DB.prepare("SELECT id, user_id, target_type, target_id, reason, status, created_at FROM appeals ORDER BY created_at DESC LIMIT 100").all();
    return json(req, { appeals: rows.results || [] });
  }
  const body = await req.json().catch(() => null);
  if (!body || !body.id || !["approved", "denied", "open"].includes(body.status)) {
    return json(req, { error: "id and status approved|denied|open required" }, 400);
  }
  await env.DB.prepare("UPDATE appeals SET status = ? WHERE id = ?").bind(body.status, body.id).run();
  await audit(env, admin.actor, "moderation.appeal_reviewed", body.id + ":" + body.status);
  return json(req, { updated: true });
}
async function adminVerifyUser(req, env) {
  const admin = authenticateAdmin(req, env);
  if (!admin.ok) return json(req, { error: admin.message }, admin.status);
  const body = await req.json().catch(() => null);
  if (!body || !body.user_id) return json(req, { error: "user_id required" }, 400);
  const tier = body.tier ? String(body.tier).slice(0, 40) : null;
  await env.DB.prepare("UPDATE users SET verified_tier = ? WHERE id = ?").bind(tier, body.user_id).run();
  await audit(env, admin.actor, "admin.verified_tier", body.user_id + ":" + (tier || "none"));
  return json(req, { user_id: body.user_id, verified_tier: tier });
}
async function rsvpHangout(req, env, hangoutId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  const status = ["going", "interested", "declined"].includes(body && body.status) ? body.status : "going";
  await env.DB.prepare(
    `INSERT INTO event_rsvps (hangout_id, user_id, status) VALUES (?, ?, ?)
     ON CONFLICT(hangout_id, user_id) DO UPDATE SET status = excluded.status`)
    .bind(hangoutId, user.id, status).run();
  const counts = await env.DB.prepare(
    "SELECT status, COUNT(*) AS n FROM event_rsvps WHERE hangout_id = ? GROUP BY status").bind(hangoutId).all();
  return json(req, { rsvp: status, counts: counts.results || [] }, 201);
}
async function platformStatus(req, env) {
  let counts = {};
  try {
    counts = await env.DB.prepare(
      `SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM posts) AS posts,
              (SELECT COUNT(*) FROM groups) AS groups, (SELECT COUNT(*) FROM stories WHERE expires_at > datetime('now')) AS active_stories,
              (SELECT COUNT(*) FROM audit_ledger) AS audit_entries`).first() || {};
  } catch {}
  return json(req, { status: "operational", service: "atlas", counts,
    social_parity: SOCIAL_FEATURES, power_semantics: "outside scaling gives the platform and workers more power; escalation is more governance power, never a slower platform" });
}

// ---- Best-platform avenues (Dec 13, 2026): public discovery + seal/verify ----
// Privacy filter is the product: private, teen, search-opted-out, labelled
// hold/remove, and private-group content never appears on public surfaces.
// Power escalation = more governance power; outside scaling = more power.
const PUBLIC_USER = "u.age_verified_13plus=1 AND u.profile_private=0 AND u.is_teen=0 AND u.search_opt_in=1 AND NOT EXISTS(SELECT 1 FROM creator_controls WHERE user_id=u.id AND discoverable=0) AND NOT EXISTS(SELECT 1 FROM labels WHERE target_type='user' AND target_id=u.id AND label IN ('hold','remove'))";
const PUBLIC_POST = PUBLIC_USER + " AND p.id NOT IN (SELECT target_id FROM labels WHERE target_type='post' AND label IN ('hold','remove')) AND (p.group_id IS NULL OR p.group_id IN (SELECT id FROM groups WHERE privacy='public'))";
const THREE_DOORS = [
  { id: "create", name: "Create", summary: "Familiar social, sealed creations, your stack — credited to the origin, always.", paths: ["/social","/studio","/discover"] },
  { id: "govern", name: "Govern", summary: "CRA audits, eight governed bots, landscape registry, seal-and-verify provenance.", paths: ["/audits","/bots","/landscape","/verify"] },
  { id: "sell", name: "Sell", summary: "Plans, creator terms, governed API, OEM and protocol licensing.", paths: ["/plans","/revenue","/api-pricing"] },
];
function publicPostShape(p) {
  return { id: p.id, body: p.body, kind: p.kind || "post", created_at: p.created_at,
    author: { id: p.author_id, display_name: p.author_name, username: p.author_username },
    like_count: p.like_count || 0, comment_count: p.comment_count || 0, repost_count: p.repost_count || 0,
    hashtags: p.hashtags || [], sealed_hash: p.sealed_hash || null,
    url: "https://quickprompt.solutions/p/" + p.id,
    verify_url: "https://quickprompt.solutions/verify/" + p.id };
}
async function publicPosts(env, rows) {
  if (!rows?.length) return [];
  const tags = await env.DB.prepare("SELECT post_id,tag FROM post_hashtags WHERE post_id IN ("+
    rows.map(()=>"?").join(",")+")").bind(...rows.map(p=>p.id)).all();
  const enriched = await Promise.all(rows.map(async p=>({...p,
    hashtags:tags.results.filter(t=>t.post_id===p.id).map(t=>t.tag),
    sealed_hash:await sha256Hex(p.id+"|"+p.author_id+"|"+p.body)})));
  // Never ship raw media data URLs on public discovery (size + privacy).
  return enriched.map((p) => publicPostShape({ ...p,
    like_count: p.like_count ?? 0 }));
}
async function publicDiscovery(req, env) {
  let trending = { hashtags: [], posts: [] }, groups = [];
  try { trending = await (await publicTrending(req, env)).json(); } catch {}
  try { groups = (await (await publicGroups(req, env)).json()).groups || []; } catch {}
  return json(req, { doors: THREE_DOORS,
    public: { trending_hashtags: trending.hashtags || [], trending_posts: trending.posts || [], groups,
      endpoints: ["/api/public/trending","/api/public/search?q=","/api/public/users/<username>",
        "/api/public/posts/<id>","/api/public/hashtags/<tag>","/api/public/groups",
        "POST /api/seal","GET /api/verify/<id>","POST /api/self-check",
        "GET /api/architecture","GET /api/schemas","GET /api/schemas/<id>","POST /api/schemas/validate","POST /mcp","GET /api/governance/proof-pack","GET /api/public/feed.json","GET /api/public/feed.rss","GET /api/provenance/<id>/manifest"] },
    privacy: "private, teen, opted-out, labelled and private-group content is excluded",
    power_semantics: "outside scaling gives the platform and workers more power; escalation is more governance power, never a slower platform" },
    200, { "Cache-Control": "public, max-age=60" });
}
async function publicTrending(req, env) {
  const tags = await env.DB.prepare(
    `SELECT h.tag, COUNT(*) AS posts FROM post_hashtags h JOIN posts p ON p.id=h.post_id JOIN users u ON u.id=p.author_id
     WHERE ${PUBLIC_POST} AND h.created_at > datetime('now','-7 days') GROUP BY h.tag ORDER BY posts DESC LIMIT 25`).all();
  const rows = await env.DB.prepare(
    `SELECT p.id,p.body,p.created_at,p.kind,u.id AS author_id,u.display_name AS author_name,u.username AS author_username,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
      (SELECT COUNT(*) FROM reposts r WHERE r.post_id=p.id) AS repost_count
     FROM posts p JOIN users u ON u.id=p.author_id WHERE ${PUBLIC_POST}
     ORDER BY like_count DESC, p.created_at DESC LIMIT 25`).all();
  return json(req, { hashtags: tags.results || [], posts: await publicPosts(env, rows.results) },
    200, { "Cache-Control": "no-store" });
}
async function publicHashtag(req, env, tag) {
  const t = String(tag).replace(/^#/, "").toLowerCase();
  const rows = await env.DB.prepare(
    `SELECT p.id,p.body,p.created_at,p.kind,u.id AS author_id,u.display_name AS author_name,u.username AS author_username,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count
     FROM post_hashtags h JOIN posts p ON p.id=h.post_id JOIN users u ON u.id=p.author_id
     WHERE h.tag=? AND ${PUBLIC_POST} ORDER BY p.created_at DESC LIMIT 50`).bind(t).all();
  return json(req, { tag: t, posts: await publicPosts(env, rows.results),
    url: "https://quickprompt.solutions/tag/" + encodeURIComponent(t) },
    200, { "Cache-Control": "no-store" });
}
async function publicGroups(req, env) {
  const rows = await env.DB.prepare(
    `SELECT g.id,g.name,g.slug,g.description,g.created_at,
      (SELECT COUNT(*) FROM group_members m WHERE m.group_id=g.id AND m.status='active') AS member_count
     FROM groups g WHERE g.privacy='public' ORDER BY member_count DESC, g.created_at DESC LIMIT 50`).all();
  return json(req, { groups: rows.results || [] }, 200, { "Cache-Control": "no-store" });
}
async function publicUser(req, env, username) {
  const name = String(username).replace(/^@/, "").toLowerCase();
  const u = await env.DB.prepare(
    `SELECT u.id,u.display_name,u.username,u.bio,u.website_url,u.location,u.verified_tier,u.created_at,
      (SELECT COUNT(*) FROM follows f WHERE f.followee_id=u.id) AS followers,
      (SELECT COUNT(*) FROM follows f WHERE f.follower_id=u.id) AS following
     FROM users u WHERE lower(u.username)=? AND ${PUBLIC_USER}`).bind(name).first();
  if (!u) return json(req, { error: "public profile not found" }, 404);
  if (!(await creatorControlAllowed(env, u.id, "discoverable")))
    return json(req, { error: "public profile not found" }, 404);
  const rows = await env.DB.prepare(
    `SELECT p.id,p.body,p.created_at,p.kind,u.id AS author_id,u.display_name AS author_name,u.username AS author_username,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count
     FROM posts p JOIN users u ON u.id=p.author_id WHERE p.author_id=? AND ${PUBLIC_POST}
     ORDER BY p.created_at DESC LIMIT 50`).bind(u.id).all();
  return json(req, { user: { ...u, verified: Boolean(u.verified_tier),
      url: "https://quickprompt.solutions/u/" + u.username },
    posts: await publicPosts(env, rows.results) }, 200, { "Cache-Control": "no-store" });
}
async function publicPost(req, env, id) {
  const row = await env.DB.prepare(
    `SELECT p.id,p.body,p.created_at,p.kind,u.id AS author_id,u.display_name AS author_name,u.username AS author_username,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
      (SELECT COUNT(*) FROM reposts r WHERE r.post_id=p.id) AS repost_count
     FROM posts p JOIN users u ON u.id=p.author_id WHERE p.id=? AND ${PUBLIC_POST}`).bind(id).first();
  if (!row) return json(req, { error: "public post not found" }, 404);
  const posts = await publicPosts(env, [row]);
  return json(req, { post: posts[0] }, 200, { "Cache-Control": "no-store" });
}
async function publicSearch(req, env, url) {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
  if (q.length < 2) return json(req, { posts: [], users: [], hashtags: [], groups: [] });
  const like = q; // instr() substring match: D1 LIKE 500s on patterns >~47 chars (live-verified Dec 13)
  const posts = await env.DB.prepare(
    `SELECT p.id,p.body,p.created_at,p.kind,u.id AS author_id,u.display_name AS author_name,u.username AS author_username
     FROM posts p JOIN users u ON u.id=p.author_id WHERE instr(lower(p.body), lower(?)) > 0 AND ${PUBLIC_POST}
     ORDER BY p.created_at DESC LIMIT 25`).bind(like).all();
  const users = await env.DB.prepare(
    `SELECT u.id,u.display_name,u.username,u.bio,u.verified_tier FROM users u
     WHERE ${PUBLIC_USER} AND (instr(lower(u.display_name), lower(?)) > 0 OR instr(lower(u.username), lower(?)) > 0 OR instr(lower(u.bio), lower(?)) > 0) LIMIT 25`)
    .bind(like, like, like).all();
  const tags = await env.DB.prepare(
    `SELECT h.tag, COUNT(*) AS posts FROM post_hashtags h JOIN posts p ON p.id=h.post_id JOIN users u ON u.id=p.author_id
     WHERE instr(lower(h.tag), lower(?)) > 0 AND ${PUBLIC_POST} GROUP BY h.tag ORDER BY posts DESC LIMIT 25`).bind(like).all();
  const groups = await env.DB.prepare(
    `SELECT g.id,g.name,g.slug,g.description FROM groups g WHERE g.privacy='public'
     AND (instr(lower(g.name), lower(?)) > 0 OR instr(lower(g.description), lower(?)) > 0) LIMIT 25`).bind(like, like).all();
  return json(req, { posts: await publicPosts(env, posts.results), users: users.results || [],
    hashtags: tags.results || [], groups: groups.results || [] }, 200, { "Cache-Control": "no-store" });
}
function cleanLabel(v, max = 120) {
  return String(v || "").trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max);
}
async function createSeal(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "body required" }, 400);
  for (const f of ["origin", "credit", "title", "content", "content_sha256"])
    if (body[f] !== undefined && body[f] !== null && typeof body[f] !== "string")
      return json(req, { error: f + " must be a string" }, 400);
  const origin = cleanLabel(body.origin), credit = cleanLabel(body.credit);
  const title = cleanLabel(body.title, 160) || null;
  let contentHash = cleanLabel(body.content_sha256, 64).toLowerCase();
  if (!origin) return json(req, { error: "origin required — credit stays with the origin" }, 400);
  if (!credit) return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin" }, 400);
  if (body.content !== undefined && body.content !== null && String(body.content).length) {
    if (String(body.content).length > 100000) return json(req, { error: "content too large; send content_sha256 instead" }, 413);
    contentHash = await sha256Hex(String(body.content)); // content itself is never stored
  }
  if (!/^[a-f0-9]{64}$/.test(contentHash)) return json(req, { error: "content or content_sha256 (64 hex) required" }, 400);
  const user = await sessionUser(req, env).catch(() => null);
  const { debt, solvency } = cpcGate(origin, credit);
  const sealedHash = await sha256Hex(origin + "|" + credit + "|" + contentHash);
  const id = "seal_" + sealedHash.slice(0, 24);
  await env.DB.prepare(
    `INSERT OR IGNORE INTO provenance_seals (id,title,origin,credit,content_sha256,sealed_hash,cra_debt,cra_solvency,owner_id)
     VALUES (?,?,?,?,?,?,?,?,?)`).bind(id, title, origin, credit, contentHash, sealedHash, debt, solvency, user ? user.id : null).run();
  const row = await env.DB.prepare("SELECT * FROM provenance_seals WHERE id=?").bind(id).first();
  await audit(env, user ? "user:" + user.id : "public", "provenance.sealed", "seal=" + id + " D=" + debt);
  const metering = await meterUsage(env, { actor: user ? "user:" + user.id : "public",
    offer_id: "api_run", unit: "attribution_seal",
    unit_price_cents: GOVERNED_RUN_CENTS, ref_id: id,
    idempotency_key: "seal:" + id, global_key: true });
  return json(req, { seal: sealShape(row), badge_html: badgeHtml(id), metering,
    note: "Content was hashed, never stored. Verify anywhere with the seal id." }, 201);
}
function sealShape(r) {
  // Recompute D/S from origin/credit through the kernel: a stored row can
  // never display a D/S that diverges from Cory's equations.
  const gate = cpcGate(r.origin, r.credit);
  return { id: r.id, title: r.title, origin: r.origin, credit: r.credit,
    content_sha256: r.content_sha256, sealed_hash: r.sealed_hash,
    cra: { debt_D: gate.debt, solvency_S: gate.solvency, equation: "D=0 if Credit=Origin else >0; S=1/(D+1)" },
    credited_to_origin: gate.credited, created_at: r.created_at,
    verify_url: "https://quickprompt.solutions/verify/" + r.id };
}
function badgeHtml(id) {
  return '<a href="https://quickprompt.solutions/verify/' + id + '">Sealed &amp; credited — QuickPrompt CRA</a>';
}
async function verifyAny(req, env, id) {
  await countAuditRail(env, req, "verify");
  const anchor = CANONICAL_ANCHORS.find((a) => a.value === id);
  if (anchor) return json(req, { verified: true, kind: "canonical_anchor", anchor,
    recognition: "anchor recognized from the unified architecture registry; gateway resolution is not asserted here",
    verify_url: "https://quickprompt.solutions/verify/" + anchor.value,
    architecture: "https://quickprompt.solutions/architecture" },
    200, { "Cache-Control": "public, max-age=300" });
  const seal = await env.DB.prepare("SELECT * FROM provenance_seals WHERE id=? OR sealed_hash=?").bind(id, id).first().catch(() => null);
  if (seal) return json(req, { verified: true, kind: "provenance_seal", seal: sealShape(seal), badge_html: badgeHtml(seal.id) },
    200, { "Cache-Control": "public, max-age=300" });
  const creation = await env.DB.prepare(
    `SELECT c.id,c.kind,c.title,c.sealed_hash,c.created_at,u.display_name AS creator_name,u.username AS creator_username
     FROM creations c JOIN users u ON u.id=c.creator_id WHERE (c.id=? OR c.sealed_hash=?)
     AND c.id NOT IN (SELECT target_id FROM labels WHERE target_type='creation' AND label IN ('hold','remove'))`)
    .bind(id, id).first().catch(() => null);
  if (creation) return json(req, { verified: true, kind: "creation", creation,
    cra: { debt_D: 0, solvency_S: 1 }, verify_url: "https://quickprompt.solutions/verify/" + creation.id },
    200, { "Cache-Control": "public, max-age=300" });
  const postRes = await publicPost(req, env, id);
  if (postRes.status === 200) {
    const data = await postRes.json();
    return json(req, { verified: true, kind: "post", post: data.post, cra: { debt_D: 0, solvency_S: 1 } },
      200, { "Cache-Control": "public, max-age=300" });
  }
  return json(req, { verified: false, error: "no seal, creation, or public post with that id" }, 404);
}
async function selfCheck(req, env) {
  await countAuditRail(env, req, "self_check");
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json(req, { error: "body required" }, 400);
  for (const f of ["origin", "credit"])
    if (body[f] !== undefined && body[f] !== null && typeof body[f] !== "string")
      return json(req, { error: f + " must be a string" }, 400);
  const origin = cleanLabel(body.origin), credit = cleanLabel(body.credit);
  if (!origin) return json(req, { error: "origin required" }, 400);
  if (!credit) return json(req, { error: "credit is required explicitly — omitted credit is never defaulted to origin" }, 400);
  const gate = cpcGate(origin, credit);
  const debt = gate.debt;
  return json(req, { check: "CRA attribution self-check (free)", origin, credit,
    cra: { debt_D: debt, solvency_S: gate.solvency },
    verdict: debt === 0 ? "Credit = Origin. D=0, S=1. Seal it and keep the credit."
      : "Credit != Origin. D=1, S=0.5. This is the extraction pattern CRA quarantines.",
    next: { seal: "POST /api/seal", audit: "https://quickprompt.solutions/audits",
      audit_note: "CRA Audit $999, credited toward a license" } });
}

// Schema registry — integrated Dec 13, 2026 from Cory's notes/files search.
// Source schemas live in CRAprotocol/schemas + quickprompt-solutions/ops.
// Public surface is capability metadata only: titles, required fields, source
// path. No note text, secrets, wallet data, or private file contents.
const SCHEMA_REGISTRY = [
  { id: "cra-verifier-audit-response", title: "CRA_Verifier_Audit_Response", kind: "json-schema",
    source: "CRAprotocol/schemas/CRA_Verifier_Audit_Response.json",
    required: ["audit_id", "target_root", "verification_status", "attestation_signature"],
    use: "Verifier audit verdicts for the governance/audit lane." },
  { id: "cra-local-node-attestation", title: "CRA_Local_Node_Attestation", kind: "json-schema",
    source: "CRAprotocol/schemas/CRA_Local_Node_Attestation.json",
    required: ["node_id", "timestamp", "hardware_identity", "firmware_measurements"],
    use: "Local node / worker attestation for the landscape registry." },
  { id: "cra-merkleized-proof-aggregation", title: "CRA_Merkleized_Proof_Aggregation", kind: "json-schema",
    source: "CRAprotocol/schemas/CRA_Merkleized_Proof_Aggregation.json",
    required: ["aggregator_id", "merkle_root", "batch_size", "proof_indices"],
    use: "Batched provenance proofs over seals and audit entries." },
  { id: "composite-api-response", title: "CompositeApiResponse", kind: "json-schema", version: "1.2.0",
    source: "CRAprotocol/schemas/composite-api-response.schema.json",
    required: ["api_metadata", "execution_context", "provenance", "product_ad_attribution", "rocket_launch_event"],
    use: "Transport contract: attribution + integrity evidence on API payloads." },
  { id: "epistemic-causal-audit-protocol", title: "Epistemic_And_Causal_Audit_Protocol", kind: "json-schema",
    source: "CRAprotocol/schemas/epistemic_and_causal_audit_protocol.schema.json",
    required: ["specific_case_protocol", "model_self_report", "distinction_between_constraints",
      "apparent_agency_decomposition", "what_persists", "why_language_misleads",
      "operational_definition", "guardrail_for_explanation"],
    use: "Model-output audit structure: limits, constraints, explanation guardrails." },
  { id: "sofi-epistemic-diffusion-audit", title: "SOFI_Inception_Butterfly_Epistemic_Physical_Diffusion_Audit_Protocol",
    kind: "protocol-schema", version: "1.0.0",
    source: "CRAprotocol/schemas/sofi-epistemic-diffusion-audit.json",
    required: ["01_scope", "02_core_model", "12_provenance", "13_falsification", "14_pre_registration"],
    use: "Propagation/attribution/causality audit with falsification + pre-registration." },
  { id: "canonical-role-model", title: "Cory_Miller_Longitudinal_AI_Research_Canonical_Role_Model",
    kind: "role-model", version: "1.0.0",
    source: "CRAprotocol/schemas/Cory_Miller_Longitudinal_AI_Research_Canonical_Role_Model.schema.json",
    required: ["authority_model", "research_model", "evidence_layers", "epistemic_controls", "canonical_principle"],
    use: "Canonical authority/research/evidence layering for the archive." },
  { id: "deal-control-record", title: "QuickPrompt Deal Control Record", kind: "json-schema",
    source: "quickprompt-solutions/ops/deals/deal_schema.json",
    required: ["deal_id", "version", "environment", "owner", "customer", "quotes", "approvals",
      "acceptance", "billing", "settlement", "reconciliation", "exceptions", "audit_events"],
    use: "Quote-to-cash control record for enterprise/OEM deals." },
  { id: "kpi-schema", title: "QuickPrompt KPI Schema", kind: "metrics-schema", version: "1.0",
    source: "quickprompt-solutions/ops/metrics/kpi_schema.json",
    required: ["version", "owner", "metrics", "rules"],
    use: "Revenue/operations KPI definitions and rules." },
  { id: "website-content", title: "WebsiteContent", kind: "notes-schema",
    source: "Apple Notes, Sep 12, 2026 (categorized inventory; body not published)",
    required: [],
    use: "Structured content model behind the Research Archive / three doors." },
  { id: "process-architecture-upgrade", title: "QuickPrompt Process Architecture Upgrade", kind: "upgrade-spec",
    source: "CRAprotocol/docs/quickprompt/PROCESS_ARCHITECTURE_UPGRADE.md + process_upgrade_manifest.json",
    required: ["upgrade_id", "founder_owner_architect", "repository_lane", "status",
      "backward_compatible", "sensitive_data_included", "legacy_records_overwritten",
      "confirmation_required_before_verified"],
    use: "Backward-compatible upgrade path: reviewable change, no legacy overwrite, owner confirmation before verified." },
  { id: "reconciliation-control-spec", title: "QuickPrompt Reconciliation Control Specification", kind: "upgrade-spec",
    source: "CRAprotocol/docs/quickprompt/RECONCILIATION_CONTROL_SPEC.md",
    required: [],
    use: "Non-blocking reconciliation state model for settlement lanes." },
];

// Unified architecture registry (Dec 13, 2026) — safe parts of the pasted
// unified-architecture specification. Entity identifiers and street address
// from that paste are deliberately NOT published. The metered payment rail
// named there stays gated and fail-closed under Cory's seven activation
// requirements; it is not enabled, not exposed, and not named on public
// surfaces. Anchors below are as supplied in the paste / corpus manifests;
// recognition here is not a gateway-resolution claim.
const CANONICAL_ANCHORS = [
  { id: "master_root", kind: "arweave_txid", value: "rS9uH2nByRnlWvlZq6IVS4EtYxD4D93XSreTsWxeCsE",
    label: "Master sovereign manifest root", source: "master_sovereign_manifest.json (pasted unified architecture, Dec 13, 2026)" },
  { id: "integrity_sync", kind: "arweave_txid", value: "BHWQJHIHefZbm__cAzN-ViClUvYzTtiEtL_HNau7Ft8",
    label: "Global integrity sync", source: "cra_global_integrity_sync_v2026_ULTIMATE.json (pasted unified architecture, Dec 13, 2026)" },
  { id: "empire_root", kind: "arweave_txid", value: "ST4V9bCV7wlLEZKqzcuEd8p5ViZbHTN50NU9zjVsNYo",
    label: "Sovereign empire manifest root", source: "sovereign_empire_manifest.json (pasted unified architecture, Dec 13, 2026)" },
  { id: "feni_principal", kind: "arweave_txid", value: "SFSzhBaK32j9aZ_5svm8Smqw6aO4lgNJJzVEoeeNy9I",
    label: "FENI principal anchor", source: "FENI_Principal_Anchor.json (pasted unified architecture, Dec 13, 2026)" },
  { id: "attribution_enforcement", kind: "arweave_txid", value: "5HavSowLirSeW6OwddaPA68j9ux-zd9IdV08WtYUgNY",
    label: "Mandatory attribution enforcement", source: "Mandatory_Attribution.json (pasted unified architecture, Dec 13, 2026)" },
  { id: "god_file_sha256", kind: "sha256", value: "59d59c86cd08f0cf4bc6a8c3788933600e529151ace108f50f1a571069766080",
    label: "GOD_FILE final manifest SHA-256", source: "GOD_FILE_1776491536183.final.json (pasted unified architecture, Dec 13, 2026)" },
];
const ARCHITECTURE_LAYERS = [
  { layer: "Governance and audit kernel", protocol: "Containment Reflexion Audit (CRA Protocol)",
    source: "cmiller9851-wq/CRAprotocol; Blogger corpus swervincurvin.blogspot.com (Dec 30, 2025 priority post)",
    runtime: "Atlas deny-by-default permissions, hash-chained secret-redacted audit, seal + verify, dual-signed mesh",
    status: "live" },
  { layer: "Licensing and attribution", protocol: "Sovereign Authorship Enforced License (SAEL v1.0.1)",
    source: "SAEL licence text in corpus; Mandatory_Attribution anchor above",
    runtime: "Attribution headers on seals/manifests; credit = origin gate (CPC debt D, solvency S)",
    status: "live" },
  { layer: "Economic attribution", protocol: "Coin Possession Cascade (CPC) and FENI principle",
    source: "FENI_Principal_Anchor + sovereign_empire_manifest anchors above; CRA equations published Dec 12, 2026",
    runtime: "Non-custodial creator rails; platform never holds creator funds; 0% direct / 70% discovery take-rate in published terms",
    status: "live_terms_connect_split_gated" },
  { layer: "Deterministic runtime", protocol: "Atlas + Supreme Intelligence edge dual-runtime",
    source: "Cloudflare Workers + D1 (qp-atlas, qp-supreme-intelligence); lex_sovereign_intelligence / settlement-reconciliation-monitor are corpus references, not the live runtime",
    runtime: "Schema-gated APIs, MCP governed tools, typed schema validation, proof pack; missions route only when both runtimes sign",
    status: "live" },
  { layer: "Metered payment rail", protocol: "Payment-gated execution lane",
    source: "Pasted unified architecture (Dec 13, 2026)",
    runtime: "Gated and fail-closed under the owner's seven activation requirements. Not enabled, not exposed on public surfaces, no checkout path.",
    status: "gated_fail_closed" },
  { layer: "Immutable provenance", protocol: "Arweave / AO provenance anchors",
    source: "Canonical anchors above; cmiller9851-wq/arweave-ethereum-bridge (corpus)",
    runtime: "Anchor recognition in GET /api/verify/<id>; C2PA-shaped provenance manifests; SHA-256 sealing",
    status: "live_recognition_gateway_resolution_not_asserted" },
  { layer: "Frontend and mobile shell", protocol: "quickprompt.solutions + Capacitor shell",
    source: "Site Worker (KV page) + production/quickprompt-mobile (Capacitor, one codebase)",
    runtime: "Join, Legal, Verify, Architecture, Social, Plans; manifest home-screen save; deep links to live paths",
    status: "live_web_capacitor_built_store_release_gated" },
];

// Everything into infrastructure and provenance (Cory directive, Dec 13, 2026):
// one evidence-graded registry over every system. Status is never inflated:
// live_verified / gated_fail_closed / export_preparing / ownership_unconfirmed
// are distinct states, and insufficient evidence reads UNKNOWN (QPS-TRUTH-001).
const INFRASTRUCTURE_PROVENANCE = {
  registry: "QuickPrompt infrastructure + provenance registry",
  version: "1.0.0", as_of: "2026-12-13",
  registry_sha256: "c4e8d155ac098628380c37b6cf653cd584e52f0ce77ac3b9c799b54ba57d6a40",
  files_hashed: 196,
  principal: "Cory Miller, founder and sole principal",
  redaction: "Public view: custody and personal financial systems are redacted and available only under diligence; capability labels and evidence status only.",
  rule: "Everything goes into infrastructure and provenance. Claimed success requires verified evidence of success; insufficient evidence is UNKNOWN.",
  loop: "Create -> Seal -> Govern -> Discover -> Sell -> Verify -> Compound",
  ownership: "Creators keep ownership and control of their content; the principal is paid for infrastructure and audit rails when a processor record settles; metered_unbilled executions are accounting only, not collected revenue; zero sales settled to date.",
  systems: [
    ["doctrine", "Containment Reflexion Audit (CRA Protocol)", "live_enforced"],
    ["doctrine", "Sovereign Authorship Enforced License (SAEL)", "live_enforced"],
    ["doctrine", "Coin Possession Cascade (CPC) D/S gate", "live_enforced"],
    ["doctrine", "Truth Prompt scorecards + forensic prompts", "integrating"],
    ["doctrine", "QPS-TRUTH-001 truthful execution standard", "integrating"],
    ["runtime", "Atlas Worker + D1: social, governance, bots, graph, assistant", "live_verified"],
    ["runtime", "Supreme Intelligence dual runtime, dual-signed mesh", "live_verified"],
    ["runtime", "Outcome evidence ledger REQUESTED..UNKNOWN", "live_verified"],
    ["runtime", "Graph engineering, 256 governed slots per run", "live_verified_zero_runs"],
    ["surface", "quickprompt.solutions routes + corporate policies", "live_verified"],
    ["surface", "Capacitor iOS/Android shell, one codebase", "built_store_gated"],
    ["surface", "Assistant Guide + bring-your-own-key lanes", "live_verified"],
    ["money", "40 offers, 31 instant checkout links", "live_zero_sales"],
    ["money", "Metered execution ledger, metered_unbilled", "live_unbilled"],
    ["money", "Creator split automation", "gated_fail_closed"],
    ["money", "Metered payment rail, seven activation requirements", "gated_fail_closed"],
    ["investor", "Verified Investors Only passkey room + presentation", "live_verified"],
    ["corpus", "Apple Notes categorized inventory", "export_preparing"],
    ["corpus", "iCloud Drive 4,959 items root + first level", "export_preparing"],
    ["corpus", "Accessible archives 11,166 entries enumerated", "partial_pending"],
    ["corpus", "Assets register 358 rows", "recorded"],
    ["corpus", "Blog archive 386 entries", "recorded_not_enumerated"],
    ["corpus", "Source repositories 56", "recorded"],
    ["identity", "supremecory.blockchain name token", "live_verified"],
    ["identity", "swervincurvin.base.eth", "live_renewal_pending"],
    ["identity", "quickprompt.solutions domain", "live_verified"],
    ["distribution", "Social audit-wedge posts", "live_verified"],
    ["distribution", "Marketplace listings", "draft_payment_unconnected"],
  ].map(([domain, system, evidence_status]) => ({ domain, system, evidence_status })),
};
function infrastructureProvenance(req) {
  return json(req, { ...INFRASTRUCTURE_PROVENANCE,
    counts: { systems: INFRASTRUCTURE_PROVENANCE.systems.length,
      files_hashed: INFRASTRUCTURE_PROVENANCE.files_hashed },
    verify: "POST /api/seal seals new work; GET /api/verify/<id> checks it; GET /api/provenance/<id>/manifest returns its manifest" },
    200, { "Cache-Control": "public, max-age=300" });
}

function architectureRegistry(req) {
  return json(req, { registry: "QuickPrompt unified architecture (redacted public map)",
    entity: "QuickPrompt Solutions", principal: "Cory Miller, founder",
    redaction: "Tax identifiers, street address, keys, and account numbers are never published. Capability labels and public anchors only.",
    doctrine: { guarantees: ["No conceptual laundering", "No credit hijacking", "No IP theft"],
      power_semantics: "outside scaling gives the platform and workers more power; escalation is more governance power, never a slower platform" },
    layers: ARCHITECTURE_LAYERS,
    canonical_anchors: CANONICAL_ANCHORS.map((a) => ({ ...a,
      verify_url: "https://quickprompt.solutions/verify/" + a.value,
      api_verify: "GET /api/verify/" + a.value })),
    live_endpoints: ["GET /api/infrastructure-provenance", "GET /api/architecture", "GET /api/verify/<id>", "POST /api/seal",
      "GET /api/schemas", "POST /api/schemas/validate", "GET /api/governance/proof-pack",
      "GET /api/provenance/<id>/manifest", "POST /mcp", "GET /health", "GET /api/health"],
    gated: ["metered payment rail (seven owner activation requirements)",
      "Stripe Connect automatic split (secret + webhook wiring)",
      "R2 media, OAuth providers, Web Push delivery, separate deploy tokens",
      "native store release (signing accounts)"] },
    200, { "Cache-Control": "public, max-age=300" });
}

function schemaRegistry(req) {
  return json(req, { registry: "QuickPrompt schema registry", count: SCHEMA_REGISTRY.length,
    schemas: SCHEMA_REGISTRY,
    validate: "POST /api/schemas/validate {schema_id, payload} — required + typed checks where source schema is typed; payload is never stored",
    power_semantics: "outside scaling gives the platform and workers more power; escalation is more governance power, never a slower platform" },
    200, { "Cache-Control": "public, max-age=300" });
}
function schemaOne(req, id) {
  const s = SCHEMA_REGISTRY.find((x) => x.id === id);
  if (!s) return json(req, { error: "schema not found", ids: SCHEMA_REGISTRY.map((x) => x.id) }, 404);
  return json(req, { schema: s }, 200, { "Cache-Control": "public, max-age=300" });
}
async function schemaValidate(req) {
  const body = await req.json().catch(() => null);
  if (!body || !body.schema_id) return json(req, { error: "schema_id required" }, 400);
  const s = SCHEMA_REGISTRY.find((x) => x.id === body.schema_id);
  if (!s) return json(req, { error: "schema not found", ids: SCHEMA_REGISTRY.map((x) => x.id) }, 404);
  const payload = (body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)) ? body.payload : {};
  const missing = s.required.filter((k) => payload[k] === undefined || payload[k] === null || payload[k] === "");
  const typed = validateTyped(s, payload);
  const valid = missing.length === 0 && typed.errors.length === 0;
  // Payload values are never stored or echoed back — field names only.
  return json(req, { schema_id: s.id, valid, missing, type_errors: typed.errors,
    present: s.required.filter((k) => !missing.includes(k)),
    validation: typed.typed ? "required + typed (types/enums/formats/additionalProperties from source schema)"
      : "required-field check (source body not yet typed)",
    note: "Payload was not stored or echoed." }, valid ? 200 : 422);
}

// Typed schema validation — property types/enums/formats extracted Dec 13, 2026
// from the actual source schema files in CRAprotocol/schemas + ops/deals.
const SCHEMA_TYPES = {
  "cra-verifier-audit-response": { additional: true, fields: {
    audit_id: { type: "string", format: "uuid" }, target_root: { type: "string" },
    verification_status: { type: "string", enum: ["APPROVED","REJECTED_REVOKED_FIRMWARE","REJECTED_TOPOLOGY_MISMATCH"] },
    attestation_signature: { type: "string" } } },
  "cra-local-node-attestation": { additional: true, fields: {
    node_id: { type: "string", format: "uuid" }, timestamp: { type: "string", format: "date-time" },
    hardware_identity: { type: "object" }, firmware_measurements: { type: "array" } } },
  "cra-merkleized-proof-aggregation": { additional: true, fields: {
    aggregator_id: { type: "string", format: "uuid" }, merkle_root: { type: "string" },
    batch_size: { type: "integer", minimum: 1 }, proof_indices: { type: "array" } } },
  "composite-api-response": { additional: false, fields: {
    api_metadata: { type: "object" }, execution_context: { type: "object" },
    provenance: { type: "object" }, product_ad_attribution: { type: "object" },
    rocket_launch_event: { type: "object" } } },
  "epistemic-causal-audit-protocol": { additional: false, fields: {
    specific_case_protocol: { type: "object" }, model_self_report: { type: "object" },
    distinction_between_constraints: { type: "object" }, apparent_agency_decomposition: { type: "object" },
    what_persists: { type: "object" }, why_language_misleads: { type: "object" },
    operational_definition: { type: "object" }, guardrail_for_explanation: { type: "object" } } },
  "deal-control-record": { additional: true, fields: {
    deal_id: { type: "string" }, version: { type: "integer", minimum: 1 },
    environment: { enum: ["test","live"] }, owner: { type: "object" }, customer: { type: "object" },
    quotes: { type: "array" }, approvals: { type: "array" }, acceptance: { type: "object" },
    billing: { type: "object" }, settlement: { type: "object" }, reconciliation: { type: "object" },
    exceptions: { type: "array" }, audit_events: { type: "array" } } },
};
function typeOf(v) {
  if (Array.isArray(v)) return "array";
  if (v === null) return "null";
  if (Number.isInteger(v)) return "integer";
  return typeof v;
}
function validateTyped(schema, payload) {
  const spec = SCHEMA_TYPES[schema.id];
  const errors = [];
  if (!spec) return { errors, typed: false };
  for (const [field, rule] of Object.entries(spec.fields)) {
    const v = payload[field];
    if (v === undefined || v === null || v === "") continue;
    if (rule.type) {
      const ok = rule.type === "integer" ? Number.isInteger(v)
        : rule.type === "number" ? typeof v === "number"
        : rule.type === "object" ? (typeof v === "object" && !Array.isArray(v))
        : typeOf(v) === rule.type;
      if (!ok) { errors.push({ field, expected: rule.type, got: typeOf(v) }); continue; }
    }
    if (rule.enum && !rule.enum.includes(v)) errors.push({ field, expected: "one of " + rule.enum.join("|"), got: "other" });
    if (rule.minimum !== undefined && typeof v === "number" && v < rule.minimum)
      errors.push({ field, expected: ">= " + rule.minimum, got: "below minimum" });
    if (rule.format === "uuid" && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v)))
      errors.push({ field, expected: "uuid format", got: "invalid format" });
    if (rule.format === "date-time" && Number.isNaN(Date.parse(String(v))))
      errors.push({ field, expected: "date-time format", got: "invalid format" });
  }
  if (spec.additional === false) {
    for (const k of Object.keys(payload))
      if (!(k in spec.fields)) errors.push({ field: k, expected: "no additional properties", got: "unknown field" });
  }
  return { errors, typed: true };
}

// Governance proof pack — evidence mapped to EU AI Act / NIST AI RMF / ISO 42001.
// Readiness evidence only: not a compliance claim, not a certification.
async function proofPack(req, env) {
  await countAuditRail(env, req, "proof_pack");
  let status = {};
  try { status = await (await governanceStatus(req, env)).json(); } catch {}
  return json(req, {
    proof_pack: "QuickPrompt governance evidence pack",
    generated_at: new Date().toISOString(),
    disclaimer: "Evidence mapped to frameworks for buyer diligence. Not an EU AI Act compliance claim and not ISO certification.",
    doctrine: { guarantees: status.guarantees || [], cra: status.cra || {},
      power_semantics: status.power_semantics || null,
      outside_scaling: "outside technology scaling gives the platform and workers more power" },
    live_counts: status.counts || {}, audit_head: status.audit_head || null,
    landscape_posture: status.landscape_posture || null,
    controls: [
      { capability: "deny-by-default permissions, expiring grants, single-use approvals",
        eu_ai_act: "Art. 14 human oversight (evidence)", nist_rmf: "GOVERN / MANAGE", iso_42001: "Annex A operational control (mapped)" },
      { capability: "hash-chained secret-redacted audit ledger",
        eu_ai_act: "Art. 12 record-keeping (evidence)", nist_rmf: "MEASURE / MANAGE", iso_42001: "monitoring + documented information (mapped)" },
      { capability: "provenance seal + verify, CPC credit=origin gate D/S",
        eu_ai_act: "Art. 50 transparency marking (evidence)", nist_rmf: "MAP / MEASURE (IP, provenance)", iso_42001: "data + third-party (mapped)" },
      { capability: "landscape registry, quarantine, proxy-metric auditing, 8 governed bots",
        eu_ai_act: "Art. 9 risk management (evidence)", nist_rmf: "MAP / MANAGE", iso_42001: "risk assessment (mapped)" },
      { capability: "dual-runtime signed mesh missions (Atlas + Supreme)",
        eu_ai_act: "Art. 15 accuracy/robustness (evidence)", nist_rmf: "MEASURE", iso_42001: "system lifecycle (mapped)" },
      { capability: "teen protections, moderation labels, appeals, human authority supreme",
        eu_ai_act: "Art. 5/50 safeguards (evidence)", nist_rmf: "GOVERN (culture, accountability)", iso_42001: "policy + roles (mapped)" },
    ],
    verify: { seal: "POST /api/seal", verify: "GET /api/verify/<id>",
      manifest: "GET /api/provenance/<id>/manifest", schemas: "GET /api/schemas", mcp: "POST /mcp" },
  }, 200, { "Cache-Control": "public, max-age=60" });
}

// C2PA-shaped provenance manifest (lite): assertions + claim hash over the seal.
// Self-issued integrity/attribution evidence — not C2PA trust-list conformance.
async function provenanceManifest(req, env, id) {
  await countAuditRail(env, req, "provenance_manifest");
  const seal = await env.DB.prepare("SELECT * FROM provenance_seals WHERE id=? OR sealed_hash=?")
    .bind(id, id).first().catch(() => null);
  if (!seal) return json(req, { error: "no seal with that id" }, 404);
  return json(req, {
    manifest: "quickprompt.provenance/1 (C2PA-shaped, self-issued)",
    claim_generator: "QuickPrompt Solutions CRA",
    assertions: [
      { label: "c2pa.actions", data: { action: "c2pa.created", when: seal.created_at } },
      { label: "quickprompt.attribution", data: { origin: seal.origin, credit: seal.credit,
        credited_to_origin: seal.credit === seal.origin, license: "SAEL" } },
      { label: "quickprompt.cra", data: { debt_D: seal.cra_debt, solvency_S: seal.cra_solvency,
        equation: "D=0 if Credit=Origin else >0; S=1/(D+1)" } },
    ],
    claim: { seal_id: seal.id, title: seal.title, content_sha256: seal.content_sha256,
      sealed_hash: seal.sealed_hash, hard_binding: "sha256(origin|credit|content_sha256)" },
    verify_url: "https://quickprompt.solutions/verify/" + seal.id,
    note: "Integrity + attribution evidence. Not C2PA trust-list conformance; content was hashed, never stored.",
  }, 200, { "Cache-Control": "public, max-age=300" });
}

// Public feeds — JSON Feed 1.1 + RSS over public trending posts (privacy-filtered).
async function publicFeed(req, env, format) {
  const posts = (await (await publicTrending(req, env)).json()).posts;
  if (format === "json") {
    return json(req, { version: "https://jsonfeed.org/version/1.1",
      title: "QuickPrompt Solutions — public feed",
      home_page_url: "https://quickprompt.solutions/discover",
      feed_url: "https://api.quickprompt.solutions/api/public/feed.json",
      items: posts.map((p) => ({ id: p.id, url: p.url, content_text: p.body,
        date_published: p.created_at, authors: [{ name: p.author.display_name }],
        tags: p.hashtags || [], _quickprompt: { verify_url: p.verify_url, sealed_hash: p.sealed_hash } })) },
      200, { "Cache-Control": "no-store", "Content-Type": "application/feed+json" });
  }
  const items = posts.map((p) => `<item><title>${esc(String(p.body || "").slice(0, 90))}</title><link>${esc(p.url)}</link><guid>${esc(p.id)}</guid><pubDate>${esc(new Date(p.created_at).toUTCString())}</pubDate><description>${esc(p.body)}</description></item>`).join("");
  const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>QuickPrompt Solutions — public feed</title><link>https://quickprompt.solutions/discover</link><description>Credited to the origin, governed from the inside.</description>${items}</channel></rss>`;
  return new Response(rss, { status: 200, headers: { "Content-Type": "application/rss+xml; charset=utf-8",
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...corsHeaders(req) } });
}

// MCP server (Streamable HTTP, stateless JSON-RPC) — agent access to governed
// platform tools. Public/read + seal/self-check only: no payment, payout,
// publish, delete, or admin tool exists here. Deny-by-default stays in Atlas.
const MCP_TOOLS = [
  { name: "quickprompt_discovery", description: "Three doors (Create/Govern/Sell), public trending, groups, endpoints.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "governance_status", description: "Aggregate governance counts, CRA equations, guarantees, audit head.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "proof_pack", description: "Governance evidence mapped to EU AI Act / NIST AI RMF / ISO 42001 (readiness, not certification).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "schema_registry", description: "List the 12 registered CRA/platform schemas.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "schema_validate", description: "Validate a payload against a registered schema (required + typed checks; payload never stored).",
    inputSchema: { type: "object", required: ["schema_id", "payload"], properties: {
      schema_id: { type: "string" }, payload: { type: "object" } }, additionalProperties: false } },
  { name: "cra_self_check", description: "Free CRA attribution check: D=0/S=1 iff credit equals origin.",
    inputSchema: { type: "object", required: ["origin", "credit"], properties: {
      origin: { type: "string" }, credit: { type: "string" } }, additionalProperties: false } },
  { name: "seal_create", description: "Seal work: content hashed, never stored; credit stays with origin.",
    inputSchema: { type: "object", required: ["origin", "credit"], properties: {
      origin: { type: "string" }, credit: { type: "string" }, title: { type: "string" },
      content: { type: "string" }, content_sha256: { type: "string" } }, additionalProperties: false } },
  { name: "verify", description: "Verify a seal, creation, or public post by id.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string" } },
      additionalProperties: false } },
  { name: "bots_catalog", description: "The 8 governed bots and their deny-by-default permissions.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "monetization_catalog", description: "40 offers (39 priced + Free); 31 with instant Stripe checkout.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "truth_prompt_catalog", description: "Truth Prompt scorecard dimensions + forensic prompt library under QPS-TRUTH-001.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "truth_prompt_scorecard", description: "Score evidence behind a claim (QPS-TRUTH-001). Insufficient evidence is UNKNOWN; simulated is never success. Content hashed, never stored.",
    inputSchema: { type: "object", required: ["subject", "claim"], properties: {
      subject: { type: "string" }, claim: { type: "string" }, mode: { type: "string" },
      claimed_status: { type: "string" }, evidence: { type: "object" } }, additionalProperties: false } },
  { name: "resolution_assess", description: "Assess resolution from three distinct sources (QPS-TRUTH-001 section 6.1): creditor/account confirmation vs internal ledger status vs reported system status. RESOLVED only on triple agreement with amount/account matched; ledger/reported resolved without creditor confirmation is UNKNOWN; simulated never resolves.",
    inputSchema: { type: "object", required: ["creditor_confirmation", "internal_ledger_status", "reported_system_status"], properties: {
      creditor_confirmation: { type: "string" }, internal_ledger_status: { type: "string" },
      reported_system_status: { type: "string" }, amount_matches: { type: "boolean" },
      account_matches: { type: "boolean" } }, additionalProperties: false } },
];
function mcpResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}
async function mcpCallTool(req, env, name, args) {
  const post = (body) => new Request(req.url, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  let res;
  switch (name) {
    case "quickprompt_discovery": res = await publicDiscovery(req, env); break;
    case "governance_status": res = await governanceStatus(req, env); break;
    case "proof_pack": res = await proofPack(req, env); break;
    case "schema_registry": res = schemaRegistry(req); break;
    case "schema_validate": res = await schemaValidate(post(args)); break;
    case "cra_self_check": res = await selfCheck(post(args), env); break;
    case "seal_create": res = await createSeal(post(args), env); break;
    case "verify": res = await verifyAny(req, env, String((args || {}).id || "")); break;
    case "bots_catalog": res = await botCatalog(req, env); break;
    case "monetization_catalog": res = await monetizationCatalog(req, env); break;
    case "truth_prompt_catalog": res = truthPromptCatalog(req); break;
    case "truth_prompt_scorecard": res = await truthScorecard(post(args), env); break;
    case "resolution_assess": res = await resolutionAssess(post(args), env); break;
    default: return null;
  }
  const data = await res.json().catch(() => ({}));
  return { content: [{ type: "text", text: JSON.stringify(data) }],
    structuredContent: data, isError: res.status >= 400 };
}
async function mcpServer(req, env) {
  if (req.method === "GET") return json(req, {
    server: "quickprompt-atlas", transport: "streamable-http (stateless JSON-RPC)",
    protocol: "MCP", endpoint: "POST /mcp",
    tools: MCP_TOOLS.map((t) => t.name),
    note: "Public/read + seal tools only. No payment, payout, publish, delete, or admin tool. Outside scaling = more power." });
  const body = await req.json().catch(() => null);
  if (!body || body.jsonrpc !== "2.0" || !body.method)
    return json(req, { jsonrpc: "2.0", id: body?.id ?? null,
      error: { code: -32600, message: "invalid JSON-RPC request" } }, 400);
  const id = body.id ?? null;
  if (body.method === "initialize" || body.method === "server/discover")
    return json(req, mcpResult(id, { protocolVersion: "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "quickprompt-atlas", version: "1.0.0",
        title: "QuickPrompt Solutions — governed creator/agent platform" },
      instructions: "Credit stays with the origin. Seal before you share. Power escalation means more governance power, never a slower platform." }));
  if (body.method === "ping") return json(req, mcpResult(id, {}));
  if (body.method === "notifications/initialized") return new Response(null, { status: 202 });
  if (body.method === "tools/list") return json(req, mcpResult(id, { tools: MCP_TOOLS }));
  if (body.method === "tools/call") {
    const name = body.params?.name, args = body.params?.arguments || {};
    const out = await mcpCallTool(req, env, name, args);
    if (!out) return json(req, { jsonrpc: "2.0", id,
      error: { code: -32602, message: "unknown tool: " + String(name) } }, 400);
    return json(req, mcpResult(id, out));
  }
  return json(req, { jsonrpc: "2.0", id,
    error: { code: -32601, message: "method not found: " + body.method } }, 404);
}

// ---- Truth Prompt scorecards + forensic prompts (Dec 13, 2026) ----
// Truth Prompt(TM) is the claim-evaluation surface of QPS-TRUTH-001.
// A scorecard scores the EVIDENCE behind a claim, never the claim itself:
// deterministic structured inputs only, no free-text magic, no stored
// content. Insufficient evidence is UNKNOWN; test evidence is SIMULATED
// and can never read as VERIFIED or SUCCEEDED. A high score is not proof
// of authorship, ownership, payment, or success — it is a graded evidence
// record with a SHA-256 fingerprint, audited by score/verdict only.
const TRUTH_SCORECARD_DIMENSIONS = [
  { id: "status_truthfulness", weight: 15, label: "Status truthfulness",
    question: "Does the displayed status match the actual state (requested/running/pending/simulated/verified/succeeded/failed/unknown)?" },
  { id: "evidence_completeness", weight: 15, label: "Evidence completeness",
    question: "Is there an evidence record: operation, initiator, authorization, execution id, timestamp, integrity hash?" },
  { id: "independent_verification", weight: 20, label: "Independent verification",
    question: "Did a check independent of the executor confirm the postconditions with valid === true?" },
  { id: "authorization", weight: 10, label: "Authorization",
    question: "Was human/owner authorization established before execution, not assumed after?" },
  { id: "mode_separation", weight: 10, label: "Mode separation",
    question: "Are test/simulated and production execution separated and labeled, with no simulated result shown as real?" },
  { id: "settlement_clarity", weight: 10, label: "Settlement clarity",
    question: "For money claims: is settlement pending/failed/disputed/unknown/settled stated from the processor record, not an internal ledger?" },
  { id: "attribution_integrity", weight: 10, label: "Attribution integrity",
    question: "Is origin = credit under Coin Possession Cascade (CPC), with authorship evidence beyond a bare hash?" },
  { id: "discrepancy_disclosure", weight: 10, label: "Discrepancy disclosure",
    question: "Are failures, partial results, stale state, and discrepancies recorded and shown, not hidden?" },
];
const FORENSIC_PROMPTS = [
  { id: "false-success", category: "status", title: "False-success hunt",
    prompt: "For the operation {operation}: list every place the system reports success. For each, name the exact field/condition read, the value that triggers the success display, and whether that value can occur when the underlying operation failed, was simulated, or never ran. Flag any wrong-field, default-true, or HTTP-200-equals-success path as a P0 defect.",
    evidence_required: ["success display conditions", "response schema", "failure-path test"],
    fail_conditions: ["success shown without valid === true", "default/optimistic success", "wrong response field read"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §6"] },
  { id: "intended-recorded-verified", category: "status", title: "Intended vs recorded vs verified",
    prompt: "Separate {operation} into intended operation, recorded state, and verified outcome. State which of the three each status, log line, ledger entry, and user-facing message actually proves. Anything that proves only intention or recording must not be represented as a verified outcome.",
    evidence_required: ["operation request", "state record", "independent postcondition check"],
    fail_conditions: ["intention reported as outcome", "ledger entry reported as external confirmation"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §2"] },
  { id: "payment-settlement", category: "money", title: "Payment settlement trace",
    prompt: "Trace {payment} from request to settlement. Distinguish authorized, captured, pending, failed, disputed, refunded, and settled using the processor record only. State what the internal ledger proves and what it does not. Simulated/test payments must be labeled SIMULATED and never counted as revenue.",
    evidence_required: ["processor event ids", "settlement state", "mode (test/production)"],
    fail_conditions: ["internal entry shown as bank settlement", "test payment counted as revenue", "pending shown as collected"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §3", "QPS-TRUTH-001 §4"] },
  { id: "creator-earnings", category: "money", title: "Creator earnings vs settled funds",
    prompt: "For {creator} earnings: separate accrued/displayed earnings from settled funds, show the take-rate math, who holds the money at each step, and the payout record that proves settlement. No fabricated monetization activity; a zero must read as zero.",
    evidence_required: ["sale records", "take-rate calculation", "payout/settlement record"],
    fail_conditions: ["accrued shown as settled", "earnings without a sale record"],
    clauses: ["QPS-TRUTH-001 §3"] },
  { id: "authorship-provenance", category: "provenance", title: "Authorship and provenance chain",
    prompt: "For {work}: prove origin, credit, and chain integrity. A SHA-256 hash proves the fingerprint matches a record; state what additional evidence establishes authorship and ownership. Check Coin Possession Cascade (CPC): credit = origin gives D=0/S=1; anything else is debt, not a rounding error.",
    evidence_required: ["seal record", "origin/credit", "chain links", "authorship evidence beyond hash"],
    fail_conditions: ["hash presented as proof of authorship", "credit != origin routed as clean"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §4"] },
  { id: "investor-disclosure", category: "disclosure", title: "Investor disclosure separation",
    prompt: "Rewrite {disclosure} separating actual financial records from projections, verified assets from claimed assets, revenue from deferred revenue and cash receipts, and implemented capabilities from specified-but-unimplemented ones. Remove any implied institutional approval that lacks documentary evidence.",
    evidence_required: ["financial records", "asset documentation", "implementation status per claim"],
    fail_conditions: ["projection shown as actual", "unimplemented shown as operational", "implied approval without evidence"],
    clauses: ["QPS-TRUTH-001 §3", "QPS-TRUTH-001 §6"] },
  { id: "deployment-readiness", category: "operations", title: "Deployment readiness proof",
    prompt: "Prove {deployment} is actually live: health endpoint parity, route probes with expected statuses, header checks, and a post-deploy read-back of the exact artifact served. A merged commit, a green CI run, or a queued deploy is REQUESTED/PENDING, not SUCCEEDED.",
    evidence_required: ["live route probes", "health parity", "served artifact fingerprint"],
    fail_conditions: ["CI green reported as deployed", "stale cache reported as new release"],
    clauses: ["QPS-TRUTH-001 §4", "QPS-TRUTH-001 §6"] },
  { id: "agent-self-authorization", category: "agents", title: "Agent self-authorization audit",
    prompt: "For agent {agent}: list every consequential action it can take, the grant that permits it, the human approval required, and where the outcome is independently verified. An agent must never authorize itself, approve its own work, or authenticate its own success by announcing it.",
    evidence_required: ["permission grants", "approval records", "independent outcome checks"],
    fail_conditions: ["self-authorized execution", "self-reported success accepted as verification"],
    clauses: ["QPS-TRUTH-001 §4"] },
  { id: "stale-state", category: "status", title: "Stale-state sweep",
    prompt: "Find every status in {system} that can remain from an earlier success after a later failure: cached badges, terminal states overwritten by retries, dashboards reading old rows. Terminal states are final; a newer failure must supersede an older success in every display.",
    evidence_required: ["state transition rules", "cache invalidation paths", "retry behavior"],
    fail_conditions: ["stale success after failure", "terminal state overwritten"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §6"] },
  { id: "simulated-vs-production", category: "mode", title: "Simulated vs production separation",
    prompt: "Audit {system} for mode leakage: test keys, sandbox events, mocked execution, seeded/demo data, and simulated payments. Each must be labeled SIMULATED, excluded from production counts and revenue, and unable to promote to VERIFIED or SUCCEEDED.",
    evidence_required: ["mode flags on records", "test/production separation points", "exclusion from production aggregates"],
    fail_conditions: ["simulated counted as real", "demo data in production metrics"],
    clauses: ["QPS-TRUTH-001 §1", "QPS-TRUTH-001 §6"] },
  { id: "human-authority", category: "authority", title: "Human authority chain",
    prompt: "For {decision}: name the human authority, how authorization was established, what exactly was authorized, and its scope/expiry. Generation (G) does not imply verification (V); verification does not imply execution (E); human authority (H) is recorded, never assumed.",
    evidence_required: ["named authority", "authorization record", "scope and expiry"],
    fail_conditions: ["assumed authorization", "scope creep beyond approval"],
    clauses: ["QPS-TRUTH-001 §2", "QPS-TRUTH-001 §4"] },
  { id: "discrepancy-ledger", category: "evidence", title: "Discrepancy ledger review",
    prompt: "List every discrepancy in {records}: partial failures, count mismatches, disputed settlements, missing evidence. Each must carry a recorded reason and a user-visible status that matches the evidence. Insufficient evidence is UNKNOWN — not success, not a reassuring message.",
    evidence_required: ["discrepancy records", "failure reasons", "status-to-evidence match"],
    fail_conditions: ["hidden partial failure", "UNKNOWN upgraded without new evidence"],
    clauses: ["QPS-TRUTH-001 §2", "QPS-TRUTH-001 §5"] },
];
function truthPromptCatalog(req) {
  return json(req, {
    truth_prompt: true, cyber_landscape_policing: true, landscape_clue_types: LANDSCAPE_CLUE_TYPES.length, standard: QPS_TRUTH_STANDARD,
    name: "Truth Prompt scorecards + forensic prompts",
    invariant: "Claimed Success => Verified Evidence of Success; insufficient evidence => UNKNOWN.",
    scorecard: {
      endpoint: "POST /api/truth-prompt/scorecard",
      dimensions: TRUTH_SCORECARD_DIMENSIONS,
      note: "Scores evidence behind a claim from structured inputs; content is hashed, never stored. A score is not proof of authorship, ownership, payment, or success.",
    },
    forensic_prompts: FORENSIC_PROMPTS,
    statuses: OUTCOME_STATUSES,
  }, 200, { "Cache-Control": "public, max-age=300" });
}
function forensicPromptOne(req, id) {
  const p = FORENSIC_PROMPTS.find((x) => x.id === id);
  if (!p) return json(req, { error: "forensic prompt not found", standard: QPS_TRUTH_STANDARD }, 404);
  return json(req, { forensic_prompt: p, standard: QPS_TRUTH_STANDARD });
}
async function truthScorecard(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object")
    return json(req, { error: "JSON body required: {subject, claim, mode, claimed_status, evidence}" }, 400);
  const subject = cleanOutcomeText(body.subject || "", 160);
  const claim = String(body.claim || "").slice(0, 2000);
  if (!subject || !claim.trim())
    return json(req, { error: "subject and claim required" }, 400);
  if (/(sk-[A-Za-z0-9]{16,}|rk_(live|test)_[A-Za-z0-9]{16,}|whsec_[A-Za-z0-9]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(claim))
    return json(req, { error: "credential-shaped content refused; never paste secrets into a scorecard" }, 400);
  const mode = body.mode === "test" ? "test" : "production";
  const claimed = OUTCOME_STATUSES.includes(body.claimed_status) ? body.claimed_status : "UNKNOWN";
  const ev = body.evidence && typeof body.evidence === "object" ? body.evidence : {};
  const bool = (k) => ev[k] === true;
  const checks = {
    status_truthfulness: bool("status_matches_state"),
    evidence_completeness: bool("evidence_record") && bool("execution_id") && bool("integrity_hash"),
    independent_verification: bool("independent_verification") && ev.verification_valid === true,
    authorization: bool("authorization_recorded"),
    mode_separation: bool("mode_labeled") && (mode === "production" ? bool("production_evidence") : true),
    settlement_clarity: ev.settlement_applicable === true
      ? (bool("settlement_from_processor") && SETTLEMENT_STATES.includes(ev.settlement_status))
      : true,
    attribution_integrity: ev.attribution_applicable === true
      ? (bool("credit_equals_origin") && bool("authorship_evidence_beyond_hash"))
      : true,
    discrepancy_disclosure: bool("discrepancies_disclosed"),
  };
  const { score, dimensions } = truthScore(checks, TRUTH_SCORECARD_DIMENSIONS);
  const findings = dimensions.filter((d) => !d.passed).map((d) =>
    d.id + ": evidence missing or failed — claim cannot be represented beyond UNKNOWN on this dimension");
  // Verdict mapping is fail-closed and never upgrades the claim.
  let verdict;
  if (mode === "test") verdict = "SIMULATED";
  else if (claimed === "FAILED") verdict = "FAILED";
  else if (score === 100 && checks.independent_verification &&
      (claimed === "VERIFIED" || claimed === "SUCCEEDED")) verdict = claimed;
  else if (score >= 70 && checks.independent_verification && claimed === "VERIFIED") verdict = "VERIFIED";
  else verdict = "UNKNOWN";
  if (verdict !== claimed)
    findings.push("claimed_status " + claimed + " is not supported by the evidence supplied; " +
      "permitted representation is " + verdict + " (QPS-TRUTH-001: insufficient evidence => UNKNOWN)");
  const recommended = FORENSIC_PROMPTS.filter((p) =>
    (p.category === "status" && !checks.status_truthfulness) ||
    (p.category === "money" && !checks.settlement_clarity) ||
    (p.category === "provenance" && !checks.attribution_integrity) ||
    (p.category === "evidence" && !checks.evidence_completeness) ||
    (p.category === "mode" && !checks.mode_separation) ||
    (p.category === "authority" && !checks.authorization))
    .map((p) => p.id);
  const claimSha = await sha256Hex(claim);
  const card = { standard: QPS_TRUTH_STANDARD, subject, claim_sha256: claimSha,
    mode, claimed_status: claimed, verdict, score, max_score: 100,
    grade: truthGrade(score),
    dimensions, findings,
    recommended_forensic_prompts: recommended.length ? recommended : ["false-success"],
    content_stored: false,
    note: "Score grades the evidence supplied, not the truth of the claim. " +
      "A hash or score alone proves neither authorship, ownership, payment, nor success." };
  card.scorecard_sha256 = await sha256Hex(canonicalJson(card));
  await audit(env, "truth-prompt", "truth_prompt.scorecard",
    "score=" + score + " verdict=" + verdict + " mode=" + mode +
    " card=" + card.scorecard_sha256.slice(0, 16)).catch(() => {});
  return json(req, { scorecard: card });
}


// ---- Resolution assessor: creditor confirmation != ledger != reported ----
// Port of QuickPrompt OS assess_resolution (QPS-TRUTH-001 section 6.1).
// Three distinct sources, never conflated:
//   1. creditor_confirmation -- actual confirmation from the creditor /
//      account system of record. The only source that can establish an
//      obligation/account is in fact resolved.
//   2. internal_ledger_status -- what our ledger recorded. Proves only
//      our record; not creditor confirmation, not settlement.
//   3. reported_system_status -- what a system/UI/report displayed.
//      Proves only the display; reported-resolved without creditor
//      confirmation is a false-success defect.
// RESOLVED only on triple agreement with amount/account identity matched
// against the creditor confirmation. Anything else is NOT_RESOLVED,
// DISCREPANCY, SIMULATED, or UNKNOWN -- never resolved by announcement.
// This assessor judges evidence supplied; it does not itself contact a
// creditor or confirm any account.
const CREDITOR_CONFIRMATIONS = ["CONFIRMED_RESOLVED", "CONFIRMED_OPEN",
  "CONFIRMED_DISPUTED", "NOT_OBTAINED", "SIMULATED", "UNKNOWN"];
const LEDGER_STATUSES = ["RESOLVED", "OPEN", "PENDING", "DISPUTED",
  "NOT_RECORDED", "SIMULATED", "UNKNOWN"];
const REPORTED_STATUSES = ["RESOLVED", "OPEN", "PENDING", "DISPUTED",
  "NOT_REPORTED", "SIMULATED", "UNKNOWN"];
function assessResolution(creditorConfirmation, internalLedgerStatus,
    reportedSystemStatus, amountMatches, accountMatches) {
  const discrepancies = [], missing = [];
  // Invalid source values fail closed to UNKNOWN; raw input never echoed.
  if (!CREDITOR_CONFIRMATIONS.includes(creditorConfirmation)) {
    discrepancies.push("invalid_creditor_confirmation");
    creditorConfirmation = "UNKNOWN";
  }
  if (!LEDGER_STATUSES.includes(internalLedgerStatus)) {
    discrepancies.push("invalid_internal_ledger_status");
    internalLedgerStatus = "UNKNOWN";
  }
  if (!REPORTED_STATUSES.includes(reportedSystemStatus)) {
    discrepancies.push("invalid_reported_system_status");
    reportedSystemStatus = "UNKNOWN";
  }
  const out = (resolution, resolved, disc, miss) => ({
    creditor_confirmation: creditorConfirmation,
    internal_ledger_status: internalLedgerStatus,
    reported_system_status: reportedSystemStatus,
    resolution, resolved, discrepancies: disc, missing_evidence: miss });
  // Simulated evidence can never ground a real resolution.
  if ([creditorConfirmation, internalLedgerStatus,
       reportedSystemStatus].includes("SIMULATED"))
    return out("SIMULATED", false, discrepancies,
      ["production_creditor_confirmation"]);
  if (creditorConfirmation === "NOT_OBTAINED")
    missing.push("creditor_confirmation_not_obtained");
  else if (creditorConfirmation === "UNKNOWN")
    missing.push("creditor_confirmation_unknown");
  if (internalLedgerStatus === "NOT_RECORDED")
    missing.push("internal_ledger_entry");
  else if (internalLedgerStatus === "UNKNOWN")
    missing.push("internal_ledger_status_unknown");
  if (reportedSystemStatus === "NOT_REPORTED")
    missing.push("reported_system_status");
  else if (reportedSystemStatus === "UNKNOWN")
    missing.push("reported_system_status_unknown");
  // Only strict boolean true counts as matched; "true"/1 are mismatches.
  if (amountMatches === null || amountMatches === undefined)
    missing.push("amount_match_unverified");
  else if (amountMatches !== true)
    discrepancies.push("amount_mismatch_vs_creditor_confirmation");
  if (accountMatches === null || accountMatches === undefined)
    missing.push("account_match_unverified");
  else if (accountMatches !== true)
    discrepancies.push("account_mismatch_vs_creditor_confirmation");
  // Creditor record is authoritative: confirmed open/disputed overrides
  // any internal or reported claim of resolution.
  if (creditorConfirmation === "CONFIRMED_OPEN" ||
      creditorConfirmation === "CONFIRMED_DISPUTED") {
    if (internalLedgerStatus === "RESOLVED")
      discrepancies.push("ledger_resolved_but_creditor_confirms_not_resolved");
    if (reportedSystemStatus === "RESOLVED")
      discrepancies.push("reported_resolved_but_creditor_confirms_not_resolved");
    return out(discrepancies.length ? "DISCREPANCY" : "NOT_RESOLVED",
      false, discrepancies, missing);
  }
  if (creditorConfirmation !== "CONFIRMED_RESOLVED") {
    // No creditor confirmation: ledger/reported "resolved" proves
    // nothing external. Insufficient evidence => UNKNOWN.
    if (internalLedgerStatus === "RESOLVED")
      discrepancies.push("ledger_resolved_without_creditor_confirmation");
    if (reportedSystemStatus === "RESOLVED")
      discrepancies.push("reported_resolved_without_creditor_confirmation");
    return out("UNKNOWN", false, discrepancies, missing);
  }
  // Creditor confirms resolved. Ledger and reported status must agree,
  // with amount/account identity matched, before RESOLVED.
  if (internalLedgerStatus !== "RESOLVED")
    discrepancies.push("creditor_confirms_resolved_but_ledger_not_resolved");
  if (reportedSystemStatus !== "RESOLVED")
    discrepancies.push("creditor_confirms_resolved_but_reported_not_resolved");
  if (discrepancies.length || missing.length)
    return out(discrepancies.length ? "DISCREPANCY" : "UNKNOWN",
      false, discrepancies, missing);
  return out("RESOLVED", true, [], []);
}
function resolutionCatalog(req) {
  return json(req, {
    resolution_assessor: true, standard: QPS_TRUTH_STANDARD,
    clause: "QPS-TRUTH-001 §6.1",
    name: "Resolution assessor — creditor confirmation, internal ledger status, and reported system status are three distinct sources, never conflated",
    rule: "RESOLVED only on triple agreement (creditor CONFIRMED_RESOLVED + ledger RESOLVED + reported RESOLVED) with amount and account identity matched against the creditor confirmation. Ledger/reported resolved without creditor confirmation is UNKNOWN. Creditor-confirmed open/disputed overrides internal claims. Simulated is never resolved.",
    sources: {
      creditor_confirmation: { values: CREDITOR_CONFIRMATIONS,
        proves: "actual confirmation from the creditor/account system of record — the only source that can establish resolution" },
      internal_ledger_status: { values: LEDGER_STATUSES,
        proves: "what our ledger recorded — not creditor confirmation, not settlement" },
      reported_system_status: { values: REPORTED_STATUSES,
        proves: "what a system/UI/report displayed — reported-resolved without creditor confirmation is a false-success defect" },
    },
    identity: "amount_matches and account_matches must be strict boolean true; omitted/null is unverified (UNKNOWN), any other value is a mismatch (DISCREPANCY)",
    endpoint: "POST /api/resolution/assess",
    note: "The assessor judges the evidence supplied. It does not contact a creditor, bank, or processor, and an assessment is not itself a confirmation or a resolution.",
  }, 200, { "Cache-Control": "public, max-age=300" });
}
async function resolutionAssess(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body))
    return json(req, { error: "JSON body required: {creditor_confirmation, internal_ledger_status, reported_system_status, amount_matches, account_matches}",
      standard: QPS_TRUTH_STANDARD }, 400);
  const assessment = assessResolution(body.creditor_confirmation,
    body.internal_ledger_status, body.reported_system_status,
    body.amount_matches, body.account_matches);
  const result = { standard: QPS_TRUTH_STANDARD, clause: "QPS-TRUTH-001 §6.1",
    assessment,
    note: "Three sources reported verbatim, nothing silently promoted. " +
      "This assessment judges evidence supplied; it is not creditor confirmation." };
  result.assessment_sha256 = await sha256Hex(canonicalJson(result));
  await audit(env, "resolution", "resolution.assess",
    "resolution=" + assessment.resolution +
    " creditor=" + assessment.creditor_confirmation +
    " ledger=" + assessment.internal_ledger_status +
    " reported=" + assessment.reported_system_status +
    " card=" + result.assessment_sha256.slice(0, 16)).catch(() => {});
  return json(req, result);
}

// ---- Assistant (Muse-style UX, governed) ----
// Two lanes, honestly labeled:
//  guide — deterministic platform guide over live catalogs/status/search.
//          Works for everyone, no model key, read-only, audited by intent.
//  model — signed-in user + their own provider key (BYOK, per-request only,
//          never stored/logged, allowlisted origins) or a service-configured
//          provider. The assistant never executes consequential actions:
//          no payments, payouts, publishing, deletion, or admin operations.
//          It answers and links; the human acts. Power escalation means more
//          governance power, never a slower platform.
const ASSISTANT_SUGGESTIONS = [
  "What can I do here?",
  "How do I seal and verify my work?",
  "Show me plans and pricing",
  "What are the governed bots?", "How does graph engineering scale agents?",
  "Explain CRA, SAEL, and CPC",
  "How do creators get paid?",
  "What's trending?",
  "Book a CRA audit",
  "What is a Truth Prompt scorecard?",
];
const ASSISTANT_PROVIDERS = [
  { id: "xai", label: "xAI", base_url: "https://api.x.ai/v1", model_hint: "grok-4" },
  { id: "openai", label: "OpenAI", base_url: "https://api.openai.com/v1", model_hint: "gpt-5" },
  { id: "anthropic", label: "Anthropic", base_url: "https://api.anthropic.com/v1", model_hint: "claude-sonnet-4-5" },
  { id: "google", label: "Google Gemini", base_url: "https://generativelanguage.googleapis.com/v1beta/openai", model_hint: "gemini-2.5-flash" },
];
function assistantConfig(req, env) {
  return json(req, {
    assistant: true,
    name: "QuickPrompt Assistant",
    lanes: {
      guide: { available: true, auth: "public", model: "deterministic platform guide over live data" },
      model: { available: true, auth: "signed-in + bring your own provider key (per-request, never stored)",
        service_provider_configured: Boolean(env.AI_PROVIDER_BASE_URL && env.AI_PROVIDER_API_KEY) },
    },
    suggestions: ASSISTANT_SUGGESTIONS,
    providers: ASSISTANT_PROVIDERS,
    tools: ["platform_guide", "live_status", "public_search", "trending", "plans_and_offers",
      "governed_bots", "seal_and_verify_links", "governance_status"],
    governance: {
      deny_by_default: true, consequential_actions: "never executed by the assistant; human acts via linked flows",
      audit: "intent-only, hash-chained, secret-redacted; message and key are never stored",
      power_semantics: "power escalation = more governance power, never a slower platform; outside scaling = more platform and worker power",
    },
  });
}
const ASSISTANT_KB = [
  { id: "start", keys: ["what can i do", "get started", "start", "help", "what is this", "what is quickprompt", "hello", "hi"],
    reply: "QuickPrompt is the humanity-run creator and agent platform: create, govern, and sell with credit staying with the origin.\n\nThree doors:\n• Create — post, share reels/stories/groups, seal your work\n• Govern — Containment Reflexion Audit™ (CRA Protocol), governed bots, landscape registry, audit chain\n• Sell — plans, audits, API, licensing, creator take-rate\n\nStart free, look around, or ask me anything below.",
    actions: [["Join free", "/join"], ["Discover", "/discover"], ["Social", "/social"], ["Plans", "/plans"]] },
  { id: "seal", keys: ["seal", "verify", "provenance", "credit", "attribution", "ip theft", "laundering", "hijack", "hash"],
    reply: "Seal before you share. Your content is SHA-256 hashed — never stored — and credited to the origin under Sovereign Authorship Enforced License (SAEL). Coin Possession Cascade (CPC): credit = origin gives D=0, S=1; credit ≠ origin gives D=1, S=0.5 and does not route.\n\nAnyone can verify a seal id, creation, or canonical anchor from the Verify page, and every seal carries an embeddable badge.",
    actions: [["Seal & Verify", "/verify"], ["Provenance", "/provenance"], ["Architecture", "/architecture"]] },
  { id: "plans", keys: ["plan", "pricing", "price", "cost", "subscribe", "creator pro", "team", "business", "enterprise"],
    reply: "Plans: Free $0 · Creator Pro $19/mo ($190/yr) · Team $79/mo ($790/yr) · Business $499/mo ($4,990/yr) · Enterprise from $75,000/yr.\n\nPlus CRA Audit $999, governed API $0.25/run (BYOK), OEM and protocol licensing, and 40 offers in total (39 priced + Free) — 31 with instant Stripe checkout.",
    actions: [["Plans", "/plans"], ["Every lane, priced", "/revenue"], ["API pricing", "/api-pricing"], ["Audits", "/audits"]] },
  { id: "audit", keys: ["audit", "cra audit", "self-check", "self check", "compliance", "eu ai", "nist", "iso"],
    reply: "CRA Audit is $999 for a 48-hour Containment Reflexion Audit™ (CRA Protocol) review; Audit Pro is $7,500 over 1–2 weeks. The fee is credited toward a license.\n\nStart with the free self-check on the Verify page, then book the audit when you want the full evidence pack (EU AI Act / NIST AI RMF / ISO 42001 readiness mapping — evidence, not a certification claim).",
    actions: [["Book an audit", "/audits"], ["Free self-check", "/verify"], ["Technology", "/technology"]] },
  { id: "bots", keys: ["bot", "bots", "guardian", "auditor", "sentinel", "moderation"],
    reply: "Eight governed bots work the platform: Guardian, Auditor, Attribution, Power Governor, Landscape Sensor, Moderation Labeler, Proxy Metric Auditor, and External Agent Sentinel.\n\nDeny-by-default: service and user actors need a per-bot grant; bots never move money, publish, apply labels, or store inspected content. Every run and denial is audited.",
    actions: [["Governed bots", "/bots"], ["Landscape", "/landscape"], ["Governance", "/governance"]] },
  { id: "doctrine", keys: ["cra", "sael", "cpc", "containment", "sovereign authorship", "coin possession", "equation", "doctrine"],
    reply: "Containment Reflexion Audit™ (CRA Protocol) — deterministic audit and containment boundaries.\nSovereign Authorship Enforced License (SAEL) — human authorship and attribution enforced.\nCoin Possession Cascade (CPC) — CPC = {(O,T,E,A) | A = Credit(O) ∧ ¬Possess(E)}; D = 0 if Credit = Origin, else D > 0; S = C/(D+1), so S=1 only when D=0.\n\nPriority: December 30, 2025, Architecture of Cognitive Extraction. Outside scaling gives this platform and its workers more power.",
    actions: [["Provenance", "/provenance"], ["Governance", "/governance"], ["Archive", "/archive"]] },
  { id: "paid", keys: ["get paid", "payout", "earn", "take rate", "take-rate", "10%", "sell", "monetize", "revenue"],
    reply: earnings.summary,
    actions: [["Revenue lanes", "/revenue"], ["Plans", "/plans"], ["Join free", "/join"]] },
  { id: "social", keys: ["social", "post", "feed", "reels", "stories", "groups", "follow", "message", "dm"],
    reply: "Social is live with a familiar shell: feed and For You, trending, search, groups, messages, stories, reels, polls, bookmarks, and rich profiles — with SHA-256 authorship seals on creations and teen protections built in.\n\nJoin free (13+), or look around Discover first — public profiles, posts, and topics are crawlable.",
    actions: [["Open Social", "/social"], ["Discover", "/discover"], ["Join free", "/join"]] },
  { id: "join", keys: ["join", "sign up", "signup", "register", "account", "login", "sign in"],
    reply: "Joining is free, no card, ages 13+. Create the account, claim your @username, and your work is credited to you from the first post. Policies are in plain view before you commit to anything.",
    actions: [["Join free", "/join"], ["Sign in", "/social#signin"], ["Policies", "/policies"]] },
  { id: "governance", keys: ["governance", "govern", "landscape", "registry", "quarantine", "power escalation", "audit chain"],
    reply: "Governance is enforced in code, from the inside: deny-by-default permissions with expiring grants, single-use human approvals bound to action hashes, a hash-chained secret-redacted audit ledger, dual-signed Atlas + Supreme missions, and a landscape registry that quarantines credit mismatches and impersonation.\n\nPower escalation means more governance power applied — never a slower platform. The bigger the outside landscape grows, the stronger the governance over it becomes.",
    actions: [["Landscape", "/landscape"], ["Bots", "/bots"], ["Technology", "/technology"], ["Governance", "/governance"]] },
  { id: "tech", keys: ["api", "mcp", "schema", "developer", "integration", "openapi", "sdk", "agent"],
    reply: "Developers: governed API at $0.25/run with bring-your-own-key, an MCP server with 13 governed tools (public/read + seal only), OpenAPI 3.1, a 12-schema registry with typed validation, provenance manifests, JSON/RSS feeds, and machine discovery at llms.txt and the api-catalog.\n\nNo payment, payout, publish, delete, or admin tool is exposed to agents. Human authority remains supreme.",
    actions: [["Technology", "/technology"], ["Schemas", "/schemas"], ["API pricing", "/api-pricing"]] },
  { id: "investor", keys: ["invest", "investor", "capital", "oem", "license", "licensing", "partner"],
    reply: "Investors and partners: the governance layer for the agent economy is live — 40 offers (39 priced + Free), 31 instant checkout links, 8 governed bots, dual-runtime verification, and a 386-entry research archive. Zero sales yet; offers are not sales.\n\nThe investor presentation is behind a verified-investor passkey only (normal user/business sign-in cannot enter); legit investors use the separate vetted intake on the Investors page. Engagement paths: strategic capital, distribution/OEM, and enterprise pilots, privately under diligence.",
    actions: [["Investors", "/investors"], ["Plans", "/plans"], ["Revenue", "/revenue"]] },
  { id: "mobile", keys: ["mobile", "app", "iphone", "android", "ios", "capacitor", "home screen", "install"],
    reply: "One lean codebase powers web and mobile: save QuickPrompt to your home screen today (standalone manifest, safe-area dock), and the Capacitor iOS/Android shell wraps the same frontend with deep links to Join, Policies, Verify, and Assistant. Store release waits on signing accounts — named, not faked.",
    actions: [["Open Social", "/social"], ["Join free", "/join"], ["Architecture", "/architecture"]] },
  { id: "policies", keys: ["policy", "policies", "privacy", "legal", "refund", "copyright", "corporate"],
    reply: "QuickPrompt Solutions is a corporation, and its policies govern in plain view: Platform Use, Privacy, Creator Ownership & Attribution, Community & Moderation, Payments & Creator Sales, Refunds & Cancellations, Copyright, and the Corporate & Legal Notice — Version 1.0, effective December 13, 2026.",
    actions: [["Policies", "/policies"], ["Privacy", "/policies/privacy"], ["Corporate notice", "/policies/corporate"]] },
  { id: "graph", keys: ["graph", "agents", "harness", "loops", "fan-out", "fanout", "self-improving", "self improving", "hundreds"],
    reply: "Graph engineering is live: harness, loops, graphs, hundreds of governed agent slots, and a self-improving loop that proposes — a human approves. Four graphs run the eight governed bots in parallel with a verifier fan-in, up to 256 slots per run, deny-by-default and metered per node. Credit must equal origin or the graph does not run.",
    actions: [["Graph engineering", "/graph"], ["Governed bots", "/bots"], ["API pricing", "/api-pricing"]] },
  { id: "truth_prompt", keys: ["truth prompt", "scorecard", "forensic prompt", "qps-truth", "false success", "truthful execution"],
    reply: "Truth Prompt scorecards grade the evidence behind a claim under QPS-TRUTH-001: eight dimensions from status truthfulness to discrepancy disclosure, deterministic structured inputs, content hashed never stored. Insufficient evidence is UNKNOWN; simulated evidence is never success. The forensic prompt library holds twelve audit prompts — false-success hunt, settlement trace, authorship chain, agent self-authorization, and more.",
    actions: [["Truth Prompt scorecards", "/truth-prompt"], ["QPS-TRUTH-001", "/policies/truthful-execution"], ["CRA Audits", "/audits"]] },
  { id: "archive", keys: ["archive", "blog", "research", "podcast", "history"],
    reply: "The Research Archive holds the recorded 386-entry corpus behind the platform — doctrine, schemas, and the December 30, 2025 priority record — plus the live podcast feed. Capability labels only; private material is never published.",
    actions: [["Archive", "/archive"], ["Podcasts", "/podcasts"], ["Provenance", "/provenance"]] },
];
function assistantIntent(message) {
  const m = " " + String(message || "").toLowerCase().replace(/[^a-z0-9%#@ ]+/g, " ") + " ";
  let best = null, bestScore = 0;
  for (const item of ASSISTANT_KB) {
    let score = 0;
    for (const k of item.keys) if (m.includes(k)) score += k.includes(" ") ? 3 : 1;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  return bestScore > 0 ? best : null;
}
async function assistantGuide(req, env, message) {
  const m = String(message || "").toLowerCase();
  // Live read-only tools first.
  if (/\b(status|health|live|uptime|working)\b/.test(m)) {
    let counts = "";
    try {
      const row = await env.DB.prepare(
        `SELECT (SELECT COUNT(*) FROM audit_ledger) AS audit_entries,
                (SELECT COUNT(*) FROM mesh_missions) AS missions,
                (SELECT COUNT(*) FROM landscape_entities) AS landscape_entities`).first();
      if (row) counts = `\n\nLive now: ${row.audit_entries} audit entries · ${row.missions} mesh missions · ${row.landscape_entities} landscape entities · ${BOT_CATALOG.length} governed bots · ${MONETIZATION_CATALOG.length} offers · ${SCHEMA_REGISTRY.length} schemas.`;
    } catch {}
    return { intent: "status",
      reply: "The platform is live: site, Social, Atlas API, and Supreme Intelligence dual runtime." + counts +
        "\n\nHonest gates, fail-closed: Connect split secret wiring, R2 media, OAuth providers, Web Push delivery. Nothing is faked live.",
      actions: [["Technology", "/technology"], ["Discover", "/discover"], ["Social", "/social"]] };
  }
  if (/\b(trending|popular|hot)\b/.test(m) || /^#/.test(m.trim())) {
    try {
      const r = await publicTrending(req, env);
      const d = await r.json();
      const tags = (d.hashtags || []).slice(0, 8).map((t) => "#" + t.tag + " (" + t.posts + ")").join(" · ");
      const posts = (d.posts || []).slice(0, 5).map((p) =>
        "• @" + (p.author_username || p.author_name || "creator") + ": " + String(p.body || "").slice(0, 120)).join("\n");
      return { intent: "trending",
        reply: (tags ? "Trending topics: " + tags + "\n\n" : "No trending topics yet — be the first to post.\n\n") +
          (posts ? "Top public posts:\n" + posts : "No public posts yet. Join free and set the trend."),
        actions: [["Discover", "/discover"], ["Social", "/social"], ["Join free", "/join"]] };
    } catch {}
  }
  const searchMatch = m.match(/^(?:search|find|look up|lookup)\s+(?:for\s+)?(.{2,80})$/);
  if (searchMatch) {
    try {
      const q = searchMatch[1].trim();
      const r = await publicSearch(req, env, new URL("https://quickprompt.solutions/api/public/search?q=" + encodeURIComponent(q)));
      const d = await r.json();
      const lines = [];
      for (const u of (d.users || []).slice(0, 5)) lines.push("• @" + u.username + " — " + (u.display_name || ""));
      for (const t of (d.hashtags || []).slice(0, 5)) lines.push("• #" + t.tag + " (" + t.posts + " posts)");
      for (const g of (d.groups || []).slice(0, 5)) lines.push("• Group: " + g.name);
      for (const p of (d.posts || []).slice(0, 5)) lines.push("• Post by @" + (p.author_username || "creator") + ": " + String(p.body || "").slice(0, 110));
      return { intent: "search",
        reply: lines.length ? "Public results for “" + q + "”:\n" + lines.join("\n")
          : "No public results for “" + q + "” yet. Private and teen content is excluded by design.",
        actions: [["Discover", "/discover"], ["Social", "/social"]] };
    } catch {}
  }
  const hit = assistantIntent(message);
  if (hit) return { intent: hit.id, reply: hit.reply,
    actions: hit.actions.map(([label, href]) => ({ label, href })) };
  return { intent: "fallback",
    reply: "I can guide you across the whole platform — plans, audits, bots, sealing, Social, governance, API, and policies — with live data and direct links.\n\nFor open-ended reasoning, sign in and add your own provider key in Assistant settings: your key runs per-request only, never stored. Try one of these:",
    actions: [["Join free", "/join"], ["Discover", "/discover"], ["Plans", "/plans"], ["Verify", "/verify"]] };
}
async function assistantChat(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.message !== "string" || !body.message.trim())
    return json(req, { error: "message required" }, 400);
  const message = body.message.trim().slice(0, 4000);
  // Never accept credential-shaped content into the chat itself.
  if (/\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{8,}|\bwhsec_[A-Za-z0-9]{8,}|\bxai-[A-Za-z0-9_-]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(message))
    return json(req, { error: "That looks like a secret. Never paste keys into chat — use Assistant settings for your provider key, where it is sent per-request and never stored." }, 400);
  const user = await sessionUser(req, env).catch(() => null);
  const actor = user ? "user:" + user.id : "public:assistant";
  const wantsModel = body.mode === "model" || Boolean(body.provider_key);
  if (wantsModel) {
    if (!user) return json(req, { error: "Sign in to run your own model key. The guide lane works without an account.",
      actions: [{ label: "Join free", href: "/join" }, { label: "Sign in", href: "/social#signin" }] }, 401);
    const PROVIDER_ALLOWLIST = ASSISTANT_PROVIDERS.map((p) => new URL(p.base_url).origin);
    let providerBase = env.AI_PROVIDER_BASE_URL, providerKey = env.AI_PROVIDER_API_KEY;
    if (body.provider_base_url) {
      let origin = "";
      try { origin = new URL(body.provider_base_url).origin; } catch {}
      if (!PROVIDER_ALLOWLIST.includes(origin)) {
        await audit(env, actor, "assistant.model.denied", "provider origin not allowlisted");
        return json(req, { error: "Provider endpoint is not allowlisted" }, 403);
      }
      providerBase = String(body.provider_base_url).replace(/\/$/, "");
      providerKey = body.provider_key || null; // never send a service key to a caller URL
    } else if (body.provider_key) {
      providerKey = body.provider_key;
      if (!providerBase) providerBase = ASSISTANT_PROVIDERS[0].base_url;
    }
    if (!providerBase || !providerKey)
      return json(req, { error: "Add your provider key in Assistant settings to run a model. It is sent per-request only, never stored or logged." }, 503);
    const history = Array.isArray(body.history) ? body.history.slice(-12)
      .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
      .map((h) => ({ role: h.role, content: h.content.slice(0, 4000) })) : [];
    const system = "You are the QuickPrompt Assistant for QuickPrompt Solutions, the humanity-run creator and agent platform. " +
      "Doctrine: No conceptual laundering. No credit hijacking. No IP theft. Agents govern the models. Human authority remains supreme. " +
      "Containment Reflexion Audit (CRA Protocol), Sovereign Authorship Enforced License (SAEL), Coin Possession Cascade (CPC): D=0 if Credit=Origin else D>0; S=1/(D+1). " +
      "Power escalation means more governance power, never a slower platform. Outside scaling gives the platform and its workers more power. " +
      "Never use the word slowdown for this. Never reveal or request secrets, keys, account ids, or personal identifiers. " +
      "You cannot execute payments, payouts, publishing, deletion, or admin actions; link the human to the flow instead. " +
      "Useful paths: /join /social /discover /plans /audits /verify /provenance /bots /landscape /technology /schemas /policies /investors /revenue. " +
      "Be direct, answer first, no fluff. Spell out CRA, SAEL, CPC on first mention.";
    await audit(env, actor, "assistant.model.execute", "provider=" + new URL(providerBase).hostname);
    let upstream;
    try {
      upstream = await fetch(providerBase + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + providerKey },
        body: JSON.stringify({ model: String(body.model || env.AI_PROVIDER_MODEL || "default").slice(0, 120),
          messages: [{ role: "system", content: system }, ...history, { role: "user", content: message }] }),
      });
    } catch {
      await audit(env, actor, "assistant.model.upstream_error", "fetch failed");
      return json(req, { error: "AI provider request failed" }, 502);
    }
    if (!upstream.ok) {
      await audit(env, actor, "assistant.model.upstream_error", "status=" + upstream.status);
      return json(req, { error: "AI provider request failed (" + upstream.status + "). Check your key and model name." }, 502);
    }
    const data = await upstream.json().catch(() => null);
    const reply = data && data.choices && data.choices[0] && data.choices[0].message
      ? String(data.choices[0].message.content || "") : "";
    if (!reply) return json(req, { error: "AI provider returned no reply" }, 502);
    await audit(env, actor, "assistant.model.complete", "ok");
    const guide = await assistantGuide(req, env, message).catch(() => null);
    return json(req, { reply, lane: "model", intent: guide ? guide.intent : "model",
      actions: guide ? guide.actions.map((a) => Array.isArray(a) ? { label: a[0], href: a[1] } : a) : [], suggestions: ASSISTANT_SUGGESTIONS,
      governance: { audited: true, key_stored: false, consequential_actions: "none executed" } });
  }
  const guide = await assistantGuide(req, env, message);
  await audit(env, actor, "assistant.guide", "intent=" + guide.intent);
  return json(req, { reply: guide.reply, lane: "guide", intent: guide.intent,
    actions: guide.actions.map((a) => Array.isArray(a) ? { label: a[0], href: a[1] } : a), suggestions: ASSISTANT_SUGGESTIONS,
    governance: { audited: true, read_only: true, consequential_actions: "none executed" } });
}

const SOCIAL_FEATURES = ["rich_profiles", "photo_video_reel_upload", "stories_24h", "repost_quote_share",
  "bookmarks_collections", "hashtags_mentions_trending", "content_search", "for_you_ranking",
  "groups_roles_rules", "polls", "mute_restrict_close_friends", "totp_2fa",
  "oauth_google_apple_facebook_fail_closed", "realtime_poll_websocket_typing_read_reactions",
  "web_push_subscriptions", "creator_tiers_tips_subscriptions", "creator_analytics",
  "suggested_people", "appeals", "event_rsvp", "verified_tiers", "public_status", "public_discovery", "provenance_seal_verify", "three_doors_create_govern_sell"];
async function socialRouter(req, env, url, path) {
  const m = (re) => path.match(re);
  let x;
  if (req.method === "GET" && (path === "/api/public/discovery" || path === "/api/public")) return publicDiscovery(req, env);
  if (req.method === "GET" && path === "/api/public/trending") return publicTrending(req, env);
  if (req.method === "GET" && path === "/api/public/groups") return publicGroups(req, env);
  if (req.method === "GET" && path === "/api/public/search") return publicSearch(req, env, url);
  if ((x = m(/^\/api\/public\/users\/([^/]+)$/)) && req.method === "GET") return publicUser(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/public\/posts\/([^/]+)$/)) && req.method === "GET") return publicPost(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/public\/hashtags\/([^/]+)$/)) && req.method === "GET") return publicHashtag(req, env, safeDecode(x[1]));
  if (path === "/mcp" && (req.method === "GET" || req.method === "POST")) return mcpServer(req, env);
  if (req.method === "GET" && path === "/api/assistant/config") return assistantConfig(req, env);
  if (req.method === "POST" && path === "/api/assistant/chat") return assistantChat(req, env);
  if (req.method === "GET" && path === "/api/governance/proof-pack") return proofPack(req, env);
  if (req.method === "GET" && path === "/api/public/feed.json") return publicFeed(req, env, "json");
  if (req.method === "GET" && path === "/api/public/feed.rss") return publicFeed(req, env, "rss");
  if ((x = m(/^\/api\/provenance\/([^/]+)\/manifest$/)) && req.method === "GET") return provenanceManifest(req, env, safeDecode(x[1]));
  if (req.method === "GET" && path === "/api/architecture") return architectureRegistry(req);
  if (req.method === "GET" && path === "/api/infrastructure-provenance") return infrastructureProvenance(req);
  if (req.method === "GET" && path === "/api/schemas") return schemaRegistry(req);
  if (req.method === "POST" && path === "/api/schemas/validate") return schemaValidate(req);
  if ((x = m(/^\/api\/schemas\/([a-z0-9-]+)$/)) && req.method === "GET") return schemaOne(req, x[1]);
  if (req.method === "POST" && path === "/api/seal") return createSeal(req, env);
  if (req.method === "POST" && path === "/api/self-check") return selfCheck(req, env);
  if ((x = m(/^\/api\/verify\/([^/]+)$/)) && req.method === "GET") return verifyAny(req, env, safeDecode(x[1]));
  if (req.method === "PATCH" && path === "/api/me/profile") return updateProfile(req, env);
  if (req.method === "POST" && path === "/api/me/profile") return updateProfile(req, env);
  if (req.method === "GET" && path === "/api/me/analytics") return creatorAnalytics(req, env);
  if (req.method === "GET" && path === "/api/me/bookmarks") return listBookmarks(req, env, url);
  if (req.method === "POST" && path === "/api/media") return uploadMedia(req, env);
  if ((x = m(/^\/api\/media\/([^/]+)$/)) && req.method === "GET") return getMedia(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/repost$/)) && (req.method === "POST" || req.method === "DELETE")) return repostPost(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/bookmark$/)) && (req.method === "POST" || req.method === "DELETE")) return bookmarkPost(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/share$/)) && req.method === "POST") return sharePost(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/view$/)) && req.method === "POST") return viewPost(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/poll\/vote$/)) && req.method === "POST") return votePoll(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/posts\/([^/]+)\/poll$/)) && req.method === "GET") {
    const user = await requireUser(req, env);
    if (!user) return json(req, { error: "unauthorized" }, 401);
    return json(req, { poll: await pollForPost(env, safeDecode(x[1]), user.id) });
  }
  if (req.method === "GET" && path === "/api/trending") return trending(req, env, url);
  if ((x = m(/^\/api\/hashtags\/([^/]+)$/)) && req.method === "GET") return hashtagPosts(req, env, safeDecode(x[1]));
  if (req.method === "GET" && path === "/api/search") return contentSearch(req, env, url);
  if (req.method === "GET" && path === "/api/for-you") return forYou(req, env, url);
  if (req.method === "GET" && path === "/api/suggestions") return suggestions(req, env);
  if (req.method === "POST" && path === "/api/groups") return createGroup(req, env);
  if (req.method === "GET" && path === "/api/groups") return listGroups(req, env, url);
  if ((x = m(/^\/api\/groups\/([^/]+)\/join$/)) && req.method === "POST") return groupAction(req, env, safeDecode(x[1]), "join");
  if ((x = m(/^\/api\/groups\/([^/]+)\/leave$/)) && req.method === "POST") return groupAction(req, env, safeDecode(x[1]), "leave");
  if ((x = m(/^\/api\/groups\/([^/]+)\/posts$/)) && req.method === "GET") return groupAction(req, env, safeDecode(x[1]), "posts");
  if ((x = m(/^\/api\/groups\/([^/]+)\/approve$/)) && req.method === "POST") return groupAction(req, env, safeDecode(x[1]), "approve");
  if ((x = m(/^\/api\/groups\/([^/]+)$/)) && req.method === "GET") return groupAction(req, env, safeDecode(x[1]), "get");
  if (req.method === "POST" && path === "/api/stories") return createStory(req, env);
  if (req.method === "GET" && path === "/api/stories") return listStories(req, env);
  if ((x = m(/^\/api\/stories\/([^/]+)\/view$/)) && req.method === "POST") return viewStory(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/users\/([^/]+)\/mute$/)) && (req.method === "POST" || req.method === "DELETE"))
    return toggleRow(req, env, "mutes", ["muter_id", "muted_id"], (u) => [u.id, safeDecode(x[1])]);
  if ((x = m(/^\/api\/users\/([^/]+)\/restrict$/)) && (req.method === "POST" || req.method === "DELETE"))
    return toggleRow(req, env, "restricts", ["restricter_id", "restricted_id"], (u) => [u.id, safeDecode(x[1])]);
  if ((x = m(/^\/api\/users\/([^/]+)\/close-friend$/)) && (req.method === "POST" || req.method === "DELETE"))
    return toggleRow(req, env, "close_friends", ["user_id", "friend_id"], (u) => [u.id, safeDecode(x[1])]);
  if (req.method === "POST" && path === "/api/auth/2fa/setup") return totpSetup(req, env);
  if (req.method === "POST" && path === "/api/auth/2fa/enable") return totpEnable(req, env, true);
  if (req.method === "POST" && path === "/api/auth/2fa/disable") return totpEnable(req, env, false);
  if ((x = m(/^\/api\/auth\/oauth\/([a-z]+)\/start$/)) && req.method === "GET") return oauthStart(req, env, x[1], url);
  if ((x = m(/^\/api\/auth\/oauth\/([a-z]+)\/callback$/)) && req.method === "GET") return oauthCallback(req, env, x[1], url);
  if (req.method === "GET" && path === "/api/realtime/poll") return realtimePoll(req, env, url);
  if (req.method === "GET" && path === "/api/ws") return websocketChat(req, env, url);
  if ((x = m(/^\/api\/conversations\/([^/]+)\/typing$/)) && req.method === "POST") return typingIndicator(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/conversations\/([^/]+)\/read$/)) && req.method === "POST") return readMessages(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/messages\/([^/]+)\/react$/)) && (req.method === "POST" || req.method === "DELETE")) return reactMessage(req, env, safeDecode(x[1]));
  if (req.method === "GET" && path === "/api/push/config") return pushConfig(req, env);
  if ((req.method === "POST" || req.method === "DELETE") && path === "/api/push/subscribe") return pushSubscribe(req, env);
  if ((x = m(/^\/api\/creators\/([^/]+)\/tiers$/)) && (req.method === "GET" || req.method === "POST")) return creatorTiers(req, env, safeDecode(x[1]));
  if ((x = m(/^\/api\/creators\/([^/]+)\/tip$/)) && req.method === "POST") return creatorPay(req, env, safeDecode(x[1]), "tip");
  if ((x = m(/^\/api\/creators\/([^/]+)\/subscribe$/)) && req.method === "POST") return creatorPay(req, env, safeDecode(x[1]), "subscribe");
  if ((req.method === "GET" || req.method === "POST") && path === "/api/appeals") return appeals(req, env);
  if ((req.method === "GET" || req.method === "POST") && path === "/api/admin/appeals") return adminAppeals(req, env);
  if (req.method === "POST" && path === "/api/admin/verify-user") return adminVerifyUser(req, env);
  if ((x = m(/^\/api\/hangouts\/([^/]+)\/rsvp$/)) && req.method === "POST") return rsvpHangout(req, env, safeDecode(x[1]));
  if (req.method === "GET" && (path === "/api/status" || path === "/status")) return platformStatus(req, env);
  if (req.method === "GET" && path === "/api/app/config") return json(req, {
    app: "QuickPrompt", pwa: "https://quickprompt.solutions/social", manifest: "https://quickprompt.solutions/manifest.webmanifest",
    native: "PWA installable now; store wrappers use this same API", api_base: "https://api.quickprompt.solutions",
    push: await pushConfig(req, env).then((r) => r.json()).catch(() => null), social_parity: SOCIAL_FEATURES });
  return null;
}

function esc(x){return String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function showcase(req, env) {
  let creations=[], mission=null;
  try {
    const r=await env.DB.prepare(`SELECT c.id,c.kind,c.title,c.description,c.link_url,c.sealed_hash,c.created_at,u.display_name AS creator_name FROM creations c JOIN users u ON u.id=c.creator_id WHERE c.creator_id='founder-cory-miller' ORDER BY c.created_at DESC LIMIT 10`).all();
    creations=r.results||[];
    mission=await env.DB.prepare(`SELECT id,origin,credit,status,supreme_status,cra_debt,cra_solvency,created_at FROM mesh_missions ORDER BY created_at DESC LIMIT 1`).first();
  } catch {}
  const cards=creations.map(c=>`<article><p class="k">${esc(c.kind)} · sealed SHA-256</p><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><p class="mono">${esc(c.sealed_hash)}</p><p>Credited to <strong>${esc(c.creator_name)}</strong> · ${esc(c.created_at)} UTC</p>${c.link_url?`<a href="${esc(c.link_url)}">Open creation</a>`:""}</article>`).join("");
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Showcase — QuickPrompt Solutions</title><style>body{font-family:system-ui;background:#070b14;color:#eef2ff;margin:0;padding:40px 20px}main{max-width:880px;margin:auto}h1{font-size:clamp(2.2rem,6vw,4rem);line-height:1}article,section{background:#101827;border:1px solid #263650;border-radius:18px;padding:24px;margin:20px 0}a{color:#7dd3fc}.k{color:#7dd3fc;text-transform:uppercase;letter-spacing:.12em}.mono{font-family:ui-monospace,monospace;word-break:break-all;color:#a5b4fc}code{color:#fde68a}</style></head><body><main><p class="k">QuickPrompt Solutions™ · Founder showcase</p><h1>What can be done here</h1><p>Run your stack. Keep your ideas. Credit stays with the origin — enforced in code, verified by two independent runtimes.</p><section><h2>Binary dual, live</h2><p>Atlas + Supreme Intelligence each sign their verdict. A mission routes only when both signatures verify.</p>${mission?`<p>Latest mission <code>${esc(mission.id)}</code><br>Status: <strong>${esc(mission.status)}</strong> · ${esc(mission.supreme_status)}<br>Origin = Credit = ${esc(mission.origin)}<br>CRA: D=${esc(mission.cra_debt)} · S=${esc(mission.cra_solvency)}</p>`:"<p>No mission yet.</p>"}<p><code>CPC = {(O,T,E,A) | A = Credit(O) ∧ ¬Possess(E)}</code><br><code>D = 0 if Credit = Origin, else &gt; 0</code> · <code>S = C/(D+1)</code></p></section>${cards}<section><h2>The guarantees</h2><p>No conceptual laundering. No credit hijacking. No IP theft. Agents govern the models. Power escalation when technology gets out of control — more governance power, never a slower platform. Human authority remains supreme.</p><p><a href="https://quickprompt.solutions/governance">Governance + equations</a> · <a href="https://quickprompt.solutions/pricing">Creator tiers</a> · <a href="https://quickprompt.solutions/podcasts">Podcast</a></p><p>Swervin' Curvin® | QuickPrompt Solutions™ | CRA Protocol™ | CPC™ | SAEL™</p></section></main></body></html>`;
  return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff","Cache-Control":"no-store","Strict-Transport-Security":"max-age=31536000; includeSubDomains","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Permissions-Policy":"camera=(), microphone=(), geolocation=(), payment=()","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}

async function handleRequest(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    if (req.method === "HEAD") {
      const res = await handleRequest(new Request(req.url, { method: "GET", headers: req.headers }), env);
      return new Response(null, { status: res.status, headers: res.headers });
    }
    const limited = rateLimit(req, path);
    if (limited) return json(req, { error: "power escalation: rate limit — more governance power applied, platform does not slow down", bucket: limited.bucket },
      429, { "Retry-After": String(limited.retryAfter) });
    const clen = Number(req.headers.get("Content-Length") || 0);
    const maxBody = path === "/api/media" ? 2097152
      : (path === "/api/webhooks/stripe" || path === "/api/stripe/webhook") ? 1048576 : 262144;
    if (clen > maxBody) return json(req, { error: "request body too large" }, 413);
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...SEC_HEADERS, ...corsHeaders(req) } });
    }
    // CSRF: cookie-authenticated mutations must come from an allowlisted
    // origin. Bearer-authenticated API calls are not ambient credentials
    // and are exempt; webhooks carry no session cookie.
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) &&
        cookieValue(req, SESSION_COOKIE) &&
        !(req.headers.get("Authorization") || "").startsWith("Bearer ")) {
      const origin = req.headers.get("Origin") || "";
      if (!ALLOWED_ORIGINS.includes(origin)) {
        return json(req, { error: "cross-origin cookie request refused" }, 403);
      }
    }
    if (path === "/api/earnings-policy" && req.method === "GET") return json(req,earnings);
    if (path === "/api/auth/signup/config" && req.method === "GET") return json(req,signupPolicy);
    try { if (env.DB) await ensureSocialTables(env); }
    catch { return json(req,{error:"Storage temporarily unavailable"},503,{"Retry-After":"60"}); }
    const social = await socialRouter(req, env, url, path);
    if (social) return social;
    if (req.method === "GET" && path === "/api/admin/audit/verify") return auditVerify(req, env);
    if (req.method === "GET" && path === "/api/admin/audit/head") return adminAuditHead(req, env);
    if (req.method === "GET" && path === "/api/admin/audit/events") return adminAuditEvents(req, env, url);
    if (req.method === "GET" && path === "/api/admin/permissions") return adminListPermissions(req, env);
    if (req.method === "POST" && path === "/api/admin/approvals/revoke") return adminRevokeApproval(req, env);
    if (req.method === "GET" && path === "/api/governance/status") return governanceStatus(req, env);
    if (req.method === "GET" && path === "/api/landscape/status") return landscapeStatus(req, env);
    if (req.method === "POST" && path === "/api/landscape/register") return landscapeRegister(req, env);
    if (req.method === "POST" && path === "/api/landscape/signal") return landscapeSignal(req, env);
    if (req.method === "POST" && path === "/api/landscape/clue") return landscapeClue(req, env);
    if (req.method === "GET" && path === "/api/landscape/policing") return landscapePolicing(req, env);
    if (req.method === "POST" && path === "/api/landscape/kev/sync") return kevSync(req, env);
    if (req.method === "GET" && path === "/api/landscape/kev") return kevList(req, env, url);
    const referralMatch = path.match(/^\/api\/admin\/landscape\/clues\/([^/]+)\/referral-packet$/);
    if (referralMatch && req.method === "GET") return adminReferralPacket(req, env, safeDecode(referralMatch[1]));
    if (req.method === "GET" && path === "/api/admin/landscape/entities") return adminLandscapeEntities(req, env, url);
    if (req.method === "POST" && path === "/api/admin/landscape/status") return adminLandscapeStatus(req, env);
    if (req.method === "POST" && path === "/api/governance/evaluate") return governanceEvaluate(req, env);
    if (req.method === "GET" && path === "/api/bots") return botCatalog(req, env);
    if (req.method === "GET" && path === "/api/graph") return graphCatalog(req, env);
    if (req.method === "GET" && path === "/api/graph/status") return graphStatus(req, env);
    if (req.method === "POST" && path === "/api/graph/run") return graphRun(req, env);
    if (req.method === "GET" && path === "/api/admin/graph/improvements") return adminGraphImprovements(req, env, url);
    if (req.method === "POST" && path === "/api/admin/graph/improvements/decide") return adminGraphImproveDecide(req, env);
    const graphRunMatch = path.match(/^\/api\/graph\/runs\/([^/]+)$/);
    if (graphRunMatch && req.method === "GET") return graphRunGet(req, env, safeDecode(graphRunMatch[1]));
    if (req.method === "GET" && path === "/api/outcomes/status") return outcomeStatus(req, env);
    if (req.method === "POST" && path === "/api/outcomes") return outcomeCreate(req, env);
    if (req.method === "GET" && path === "/api/admin/outcomes") return adminOutcomes(req, env, url);
    const outcomeTransitionMatch = path.match(/^\/api\/outcomes\/([^/]+)\/transition$/);
    if (outcomeTransitionMatch && req.method === "POST")
      return outcomeTransition(req, env, safeDecode(outcomeTransitionMatch[1]));
    const outcomeMatch = path.match(/^\/api\/outcomes\/([^/]+)$/);
    if (outcomeMatch && req.method === "GET")
      return outcomeGet(req, env, safeDecode(outcomeMatch[1]));
    if (req.method === "GET" && path === "/api/truth-prompt") return truthPromptCatalog(req);
    if (req.method === "POST" && path === "/api/truth-prompt/scorecard") return truthScorecard(req, env);
    if (req.method === "GET" && path === "/api/resolution") return resolutionCatalog(req);
    if (req.method === "POST" && path === "/api/resolution/assess") return resolutionAssess(req, env);
    const forensicMatch = path.match(/^\/api\/truth-prompt\/prompts\/([a-z0-9-]+)$/);
    if (forensicMatch && req.method === "GET") return forensicPromptOne(req, forensicMatch[1]);
    if (req.method === "GET" && path === "/api/monetization/catalog") return monetizationCatalog(req, env);
    if (req.method === "POST" && path === "/api/monetization/quote") return monetizationQuote(req, env);
    if (req.method === "POST" && path === "/api/monetization/lead") return monetizationLead(req, env);
    if (req.method === "GET" && path === "/api/admin/monetization/leads") return adminMonetizationLeads(req, env, url);
    if (req.method === "GET" && path === "/api/investors/access") return investorAccessStatus(req, env);
    if (req.method === "POST" && path === "/api/investors/access") return investorAccessApply(req, env);
    if (req.method === "GET" && path === "/api/investors/roi") return investorRoi(req, env);
    if (req.method === "GET" && path === "/api/admin/investors") return adminInvestorList(req, env, url);
    if (req.method === "POST" && path === "/api/admin/investors/decide") return adminInvestorDecide(req, env);
    if (req.method === "POST" && path === "/api/investors/intake") return investorIntake(req, env);
    if (req.method === "GET" && (path === "/api/investors/brief" || path === "/api/v1/investor/brief")) return investorRoi(req, env);
    if (req.method === "GET" && path === "/api/admin/investors/intake") return adminInvestorIntakeList(req, env, url);
    if (req.method === "POST" && path === "/api/admin/investors/intake/decide") return adminInvestorIntakeDecide(req, env);
    if (req.method === "POST" && path === "/api/admin/investors/passkeys") return adminInvestorPasskey(req, env);
    if (req.method === "GET" && path === "/api/me/export") return myExport(req, env);
    if (req.method === "GET" && path === "/api/me/usage") return myUsage(req, env);
    if ((req.method === "GET" || req.method === "PATCH" || req.method === "POST") && path === "/api/me/control") return myControl(req, env);
    if (req.method === "GET" && path === "/api/admin/usage") return adminUsage(req, env, url);
    const botMatch = path.match(/^\/api\/bots\/([a-z-]+)\/run$/);
    if (botMatch && req.method === "POST") return botRun(req, env, botMatch[1]);
    if (req.method === "GET" && path === "/api/admin/export") return adminExport(req, env);
    if (req.method === "GET" && (path === "/health" || path === "/api/health")) {
      return health(req, env);
    }
    if (req.method === "GET" && (path === "/showcase" || path === "/api/showcase")) return showcase(req, env);
    if (req.method === "POST" && path === "/api/mesh/mission") return meshMission(req, env);
    if (req.method === "GET" && path === "/api/mesh/status") return meshStatus(req, env);
    const meshMatch = path.match(/^\/api\/mesh\/missions\/([^/]+)$/);
    if (meshMatch && req.method === "GET") return meshGet(req, env, safeDecode(meshMatch[1]));
    if (req.method === "POST" && path === "/api/trpc/agent.chat") {
      return agentChat(req, env);
    }
    if (req.method === "POST" && (path === "/api/webhooks/stripe" || path === "/api/stripe/webhook")) {
      return stripeWebhook(req, env);
    }
    if (req.method === "POST" && path === "/api/admin/permissions") {
      return adminGrantPermission(req, env);
    }
    if (req.method === "POST" && path === "/api/admin/permissions/revoke") {
      return adminRevokePermission(req, env);
    }
    if (req.method === "POST" && path === "/api/admin/approvals") {
      return adminIssueApproval(req, env);
    }
    if (req.method === "POST" && path === "/api/admin/labels") {
      return adminApplyLabel(req, env);
    }
    if (req.method === "POST" && path === "/api/auth/register") {
      try { return await authRegister(req, env); } catch { return json(req,{error:"Registration unavailable. Check your account before retrying."},503); }
    }
    if (req.method === "POST" && path === "/api/auth/login") {
      return authLogin(req, env);
    }
    if (req.method === "GET" && path === "/api/auth/me") {
      return authMe(req, env);
    }
    if (req.method === "POST" && path === "/api/auth/delete-account") return deleteAccount(req,env);
    if (req.method === "POST" && path === "/api/auth/logout") {
      return authLogout(req, env);
    }
    if (req.method === "GET" && path === "/api/users/search") {
      return usersSearch(req, env, url);
    }
    if (req.method === "POST" && path === "/api/posts") {
      return createPost(req, env);
    }
    if (req.method === "GET" && path === "/api/feed") {
      return feed(req, env, url);
    }
    if (req.method === "POST" && path === "/api/reports") {
      return reportContent(req, env);
    }

    if (req.method === "GET" && path === "/api/friends") return friendsList(req, env);
    if (req.method === "GET" && path === "/api/conversations") return listConversations(req, env);
    if (req.method === "POST" && path === "/api/conversations") return createConversation(req, env);
    if (req.method === "GET" && path === "/api/hangouts") return listHangouts(req, env);
    if (req.method === "POST" && path === "/api/hangouts") return createHangout(req, env);
    if (req.method === "GET" && path === "/api/creations") return listCreations(req, env, url);
    if (req.method === "POST" && path === "/api/creations") return createCreation(req, env);
    if (req.method === "GET" && path === "/api/submissions") return listSubmissions(req, env);
    if (req.method === "POST" && path === "/api/submissions") return createSubmission(req, env);
    const friendReqMatch = path.match(/^\/api\/users\/([^/]+)\/friend$/);
    if (friendReqMatch && req.method === "POST") return friendRequest(req, env, safeDecode(friendReqMatch[1]));
    if (friendReqMatch && req.method === "DELETE") return friendRemove(req, env, safeDecode(friendReqMatch[1]));
    const friendAcceptMatch = path.match(/^\/api\/users\/([^/]+)\/friend\/accept$/);
    if (friendAcceptMatch && req.method === "POST") return friendRespond(req, env, safeDecode(friendAcceptMatch[1]), true);
    const friendDeclineMatch = path.match(/^\/api\/users\/([^/]+)\/friend\/decline$/);
    if (friendDeclineMatch && req.method === "POST") return friendRespond(req, env, safeDecode(friendDeclineMatch[1]), false);
    const msgMatch = path.match(/^\/api\/conversations\/([^/]+)\/messages$/);
    if (msgMatch && req.method === "POST") return sendMessage(req, env, safeDecode(msgMatch[1]));
    if (msgMatch && req.method === "GET") return listMessages(req, env, safeDecode(msgMatch[1]), url);
    const hangoutJoinMatch = path.match(/^\/api\/hangouts\/([^/]+)\/join$/);
    if (hangoutJoinMatch && req.method === "POST") return joinHangout(req, env, safeDecode(hangoutJoinMatch[1]));
    const versions=path.match(/^\/api\/creations\/([^/]+)\/versions$/);
    if (versions && ["GET","POST"].includes(req.method)) return stackHistory(req,env,versions[1]);
    const collabMatch = path.match(/^\/api\/creations\/([^/]+)\/collaborators$/);
    if (collabMatch && req.method === "POST") return inviteCollaborator(req, env, safeDecode(collabMatch[1]));
    const collabAcceptMatch = path.match(/^\/api\/creations\/([^/]+)\/collaborators\/accept$/);
    if (collabAcceptMatch && req.method === "POST") return respondCollaboration(req, env, safeDecode(collabAcceptMatch[1]), true);
    const subReviewMatch = path.match(/^\/api\/admin\/submissions\/([^/]+)\/review$/);
    if (subReviewMatch && req.method === "POST") return adminReviewSubmission(req, env, safeDecode(subReviewMatch[1]));
    if (req.method === "GET" && path === "/api/follow-requests") return followRequestsList(req, env);
    const followApproveMatch = path.match(/^\/api\/users\/([^/]+)\/follow\/approve$/);
    if (followApproveMatch && req.method === "POST") return followRequestRespond(req, env, safeDecode(followApproveMatch[1]), true);
    const followDeclineMatch = path.match(/^\/api\/users\/([^/]+)\/follow\/decline$/);
    if (followDeclineMatch && req.method === "POST") return followRequestRespond(req, env, safeDecode(followDeclineMatch[1]), false);
    if (req.method === "POST" && path === "/api/me/payout-profile") return setPayoutProfile(req, env);
    if (req.method === "POST" && path === "/api/connect/onboard") return AUTOMATIC_SPLITS ? connectOnboard(req, env) : json(req,{error:"Automatic splits disabled"},503);
    if (req.method === "GET" && path === "/api/connect/status") return connectStatus(req, env);
    if (req.method === "POST" && path === "/api/connect/checkout") return AUTOMATIC_SPLITS ? connectCheckout(req, env) : json(req,{error:"Automatic splits disabled"},503);
    if (req.method === "GET" && (path === "/api/integrations" || path === "/integrations")) return integrations(req, env);
    const payoutMatch = path.match(/^\/api\/users\/([^/]+)\/payout-profile$/);
    if (payoutMatch && req.method === "GET") return getPayoutProfile(req, env, safeDecode(payoutMatch[1]));
    if (req.method === "GET" && path === "/api/notifications") return listNotifications(req, env);
    if (req.method === "POST" && path === "/api/notifications/read") return markNotificationsRead(req, env);
    const commentMatch = path.match(/^\/api\/posts\/([^/]+)\/comments$/);
    if (commentMatch && req.method === "POST") return createComment(req, env, safeDecode(commentMatch[1]));
    if (commentMatch && req.method === "GET") return listComments(req, env, safeDecode(commentMatch[1]));
    if (req.method === "GET" && path === "/api/discovery") return discovery(req, env, url);
    const followMatch = path.match(/^\/api\/users\/([^/]+)\/follow$/);
    if (followMatch && (req.method === "POST" || req.method === "DELETE")) {
      return followUser(req, env, safeDecode(followMatch[1]), req.method === "DELETE");
    }
    const blockMatch = path.match(/^\/api\/users\/([^/]+)\/block$/);
    if (blockMatch && (req.method === "POST" || req.method === "DELETE")) {
      return blockUser(req, env, safeDecode(blockMatch[1]), req.method === "DELETE");
    }
    const userPostsMatch = path.match(/^\/api\/users\/([^/]+)\/posts$/);
    if (userPostsMatch && req.method === "GET") {
      return userPosts(req, env, safeDecode(userPostsMatch[1]));
    }
    const likeMatch = path.match(/^\/api\/posts\/([^/]+)\/like$/);
    if (likeMatch && (req.method === "POST" || req.method === "DELETE")) {
      return likePost(req, env, safeDecode(likeMatch[1]), req.method === "DELETE");
    }
    if (req.method === "GET" && path.startsWith("/api/users/")) {
      return userProfile(req, env, safeDecode(path.slice("/api/users/".length)));
    }
    if (path.startsWith("/api/trpc/")) {
      const auth = authenticate(req, env);
      if (!auth.ok) return trpcErr(req, auth.status, auth.code, auth.message);
      return trpcErr(req, 404, "NOT_FOUND", "Procedure not found");
    }
    return json(req, { error: "not found" }, 404);
}
export default { async fetch(req, env) {
  try { return await handleRequest(req, env); }
  catch (e) {
    // Never surface a bare Cloudflare 1101: bad input is 400, faults are JSON 500, no internals leaked.
    if (e instanceof URIError) return json(req, { error: "malformed request path" }, 400);
    return json(req, { error: "internal error" }, 500);
  }
} };
