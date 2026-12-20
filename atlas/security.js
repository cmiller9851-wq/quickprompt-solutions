// QuickPrompt Solutions — Zero-Exposure Security Module (Cloudflare Workers / WebCrypto / Node 20+)
// Policy: vault/OIDC/runtime-binding secrets only; zero hardcoded/logged values;
// per-endpoint HTTPS enforcement; constant-time signature & token verification;
// overlap rotation (PRIMARY + PREVIOUS); fail-closed auth & capability tokens.

const enc = new TextEncoder();
const dec = new TextDecoder();

const SENSITIVE_KEY_RE =
  /(authorization|cookie|set-cookie|api[_-]?key|x-api-key|stripe-signature|x-finicity-signature|x-qps-signature|x-qps-cap-token|secret|token|password|passwd|private[_-]?key|passphrase|credential|seed|mnemonic)/i;

const SECRET_VALUE_PATTERNS = [
  [/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]"],
  [/\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]+/g, "[redacted-stripe-key]"],
  [/\bwhsec_[A-Za-z0-9]+/g, "[redacted-webhook-secret]"],
  [/\bqp_(?:inv|cap)_[A-Za-z0-9._-]+/g, "[redacted-qps-token]"],
  [/\bv1\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{20,}\b/g, "[redacted-cap-token]"],
  [/\bgh[pousr]_[A-Za-z0-9_]+/g, "[redacted-gh-token]"],
  [/\bxai-[A-Za-z0-9_-]+/g, "[redacted-xai-key]"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "[redacted-aws-key]"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[redacted-private-key]"],
  [/\bt=\d+,\s*v1=[0-9a-fA-F]{32,}/g, "t=[redacted],v1=[redacted]"],
];

export function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  return timingSafeEqualBytes(enc.encode(a), enc.encode(b));
}

