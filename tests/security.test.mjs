import test from "node:test";
import assert from "node:assert/strict";
import {
  enforceHttps,
  makeSignedWebhookHeader,
  redactSecrets,
  safeLog,
  signCapabilityToken,
  timingSafeEqual,
  verifyBearerToken,
  verifyCapabilityToken,
  verifyWebhookSignature,
} from "../atlas/security.js";
import atlasWorker from "../atlas/worker.js";
import webhookWorker from "../workers/stripe-webhook/worker.js";

const PRIMARY_TOKEN = "qps_test_primary_token_32chars_minimum_0001";
const PREVIOUS_TOKEN = "qps_test_previous_token_32chars_minimum_0002";
const PRIMARY_WHSEC = "whsec_test_primary_signing_secret_0001";
const PREVIOUS_WHSEC = "whsec_test_previous_signing_secret_0002";
const CAP_PRIMARY = "qps_cap_signing_secret_primary_32chars_0001";
const CAP_PREVIOUS = "qps_cap_signing_secret_previous_32chars_0002";

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

test("timingSafeEqual handles equal, unequal, and differing lengths", () => {
  assert.equal(timingSafeEqual("abc123", "abc123"), true);
  assert.equal(timingSafeEqual("abc123", "abc124"), false);
  assert.equal(timingSafeEqual("abc123", "abc1234"), false);
  assert.equal(timingSafeEqual("", ""), true);
});

test("enforceHttps fails closed on HTTP in production and allows local dev only in development/test", () => {
  const httpReq = new Request("http://api.quickprompt.solutions/api/admin/outcomes");
  const httpsReq = new Request("https://api.quickprompt.solutions/api/admin/outcomes");
  const downgradedReq = new Request("https://api.quickprompt.solutions/api/admin/outcomes", {
    headers: { "x-forwarded-proto": "http" },
  });
  const localDevReq = new Request("http://localhost:8787/api/admin/outcomes");

  assert.equal(enforceHttps(httpReq, { APP_ENV: "production" }).ok, false);
  assert.equal(enforceHttps(httpReq, {}).status, 403);
  assert.equal(enforceHttps(downgradedReq, { APP_ENV: "production" }).ok, false);
  assert.equal(enforceHttps(httpsReq, { APP_ENV: "production" }).ok, true);
  assert.equal(enforceHttps(localDevReq, { APP_ENV: "production" }).ok, false);
  assert.equal(enforceHttps(localDevReq, { APP_ENV: "test" }).ok, true);
});

test("verifyBearerToken fails closed when unconfigured and supports PRIMARY + PREVIOUS overlap rotation", () => {
  const reqPrimary = new Request("https://api.quickprompt.solutions/api/bots", {
    headers: { Authorization: `Bearer ${PRIMARY_TOKEN}` },
  });
  const reqPrev = new Request("https://api.quickprompt.solutions/api/bots", {
    headers: { Authorization: `Bearer ${PREVIOUS_TOKEN}` },
  });
  const reqBad = new Request("https://api.quickprompt.solutions/api/bots", {
    headers: { Authorization: "Bearer wrong_token_value_32chars_minimum_9999" },
  });

  // Unconfigured -> 503
  assert.equal(
    verifyBearerToken(reqPrimary, {}, { primaryKey: "API_TOKEN", previousKey: "API_TOKEN_PREVIOUS" }).status,
    503
  );
  // Short secret -> 503
  assert.equal(
    verifyBearerToken(reqPrimary, { API_TOKEN: "too-short" }, { primaryKey: "API_TOKEN" }).status,
    503
  );

  // Overlap window: both PRIMARY and PREVIOUS pass
  const envOverlap = { API_TOKEN: PRIMARY_TOKEN, API_TOKEN_PREVIOUS: PREVIOUS_TOKEN };
  const ok1 = verifyBearerToken(reqPrimary, envOverlap, {
    primaryKey: "API_TOKEN",
    previousKey: "API_TOKEN_PREVIOUS",
  });
  assert.equal(ok1.ok, true);
  assert.equal(ok1.slot, "primary");
  assert.equal(ok1.rotated, false);

  const ok2 = verifyBearerToken(reqPrev, envOverlap, {
    primaryKey: "API_TOKEN",
    previousKey: "API_TOKEN_PREVIOUS",
  });
  assert.equal(ok2.ok, true);
  assert.equal(ok2.slot, "previous");
  assert.equal(ok2.rotated, true);

  // Invalid token -> 401
  assert.equal(
    verifyBearerToken(reqBad, envOverlap, { primaryKey: "API_TOKEN", previousKey: "API_TOKEN_PREVIOUS" }).status,
    401
  );

  // After drain/revocation (PREVIOUS removed) -> old token fails 401
  assert.equal(
    verifyBearerToken(reqPrev, { API_TOKEN: PRIMARY_TOKEN }, { primaryKey: "API_TOKEN", previousKey: "API_TOKEN_PREVIOUS" }).status,
    401
  );
});

