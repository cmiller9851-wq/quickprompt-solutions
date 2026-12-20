// QuickPrompt Stripe webhook receiver (Cloudflare Worker, ES module).
// Zero-exposure hardened: HTTPS enforced, fail-closed, overlap rotation for both
// STRIPE_WEBHOOK_SECRET (+ STRIPE_WEBHOOK_SECRET_PREVIOUS) and
// PULL_TOKEN_SHA256 (+ PULL_TOKEN_SHA256_PREVIOUS).
//
// Bindings expected (Cloudflare Worker Secrets / KV — never plaintext in repo):
//   EVENTS                          KV namespace (stores events as evt:<created>:<id>)
//   STRIPE_WEBHOOK_SECRET           primary Stripe signing secret (whsec_...)
//   STRIPE_WEBHOOK_SECRET_PREVIOUS  optional previous signing secret during overlap rotation
//   PULL_TOKEN_SHA256               primary SHA-256 hex of bearer pull token for GET /events
//   PULL_TOKEN_SHA256_PREVIOUS      optional previous SHA-256 hex during overlap rotation

import {
  enforceHttps,
  hexToBytes,
  timingSafeEqualBytes,
  verifyWebhookSignature,
} from "../../atlas/security.js";

const MAX_BODY_BYTES = 1024 * 1024;
const EVENT_LIMIT = 50;
const MAX_LIST_PAGES = 50;
const enc = new TextEncoder();

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "strict-transport-security": "max-age=31536000; includeSubDomains",
      "x-content-type-options": "nosniff",
      ...extra,
    },
  });
}

async function sha256Bytes(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

async function verifyPullToken(request, env) {
  const https = enforceHttps(request, env);
  if (!https.ok) return https;

  const primary = hexToBytes((env.PULL_TOKEN_SHA256 || "").trim());
  if (!primary || primary.length !== 32) {
    return { ok: false, status: 503, error: "pull auth not configured" };
  }
  const candidates = [{ slot: "primary", digest: primary }];
  const prevRaw = (env.PULL_TOKEN_SHA256_PREVIOUS || "").trim();
  if (prevRaw) {
    for (const hex of prevRaw.split(",").map((s) => s.trim()).filter(Boolean)) {
      const d = hexToBytes(hex);
      if (d && d.length === 32) candidates.push({ slot: "previous", digest: d });
    }
  }

  const auth = request.headers.get("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(auth);
  if (!m) return { ok: false, status: 401, error: "unauthorized" };

  const presented = await sha256Bytes(m[1].trim());
  let matchedSlot = null;
  for (const c of candidates) {
    if (timingSafeEqualBytes(presented, c.digest) && matchedSlot === null) {
      matchedSlot = c.slot;
    }
  }
  if (!matchedSlot) return { ok: false, status: 401, error: "unauthorized" };
  return { ok: true, slot: matchedSlot, rotated: matchedSlot === "previous" };
}

async function handleWebhook(request, env) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return json({ error: "payload too large" }, 413);

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) return json({ error: "payload too large" }, 413);

  const sig = await verifyWebhookSignature({
    req: request,
    env,
    rawBody,
    headerName: "stripe-signature",
    primaryKey: "STRIPE_WEBHOOK_SECRET",
    previousKey: "STRIPE_WEBHOOK_SECRET_PREVIOUS",
    expectedPaths: ["/webhook/stripe"],
    toleranceSeconds: 300,
    format: "stripe",
  });
  if (!sig.ok) return json({ error: sig.message, code: sig.code }, sig.status);

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  if (!event || typeof event.id !== "string" || !Number.isInteger(event.created)) {
    return json({ error: "invalid event" }, 400);
  }

  const key = `evt:${String(event.created).padStart(10, "0")}:${event.id}`;
  await env.EVENTS.put(key, rawBody);
  return json({ received: true, key_slot: sig.slot });
}

async function handleEvents(request, env, url) {
  const auth = await verifyPullToken(request, env);
  if (!auth.ok) {
    const headers = auth.status === 401 ? { "www-authenticate": "Bearer" } : {};
    return json({ error: auth.error }, auth.status, headers);
  }

  const sinceParam = url.searchParams.get("since");
  let since = 0;
  if (sinceParam !== null && sinceParam !== "") {
    since = Number(sinceParam);
    if (!Number.isFinite(since) || since < 0) return json({ error: "invalid since" }, 400);
    since = Math.floor(since);
  }

  const keys = [];
  let cursor;
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const res = await env.EVENTS.list({ prefix: "evt:", cursor, limit: 1000 });
    for (const k of res.keys) {
      const created = Number(k.name.split(":")[1]);
      if (created >= since) keys.push(k.name);
    }
    if (res.list_complete) break;
    cursor = res.cursor;
  }

  const newest = keys.slice(-EVENT_LIMIT).reverse();
  const events = [];
  for (const name of newest) {
    const raw = await env.EVENTS.get(name);
    if (raw === null) continue;
    try {
      events.push(JSON.parse(raw));
    } catch {
      // skip corrupt entry
    }
  }
  return json({ count: events.length, events });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/webhook/stripe" && request.method === "POST") {
      return handleWebhook(request, env);
    }
    if (url.pathname === "/events" && request.method === "GET") {
      return handleEvents(request, env, url);
    }
    return json({ error: "not found" }, 404);
  },
};
