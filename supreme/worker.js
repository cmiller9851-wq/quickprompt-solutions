// Supreme Intelligence Worker — QuickPrompt Solutions
// Independent runtime in the binary-dual pair: own Worker, own D1, own
// credentials, own Ed25519 signing key. Atlas signs its verdict; this
// runtime verifies that signature, runs its own CRA (Containment
// Reflexion Audit) check, and signs its own verdict. A mission runs
// only when BOTH signatures verify — the front door never decides 2-of-2
// from unsigned yes/no answers. Fail-closed: unconfigured keys => 503.
// QPS Q is a review-priority score only. It never certifies truth,
// authorizes a mission, or asserts asset ownership.

import { evaluate as evaluateQps, rankReviews as rankQpsReviews } from "./qps.js";

const SEC_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
};
function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", ...SEC_HEADERS, ...extra },
  });
}
// Per-IP fixed-window rate limit (isolate-local power escalation: more
// governance power applied, never a slower platform).
function safeDecode(v) { try { return decodeURIComponent(v); } catch { return String(v); } }
const _rl = new Map();
function rateLimit(req, bucket, limit) {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const win = Math.floor(Date.now() / 60000);
  const key = bucket + "|" + ip + "|" + win;
  const n = (_rl.get(key) || 0) + 1; _rl.set(key, n);
  if (_rl.size > 5000) { for (const k of _rl.keys()) if (!k.endsWith("|" + win)) _rl.delete(k); }
  return n > limit;
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function b64url(bytes) {
  let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(str) {
  const s = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(s + "=".repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function b64Decode(str) { return Uint8Array.from(atob(str), (c) => c.charCodeAt(0)); }
// Canonical verdict payload: fixed key order, signed as UTF-8 JSON.
function canonicalVerdict(p) {
  return JSON.stringify({
    v: 1, signer: p.signer, mission_id: p.mission_id, origin: p.origin,
    credit: p.credit, intent_sha256: p.intent_sha256, verdict: p.verdict,
    debt: p.debt, solvency: p.solvency, issued_at: p.issued_at,
  });
}
async function importPrivate(b64) {
  return crypto.subtle.importKey("pkcs8", b64Decode(b64), { name: "Ed25519" }, false, ["sign"]);
}
async function importPublic(b64) {
  return crypto.subtle.importKey("spki", b64Decode(b64), { name: "Ed25519" }, false, ["verify"]);
}
async function signVerdict(env, payload) {
  const key = await importPrivate(env.SUPREME_SIGNING_PRIVATE_KEY);
  const sig = await crypto.subtle.sign("Ed25519", key, new TextEncoder().encode(canonicalVerdict(payload)));
  return { payload, signature: b64url(sig), algorithm: "Ed25519" };
}
async function verifyVerdict(publicB64, signed, expectedSigner) {
  try {
    if (!signed || !signed.payload || !signed.signature) return false;
    if (signed.payload.signer !== expectedSigner) return false;
    const key = await importPublic(publicB64);
    return await crypto.subtle.verify("Ed25519", key, b64urlDecode(signed.signature),
      new TextEncoder().encode(canonicalVerdict(signed.payload)));
  } catch { return false; }
}
// Canonical kernel mathematics (Cory, Dec 12, 2026; identical semantics
// in QuickPrompt OS core_engine.py and Atlas):
//   CPC = {(O,T,E,A) | A = Credit(O) and not Possess(E)}
//   D = 0 iff Credit = Origin, else unit debt D = 1 (the >0 magnitude is
//       undefined in Cory's equation; Atlas/Supreme/OS use the binary
//       unit: credited D=0/S=1, breach D=1/S=0.5)
//   S = C/(D+1), canonical C = 1: S = 1/(D+1), S = 1 iff D = 0,
//       0 < S <= 1 for every finite D >= 0.
// Identity is exact and case-sensitive after NFC normalization + trim.
// Non-strings are never coerced into identities, and missing credit is
// never silently replaced by the origin (A = Credit(O) is explicit).
function normalizeIdentity(value) {
  if (typeof value !== "string") return null;
  const normalized = value.normalize("NFC").trim();
  if (!normalized || normalized.length > 512) return null;
  if (/[\u0000-\u001f\u007f]/.test(normalized)) return null;
  return normalized;
}
function systemicDebt(origin, credit) {
  const originId = normalizeIdentity(origin);
  if (originId === null) throw new RangeError("CPC origin is required");
  const creditId = normalizeIdentity(credit);
  if (creditId === null) throw new RangeError("CPC credit is required");
  return creditId === originId ? 0 : 1;
}
function echoSolvency(debt, coin = 1) {
  for (const [label, value] of [["debt", debt], ["coin", coin]]) {
    if (typeof value !== "number" || !Number.isFinite(value))
      throw new RangeError("echo solvency " + label + " must be a finite number");
  }
  if (debt < 0) throw new RangeError("systemic debt D cannot be negative");
  if (coin <= 0) throw new RangeError("coin C must be positive (canonical C = 1)");
  return coin / (debt + 1);
}
function cpcAssessment(origin, credit, observer = null, observerPossesses = false) {
  if (typeof observerPossesses !== "boolean")
    throw new RangeError("observer_possesses must be a boolean");
  const originId = normalizeIdentity(origin);
  if (originId === null) throw new RangeError("CPC origin is required");
  const creditId = normalizeIdentity(credit);
  if (creditId === null) throw new RangeError("CPC credit is required");
  let observerId = null;
  if (observer !== null && observer !== undefined) {
    observerId = normalizeIdentity(observer);
    if (observerId === null) throw new RangeError("CPC observer must be an identity");
  }
  const debt = observerPossesses ? 1 : systemicDebt(originId, creditId);
  return { origin: originId, credit: creditId, observer: observerId,
    observer_possesses: observerPossesses, debt, solvency: echoSolvency(debt),
    credited_to_origin: debt === 0 };
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function audit(env, action, detail) {
  if (!env.DB) return;
  const last = await env.DB.prepare("SELECT entry_hash FROM supreme_audit ORDER BY seq DESC LIMIT 1").first();
  const prev = last ? last.entry_hash : "GENESIS";
  const entry = await sha256Hex(prev + "|" + action + "|" + (detail || ""));
  await env.DB.prepare("INSERT INTO supreme_audit (prev_hash, entry_hash, action, detail) VALUES (?, ?, ?, ?)")
    .bind(prev, entry, action, detail || null).run();
}
function configured(env) {
  return Boolean(env.SUPREME_SIGNING_PRIVATE_KEY && env.ATLAS_PUBLIC_KEY && env.DB);
}
async function health(env) {
  let database = "unconfigured";
  if (env.DB) { try { await env.DB.prepare("SELECT 1").first(); database = "d1"; } catch { database = "error"; } }
  const ok = database === "d1" && configured(env);
  return json({ ok, service: "supreme-intelligence", database,
    signing_configured: Boolean(env.SUPREME_SIGNING_PRIVATE_KEY),
    atlas_public_key_configured: Boolean(env.ATLAS_PUBLIC_KEY),
    verification_state: "Atlas-enforced, dual verification in progress", landscape_governance: true }, ok ? 200 : 503);
}
async function mission(req, env) {
  if (!configured(env)) return json({ error: "supreme intelligence not configured" }, 503);
  let body; try { body = await req.json(); } catch { return json({ error: "invalid json" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return json({ error: "json object required" }, 400);
  // Strict types, no coercion: origin=123/credit=123, objects stringified
  // to "[object Object]", and missing credit defaulted to origin all
  // minted false D=0 approvals before. Credit must be explicit.
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const origin = normalizeIdentity(body.origin);
  const credit = normalizeIdentity(body.credit);
  const intent = typeof body.intent === "string" ? body.intent.trim() : "";
  if (!id || id.length > 128 || /[\u0000-\u001f\u007f]/.test(id)
      || origin === null || credit === null
      || !intent || intent.length > 4000)
    return json({ error: "id, origin, explicit credit and intent (<=4000) required as strings" }, 400);
  if (body.observer_possesses !== undefined
      && typeof body.observer_possesses !== "boolean")
    return json({ error: "observer_possesses must be a boolean" }, 400);
  let assessed;
  try {
    assessed = cpcAssessment(origin, credit, body.observer ?? null,
      body.observer_possesses === true);
  } catch { return json({ error: "invalid CPC identity fields" }, 400); }
  const intentHash = await sha256Hex(intent);
  // 1) Atlas verdict must be present, signed by Atlas, and match this mission.
  const atlasSigned = body.atlas_verdict;
  const atlasOk = await verifyVerdict(env.ATLAS_PUBLIC_KEY, atlasSigned, "atlas");
  if (!atlasOk) { await audit(env, "mission.atlas_signature_rejected", id);
    return json({ error: "atlas verdict signature invalid" }, 401); }
  const ap = atlasSigned.payload;
  const now = Math.floor(Date.now() / 1000);
  // Cross-check every Atlas claim, not just identity fields: verdict must
  // be a known value, Atlas debt/solvency must equal the canonical D/S
  // recomputed here (an "approve" carrying D=1/S=0.5, or D=0 for a
  // credit!=origin mission, is inconsistent evidence), and issued_at
  // must be a finite integer (a string/missing issued_at made the
  // staleness comparison NaN, which is never > 300: stale bypass).
  const atlasDebt = systemicDebt(origin, credit);
  if (ap.mission_id !== id
      || normalizeIdentity(ap.origin) !== origin
      || normalizeIdentity(ap.credit) !== credit
      || ap.intent_sha256 !== intentHash
      || !/^[a-f0-9]{64}$/.test(ap.intent_sha256 || "")
      || (ap.verdict !== "approve" && ap.verdict !== "reject")
      || ap.debt !== atlasDebt
      || ap.solvency !== echoSolvency(atlasDebt)
      || !Number.isInteger(ap.issued_at)
      || Math.abs(now - ap.issued_at) > 300) {
    await audit(env, "mission.atlas_verdict_mismatch", id);
    return json({ error: "atlas verdict does not match mission, kernel math, or is stale" }, 422);
  }
  // 2) Replay protection in Supreme's own database.
  const existing = await env.DB.prepare("SELECT id FROM supreme_missions WHERE id = ?").bind(id).first();
  if (existing) return json({ error: "mission already recorded (replay rejected)" }, 409);
  // 3) Independent CRA check: CPC = {(O,T,E,A) | A = Credit(O) and not
  // Possess(E)}; D=0 iff Credit=Origin and observer does not possess.
  const debt = assessed.debt, solvency = assessed.solvency;
  const verdict = debt === 0 && ap.verdict === "approve" ? "approve" : "reject";
  const signed = await signVerdict(env, {
    signer: "supreme-intelligence", mission_id: id, origin, credit,
    intent_sha256: intentHash, verdict, debt, solvency, issued_at: now,
  });
  await env.DB.prepare(
    `INSERT INTO supreme_missions (id, origin, credit, intent, intent_sha256, cra_debt, cra_solvency, verdict, atlas_verdict, supreme_verdict)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, origin, credit, intent, intentHash, debt, solvency, verdict,
      JSON.stringify(atlasSigned), JSON.stringify(signed)).run();
  await audit(env, "mission." + verdict, id + " D=" + debt + " S=" + solvency);
  return json({ mission: { id, verdict, cra: { debt, solvency } }, supreme_verdict: signed },
    verdict === "approve" ? 201 : 422);
}
function authed(req, env) {
  if (!env.SUPREME_API_TOKEN || env.SUPREME_API_TOKEN.length < 32) return 503;
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  return token && timingSafeEqual(token, env.SUPREME_API_TOKEN) ? 0 : 401;
}
async function qpsPriority(req, env) {
  const a = authed(req, env); if (a) return json({ error: a === 503 ? "api token not configured" : "unauthorized" }, a);
  let body; try { body = await req.json(); } catch { return json({ error: "invalid json" }, 400); }
  try {
    if (Array.isArray(body?.items)) {
      const ranked = rankQpsReviews(body.items);
      await audit(env, "qps.rank", "n=" + ranked.length);
      return json({
        purpose: "REVIEW_PRIORITY_ONLY",
        authorizes_transaction: false,
        certifies_truth: false,
        asserts_asset_ownership: false,
        ranked,
      });
    }
    const scored = evaluateQps(body);
    await audit(env, "qps.priority", "Q=" + scored.Q);
    return json(scored);
  } catch (e) {
    if (e && e.code === "QPS_DOMAIN") return json({ error: e.message }, 400);
    throw e;
  }
}
async function getMission(req, env, id) {
  const a = authed(req, env); if (a) return json({ error: a === 503 ? "api token not configured" : "unauthorized" }, a);
  const row = await env.DB.prepare("SELECT * FROM supreme_missions WHERE id = ?").bind(id).first();
  if (!row) return json({ error: "not found" }, 404);
  return json({ mission: row });
}
// Audit-chain verification + backup/export (token-gated).
async function auditVerify(req, env) {
  const a = authed(req, env); if (a) return json({ error: "unauthorized" }, a);
  const r = await env.DB.prepare(
    "SELECT seq, prev_hash, entry_hash, action, detail FROM supreme_audit ORDER BY seq ASC LIMIT 10000").all();
  const rows = r.results || []; let prev = "GENESIS", firstBad = null;
  for (const row of rows) {
    const expect = await sha256Hex(prev + "|" + row.action + "|" + (row.detail || ""));
    if (row.prev_hash !== prev || row.entry_hash !== expect) { firstBad = row.seq; break; }
    prev = row.entry_hash;
  }
  return json({ ok: firstBad === null, checked: firstBad === null ? rows.length : rows.findIndex((x) => x.seq === firstBad),
    total_returned: rows.length, first_bad_seq: firstBad, head_hash: firstBad === null ? prev : null,
    truncated: rows.length >= 10000 });
}
async function exportAll(req, env) {
  const a = authed(req, env); if (a) return json({ error: "unauthorized" }, a);
  const data = {};
  for (const t of ["supreme_missions", "supreme_audit"]) {
    try { const r = await env.DB.prepare(`SELECT * FROM ${t} ORDER BY rowid ASC LIMIT 10000`).all(); data[t] = r.results || []; }
    catch { data[t] = []; }
  }
  await audit(env, "admin.export", "tables=supreme_missions,supreme_audit");
  return json({ exported_at: new Date().toISOString(), service: "supreme-intelligence",
    counts: { supreme_missions: data.supreme_missions.length, supreme_audit: data.supreme_audit.length }, data },
    200, { "Content-Disposition": "attachment; filename=\"supreme-export.json\"" });
}

// Entire-landscape posture from this runtime's own records: aggregate
// counts only (missions approved/rejected, audit entries). No mission
// intents, origins, or identifiers are published.
async function landscapeStatus(env) {
  const count = async (sql) => {
    try { const r = await env.DB.prepare(sql).first(); return r ? Number(r.n || 0) : 0; }
    catch { return 0; }
  };
  const [missions, approved, rejected, auditTotal] = await Promise.all([
    count("SELECT COUNT(*) AS n FROM supreme_missions"),
    count("SELECT COUNT(*) AS n FROM supreme_missions WHERE verdict = 'approve'"),
    count("SELECT COUNT(*) AS n FROM supreme_missions WHERE verdict = 'reject'"),
    count("SELECT COUNT(*) AS n FROM supreme_audit"),
  ]);
  return json({ service: "supreme-intelligence", landscape_governance: true,
    coverage: ["dual_runtime_mesh", "external_agents", "bots",
      "proxies_and_proxy_metrics", "attribution_claims"],
    counts: { missions, approved, rejected, audit_entries: auditTotal },
    posture: rejected > 0 ? "elevated" : "normal",
    verification_state: "Atlas-enforced, dual verification in progress",
    note: "Aggregate counts only; no intents, origins, or identifiers." });
}

async function handleRequest(req, env) {
  const url = new URL(req.url);
  let path = url.pathname;
  if (path === "/supreme") path = "/";
  else if (path.startsWith("/supreme/")) path = path.slice("/supreme".length);
  const isMission = req.method === "POST" && path === "/mission";
  if (req.method === "HEAD") {
    const res = await handleRequest(new Request(req.url, { method: "GET", headers: req.headers }), env);
    return new Response(null, { status: res.status, headers: res.headers });
  }
  if (rateLimit(req, isMission ? "mission" : "read", isMission ? 60 : 300))
    return json({ error: "power escalation: rate limit — more governance power applied, platform does not slow down" }, 429, { "Retry-After": "60" });
  if (Number(req.headers.get("Content-Length") || 0) > 65536)
    return json({ error: "request body too large" }, 413);
  if (req.method === "GET" && (path === "/" || path === "/health")) return health(env);
  if (req.method === "GET" && path === "/landscape/status") return landscapeStatus(env);
  if (req.method === "GET" && path === "/status")
    return json({ service: "supreme-intelligence", mesh: "atlas<->supreme-intelligence",
      signed_verdicts: true, algorithm: "Ed25519", configured: configured(env),
      kernel: "CPC = {(O,T,E,A) | A = Credit(O) and not Possess(E)}; D=0 iff Credit=Origin else D=1; S=1/(D+1) (C=1)",
      qps: "Q = (1-D)*(alpha*P + beta*G + gamma*R); review priority only",
      verification_state: "Atlas-enforced, dual verification in progress" });
  if (isMission) return mission(req, env);
  if (req.method === "POST" && path === "/qps/priority") return qpsPriority(req, env);
  if (req.method === "GET" && path === "/audit/verify") return auditVerify(req, env);
  if (req.method === "GET" && path === "/export") return exportAll(req, env);
  const m = path.match(/^\/missions\/([^/]+)$/);
  if (m && req.method === "GET") return getMission(req, env, safeDecode(m[1]));
  return json({ error: "not found" }, 404);
}
// Named kernel exports for invariant tests; the Worker handler is default.
export { normalizeIdentity, systemicDebt, echoSolvency, cpcAssessment, evaluateQps, rankQpsReviews };
export default { async fetch(req, env) {
  try { return await handleRequest(req, env); }
  catch (e) {
    if (e instanceof URIError) return json({ error: "malformed request path" }, 400);
    return json({ error: "internal error" }, 500);
  }
} };