test("verifyWebhookSignature enforces HTTPS, overlap rotation, multi-v1, replay tolerance, and endpoint binding", async () => {
  const now = 1766180000;
  const body = JSON.stringify({ id: "evt_1", type: "checkout.session.completed", created: now });
  const envOverlap = {
    STRIPE_WEBHOOK_SECRET: PRIMARY_WHSEC,
    STRIPE_WEBHOOK_SECRET_PREVIOUS: PREVIOUS_WHSEC,
  };

  // Missing secret -> 503
  const reqNoSecret = new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": await makeSignedWebhookHeader(body, PRIMARY_WHSEC, now) },
  });
  const resNoSecret = await verifyWebhookSignature({
    req: reqNoSecret,
    env: {},
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resNoSecret.status, 503);

  // Primary valid -> ok
  const resPrimary = await verifyWebhookSignature({
    req: reqNoSecret,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resPrimary.ok, true);
  assert.equal(resPrimary.slot, "primary");

  // Previous valid during overlap -> ok (rotated: true)
  const prevSig = await makeSignedWebhookHeader(body, PREVIOUS_WHSEC, now);
  const reqPrev = new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": prevSig },
  });
  const resPrev = await verifyWebhookSignature({
    req: reqPrev,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resPrev.ok, true);
  assert.equal(resPrev.slot, "previous");
  assert.equal(resPrev.rotated, true);

  // Multi-v1 header where FIRST v1 is valid and SECOND v1 is bogus (regression for Object.fromEntries bug)
  const multiV1Header = `${prevSig},v1=${"0".repeat(64)}`;
  const reqMultiV1 = new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": multiV1Header },
  });
  const resMultiV1 = await verifyWebhookSignature({
    req: reqMultiV1,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resMultiV1.ok, true);

  // Non-numeric t=NaN fails closed (regression for Number("abc") -> NaN bypass)
  const reqNan = new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": `t=notanumber,v1=${"a".repeat(64)}` },
  });
  const resNan = await verifyWebhookSignature({
    req: reqNan,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resNan.ok, false);
  assert.equal(resNan.status, 401);

  // Stale timestamp (>300s) -> 401
  const staleSig = await makeSignedWebhookHeader(body, PRIMARY_WHSEC, now - 301);
  const reqStale = new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": staleSig },
  });
  const resStale = await verifyWebhookSignature({
    req: reqStale,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resStale.ok, false);
  assert.equal(resStale.status, 401);

  // Non-HTTPS -> 403
  const reqHttp = new Request("http://api.quickprompt.solutions/api/webhooks/stripe", {
    method: "POST",
    headers: { "Stripe-Signature": prevSig },
  });
  const resHttp = await verifyWebhookSignature({
    req: reqHttp,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resHttp.ok, false);
  assert.equal(resHttp.status, 403);

  // Wrong endpoint path -> 403
  const reqWrongPath = new Request("https://api.quickprompt.solutions/api/other", {
    method: "POST",
    headers: { "Stripe-Signature": prevSig },
  });
  const resWrongPath = await verifyWebhookSignature({
    req: reqWrongPath,
    env: envOverlap,
    rawBody: body,
    expectedPaths: ["/api/webhooks/stripe"],
    nowSec: now,
  });
  assert.equal(resWrongPath.ok, false);
  assert.equal(resWrongPath.status, 403);
});