export function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes) {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

function base64UrlEncode(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str) {
  if (typeof str !== "string" || !/^[A-Za-z0-9_-]+$/.test(str)) return null;
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export function enforceHttps(req, env = {}) {
  const url = new URL(req.url);
  const appEnv = String(env?.APP_ENV || "production").toLowerCase();
  const isLocalHost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const allowLocalHttp = (appEnv === "development" || appEnv === "test") && isLocalHost;

  const forwardedProto = (req.headers.get("x-forwarded-proto") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (forwardedProto && forwardedProto !== "https" && !allowLocalHttp) {
    return {
      ok: false,
      status: 403,
      code: "HTTPS_REQUIRED",
      message: "HTTPS is required for this endpoint",
    };
  }
  if (url.protocol !== "https:" && !allowLocalHttp) {
    return {
      ok: false,
      status: 403,
      code: "HTTPS_REQUIRED",
      message: "HTTPS is required for this endpoint",
    };
  }
  return { ok: true };
}

export function collectRotatedSecrets(env, primaryKey, previousKey = null, { minLength = 16 } = {}) {
  const primary = typeof env?.[primaryKey] === "string" ? env[primaryKey].trim() : "";
  if (!primary || primary.length < minLength) {
    return { ok: false, secrets: [], reason: "primary_secret_unconfigured" };
  }
  const secrets = [{ slot: "primary", value: primary }];
  if (previousKey) {
    const prevRaw = typeof env?.[previousKey] === "string" ? env[previousKey].trim() : "";
    if (prevRaw) {
      for (const candidate of prevRaw.split(",").map((s) => s.trim()).filter(Boolean)) {
        if (candidate.length >= minLength && candidate !== primary) {
          secrets.push({ slot: "previous", value: candidate });
        }
      }
    }
  }
  return { ok: true, secrets };
}

export function verifyBearerToken(
  req,
  env,
  { primaryKey, previousKey = null, minLength = 32, actor = "service:api-token", requireHttps = true }
) {
  if (requireHttps) {
    const https = enforceHttps(req, env);
    if (!https.ok) return https;
  }
  const loaded = collectRotatedSecrets(env, primaryKey, previousKey, { minLength });
  if (!loaded.ok) {
    return {
      ok: false,
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      message: "Authentication secret is not configured",
    };
  }
  const header = req.headers.get("Authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  const presented = match ? match[1].trim() : "";
  if (!presented) {
    return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Unauthorized" };
  }
  let matchedSlot = null;
  for (const entry of loaded.secrets) {
    if (timingSafeEqual(presented, entry.value) && matchedSlot === null) {
      matchedSlot = entry.slot;
    }
  }
  if (!matchedSlot) {
    return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Unauthorized" };
  }
  return { ok: true, actor, slot: matchedSlot, rotated: matchedSlot === "previous" };
}

export function parseTimestampedSignatureHeader(header) {
  if (typeof header !== "string" || !header.trim()) return { timestamp: null, v1: [] };
  let timestamp = null;
  const v1 = [];
  for (const part of header.split(",")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === "t" && timestamp === null) timestamp = v;
    else if (k === "v1" && v) v1.push(v);
  }
  return { timestamp, v1 };
}

async function hmacSha256Bytes(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

export async function verifyWebhookSignature({
  req,
  env,
  rawBody,
  headerName = "Stripe-Signature",
  primaryKey = "STRIPE_WEBHOOK_SECRET",
  previousKey = "STRIPE_WEBHOOK_SECRET_PREVIOUS",
  expectedPaths = null,
  toleranceSeconds = 300,
  format = "stripe",
  minLength = 16,
  requireHttps = true,
  nowSec = Math.floor(Date.now() / 1000),
}) {
  if (requireHttps) {
    const https = enforceHttps(req, env);
    if (!https.ok) return https;
  }
  if (Array.isArray(expectedPaths) && expectedPaths.length > 0) {
    const pathname = new URL(req.url).pathname;
    if (!expectedPaths.includes(pathname)) {
      return { ok: false, status: 403, code: "ENDPOINT_MISMATCH", message: "Webhook endpoint mismatch" };
    }
  }
  const loaded = collectRotatedSecrets(env, primaryKey, previousKey, { minLength });
  if (!loaded.ok) {
    return { ok: false, status: 503, code: "SERVICE_UNAVAILABLE", message: "Webhook secret is not configured" };
  }
  const header = req.headers.get(headerName) || "";
  if (!header.trim()) {
    return { ok: false, status: 401, code: "MISSING_SIGNATURE", message: "Missing webhook signature" };
  }

  if (format === "finicity") {
    const presentedBytes = hexToBytes(header.trim());
    if (!presentedBytes) {
      return { ok: false, status: 401, code: "INVALID_SIGNATURE", message: "Invalid webhook signature" };
    }
    let matchedSlot = null;
    for (const entry of loaded.secrets) {
      const expected = await hmacSha256Bytes(entry.value, rawBody);
      if (timingSafeEqualBytes(presentedBytes, expected) && matchedSlot === null) {
        matchedSlot = entry.slot;
      }
    }
    if (!matchedSlot) {
      return { ok: false, status: 401, code: "INVALID_SIGNATURE", message: "Invalid webhook signature" };
    }
    return { ok: true, slot: matchedSlot, rotated: matchedSlot === "previous" };
  }

  // Stripe / QPS timestamped format: t=<unix_seconds>,v1=<hex_hmac_sha256>[,v1=<hex>...]
  const { timestamp, v1 } = parseTimestampedSignatureHeader(header);
  if (!timestamp || !/^\d+$/.test(timestamp) || v1.length === 0) {
    return { ok: false, status: 401, code: "INVALID_SIGNATURE", message: "Malformed signature header" };
  }
  const tsNum = Number(timestamp);
  if (!Number.isSafeInteger(tsNum) || Math.abs(nowSec - tsNum) > toleranceSeconds) {
    return { ok: false, status: 401, code: "STALE_SIGNATURE", message: "Webhook timestamp outside tolerance" };
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  let matchedSlot = null;
  for (const entry of loaded.secrets) {
    const expected = await hmacSha256Bytes(entry.value, signedPayload);
    for (const candidateHex of v1) {
      const candidateBytes = hexToBytes(candidateHex);
      if (candidateBytes && timingSafeEqualBytes(candidateBytes, expected) && matchedSlot === null) {
        matchedSlot = entry.slot;
      }
    }
  }
  if (!matchedSlot) {
    return { ok: false, status: 401, code: "INVALID_SIGNATURE", message: "Invalid webhook signature" };
  }
  return { ok: true, slot: matchedSlot, rotated: matchedSlot === "previous", timestamp: tsNum };
}

export async function signCapabilityToken(claims, secret) {
  if (typeof secret !== "string" || secret.length < 32) {
    throw new Error("Capability token signing secret must be at least 32 characters");
  }
  const payloadB64 = base64UrlEncode(enc.encode(JSON.stringify(claims)));
  const signingInput = `v1.${payloadB64}`;
  const mac = await hmacSha256Bytes(secret, signingInput);
  return `${signingInput}.${base64UrlEncode(mac)}`;
}

export async function verifyCapabilityToken(
  req,
  env,
  {
    requiredScope = null,
    expectedAudience = null,
    primaryKey = "CAP_TOKEN_SECRET",
    previousKey = "CAP_TOKEN_SECRET_PREVIOUS",
    revokedIdsKey = "CAP_TOKEN_REVOKED_IDS",
    minVersionKey = "CAP_TOKEN_MIN_VERSION",
    requireHttps = true,
    nowSec = Math.floor(Date.now() / 1000),
  } = {}
) {
  if (requireHttps) {
    const https = enforceHttps(req, env);
    if (!https.ok) return https;
  }
  const loaded = collectRotatedSecrets(env, primaryKey, previousKey, { minLength: 32 });
  if (!loaded.ok) {
    return {
      ok: false,
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      message: "Capability token verification is not configured",
    };
  }

  let rawToken = (req.headers.get("X-QPS-Cap-Token") || "").trim();
  if (!rawToken) {
    const auth = req.headers.get("Authorization") || "";
    const m = /^Bearer\s+(.+)$/i.exec(auth);
    if (m) rawToken = m[1].trim();
  }
  if (!rawToken) {
    return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Capability token required" };
  }

  const parts = rawToken.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Invalid capability token format" };
  }
  const [versionTag, payloadB64, sigB64] = parts;
  const sigBytes = base64UrlDecode(sigB64);
  if (!sigBytes) {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Invalid capability token signature" };
  }

  const signingInput = `${versionTag}.${payloadB64}`;
  let matchedSlot = null;
  for (const entry of loaded.secrets) {
    const expected = await hmacSha256Bytes(entry.value, signingInput);
    if (timingSafeEqualBytes(sigBytes, expected) && matchedSlot === null) {
      matchedSlot = entry.slot;
    }
  }
  if (!matchedSlot) {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Invalid capability token signature" };
  }

  const payloadBytes = base64UrlDecode(payloadB64);
  if (!payloadBytes) {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Invalid capability token payload" };
  }
  let claims;
  try {
    claims = JSON.parse(dec.decode(payloadBytes));
  } catch {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Malformed capability token claims" };
  }

  if (!claims || typeof claims !== "object" || typeof claims.sub !== "string" || typeof claims.jti !== "string") {
    return { ok: false, status: 401, code: "INVALID_CAP_TOKEN", message: "Missing required capability claims" };
  }
  if (!Number.isFinite(claims.exp) || nowSec >= claims.exp) {
    return { ok: false, status: 401, code: "CAP_TOKEN_EXPIRED", message: "Capability token expired" };
  }
  if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || nowSec < claims.nbf)) {
    return { ok: false, status: 401, code: "CAP_TOKEN_NOT_ACTIVE", message: "Capability token not yet active" };
  }

  const minVersion = Number(env?.[minVersionKey] || 1);
  const tokenVer = Number(claims.ver ?? 1);
  if (!Number.isFinite(tokenVer) || tokenVer < minVersion) {
    return { ok: false, status: 401, code: "CAP_TOKEN_REVOKED", message: "Capability token version revoked" };
  }

  const revokedSet = new Set(
    String(env?.[revokedIdsKey] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  if (revokedSet.has(claims.jti)) {
    return { ok: false, status: 401, code: "CAP_TOKEN_REVOKED", message: "Capability token revoked" };
  }

  if (expectedAudience && claims.aud !== expectedAudience) {
    return { ok: false, status: 403, code: "FORBIDDEN_AUDIENCE", message: "Capability token audience mismatch" };
  }
  const scopes = Array.isArray(claims.scopes) ? claims.scopes : [];
  if (requiredScope && !scopes.includes(requiredScope)) {
    return { ok: false, status: 403, code: "FORBIDDEN_SCOPE", message: "Insufficient capability scope" };
  }

  return {
    ok: true,
    actor: `cap:${claims.sub}`,
    jti: claims.jti,
    scopes,
    aud: claims.aud || null,
    slot: matchedSlot,
    rotated: matchedSlot === "previous",
  };
}

export function redactSecretText(value) {
  let out = String(value ?? "");
  for (const [pattern, replacement] of SECRET_VALUE_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function redactSecrets(value, depth = 0) {
  if (depth > 8) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return redactSecretText(value);
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => redactSecrets(item, depth + 1));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      out[k] = "[redacted]";
    } else {
      out[k] = redactSecrets(v, depth + 1);
    }
  }
  return out;
}

export function safeLog(level, event, fields = {}, sink = console) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event: redactSecretText(event),
    ...redactSecrets(fields),
  };
  const line = JSON.stringify(entry);
  if (typeof sink?.[level] === "function") sink[level](line);
  else if (typeof sink?.log === "function") sink.log(line);
  return line;
}

export async function makeSignedWebhookHeader(rawBody, secret, timestamp = Math.floor(Date.now() / 1000)) {
  const mac = await hmacSha256Bytes(secret, `${timestamp}.${rawBody}`);
  return `t=${timestamp},v1=${bytesToHex(mac)}`;
}