test("verifyCapabilityToken enforces overlap rotation, scope, audience, expiry, jti revocation, and version cutoff", async () => {
  const now = 1766180000;
  const env = {
    CAP_TOKEN_SECRET: CAP_PRIMARY,
    CAP_TOKEN_SECRET_PREVIOUS: CAP_PREVIOUS,
    CAP_TOKEN_REVOKED_IDS: "jti_revoked_1",
    CAP_TOKEN_MIN_VERSION: "2",
  };

  const primaryTok = await signCapabilityToken(
    { sub: "srm-worker", jti: "jti_ok_1", aud: "atlas", scopes: ["settlement:read"], ver: 2, exp: now + 600 },
    CAP_PRIMARY
  );
  const prevTok = await signCapabilityToken(
    { sub: "srm-worker", jti: "jti_ok_2", aud: "atlas", scopes: ["settlement:read"], ver: 2, exp: now + 600 },
    CAP_PREVIOUS
  );
  const expiredTok = await signCapabilityToken(
    { sub: "srm-worker", jti: "jti_exp", aud: "atlas", scopes: ["settlement:read"], ver: 2, exp: now - 10 },
    CAP_PRIMARY
  );
  const revokedJtiTok = await signCapabilityToken(
    { sub: "srm-worker", jti: "jti_revoked_1", aud: "atlas", scopes: ["settlement:read"], ver: 2, exp: now + 600 },
    CAP_PRIMARY
  );
  const oldVerTok = await signCapabilityToken(
    { sub: "srm-worker", jti: "jti_old_ver", aud: "atlas", scopes: ["settlement:read"], ver: 1, exp: now + 600 },
    CAP_PRIMARY
  );

  const mkReq = (tok) =>
    new Request("https://api.quickprompt.solutions/api/internal/sync", {
      headers: { "X-QPS-Cap-Token": tok },
    });

  // Unconfigured fails closed 503
  assert.equal((await verifyCapabilityToken(mkReq(primaryTok), {}, { nowSec: now })).status, 503);

  // Valid primary & previous pass
  const r1 = await verifyCapabilityToken(mkReq(primaryTok), env, {
    requiredScope: "settlement:read",
    expectedAudience: "atlas",
    nowSec: now,
  });
  assert.equal(r1.ok, true);
  assert.equal(r1.slot, "primary");

  const r2 = await verifyCapabilityToken(mkReq(prevTok), env, {
    requiredScope: "settlement:read",
    expectedAudience: "atlas",
    nowSec: now,
  });
  assert.equal(r2.ok, true);
  assert.equal(r2.slot, "previous");

  // Wrong scope -> 403, wrong audience -> 403
  assert.equal(
    (await verifyCapabilityToken(mkReq(primaryTok), env, { requiredScope: "admin:write", nowSec: now })).status,
    403
  );
  assert.equal(
    (await verifyCapabilityToken(mkReq(primaryTok), env, { expectedAudience: "supreme", nowSec: now })).status,
    403
  );

  // Expired / revoked jti / old version -> 401
  assert.equal((await verifyCapabilityToken(mkReq(expiredTok), env, { nowSec: now })).status, 401);
  assert.equal((await verifyCapabilityToken(mkReq(revokedJtiTok), env, { nowSec: now })).status, 401);
  assert.equal((await verifyCapabilityToken(mkReq(oldVerTok), env, { nowSec: now })).status, 401);
});

test("safeLog and redactSecrets emit zero secret, token, or signature material", () => {
  const captured = [];
  const sink = { warn: (line) => captured.push(line) };
  safeLog(
    "warn",
    "webhook auth failed Bearer super_secret_token_999",
    {
      authorization: "Bearer should_never_appear",
      "stripe-signature": "t=1766180000,v1=deadbeefdeadbeefdeadbeefdeadbeef",
      "x-finicity-signature": "abcdef1234567890",
      "x-api-key": "sk_" + "live_0000000000000000000000",
      nested: {
        webhook_secret: "whsec_should_never_appear_12345",
        note: "leaked whsec_inline_secret_67890 and " + "sk_" + "live_inline_99999",
      },
    },
    sink
  );

  assert.equal(captured.length, 1);
  const out = captured[0];
  for (const forbidden of [
    "super_secret_token_999",
    "should_never_appear",
    "deadbeefdeadbeef",
    "abcdef1234567890",
    "sk_" + "live_0000000000000000000000",
    "whsec_should_never_appear_12345",
    "whsec_inline_secret_67890",
    "sk_" + "live_inline_99999",
  ]) {
    assert.equal(out.includes(forbidden), false, `log leaked forbidden string: ${forbidden}`);
  }
  assert.equal(redactSecrets({ token: "abc" }).token, "[redacted]");
});

test("standalone stripe-webhook worker enforces HTTPS and overlap rotation on webhook + pull token", async () => {
  const store = new Map();
  const mockKv = {
    async put(k, v) { store.set(k, v); },
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async list() { return { keys: [...store.keys()].map((name) => ({ name })), list_complete: true }; },
  };
  const primaryPullHash = await sha256Hex(PRIMARY_TOKEN);
  const prevPullHash = await sha256Hex(PREVIOUS_TOKEN);
  const env = {
    EVENTS: mockKv,
    STRIPE_WEBHOOK_SECRET: PRIMARY_WHSEC,
    STRIPE_WEBHOOK_SECRET_PREVIOUS: PREVIOUS_WHSEC,
    PULL_TOKEN_SHA256: primaryPullHash,
    PULL_TOKEN_SHA256_PREVIOUS: prevPullHash,
  };

  const now = Math.floor(Date.now() / 1000);
  const body = JSON.stringify({ id: "evt_standalone_1", created: now, type: "checkout.session.completed" });
  const prevSig = await makeSignedWebhookHeader(body, PREVIOUS_WHSEC, now);

  // HTTP rejected 403
  const httpRes = await webhookWorker.fetch(
    new Request("http://quickprompt-stripe-webhook.swervincurvin.workers.dev/webhook/stripe", {
      method: "POST",
      headers: { "stripe-signature": prevSig },
      body,
    }),
    env
  );
  assert.equal(httpRes.status, 403);

  // HTTPS with PREVIOUS webhook secret succeeds 200
  const okWh = await webhookWorker.fetch(
    new Request("https://quickprompt-stripe-webhook.swervincurvin.workers.dev/webhook/stripe", {
      method: "POST",
      headers: { "stripe-signature": prevSig },
      body,
    }),
    env
  );
  assert.equal(okWh.status, 200);

  // GET /events with PREVIOUS pull token succeeds 200
  const okPullPrev = await webhookWorker.fetch(
    new Request("https://quickprompt-stripe-webhook.swervincurvin.workers.dev/events", {
      headers: { Authorization: `Bearer ${PREVIOUS_TOKEN}` },
    }),
    env
  );
  assert.equal(okPullPrev.status, 200);

  // GET /events with invalid pull token fails 401
  const badPull = await webhookWorker.fetch(
    new Request("https://quickprompt-stripe-webhook.swervincurvin.workers.dev/events", {
      headers: { Authorization: "Bearer invalid_pull_token" },
    }),
    env
  );
  assert.equal(badPull.status, 401);
});

test("atlas worker /api/webhooks/stripe fails closed on HTTP and missing secret", async () => {
  const httpRes = await atlasWorker.fetch(
    new Request("http://api.quickprompt.solutions/api/webhooks/stripe", {
      method: "POST",
      body: "{}",
    }),
    { STRIPE_WEBHOOK_SECRET: PRIMARY_WHSEC }
  );
  assert.equal(httpRes.status, 403);

  const unconfiguredRes = await atlasWorker.fetch(
    new Request("https://api.quickprompt.solutions/api/webhooks/stripe", {
      method: "POST",
      body: "{}",
    }),
    {}
  );
  assert.equal(unconfiguredRes.status, 503);
});
