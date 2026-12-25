import test from "node:test";
import assert from "node:assert/strict";
import worker, { evaluateQps, systemicDebt } from "../supreme/worker.js";
import { qPriority } from "../supreme/qps.js";

const TOKEN = "supreme_test_token_32chars_minimum_0001";

function env(overrides = {}) {
  return {
    SUPREME_API_TOKEN: TOKEN,
    DB: {
      prepare() {
        return {
          bind() { return this; },
          async first() { return null; },
          async run() { return {}; },
          async all() { return { results: [] }; },
        };
      },
    },
    ...overrides,
  };
}

test("QPS functional matches the candidate algebra and stays in range", () => {
  assert.equal(qPriority(1, 1, 1, 1), 0);
  const q = qPriority(0, 1, 1, 1);
  assert.equal(q, 1);
  const scored = evaluateQps({ D: 0.25, P: 0.5, G: 0.75, R: 1 });
  assert.equal(scored.purpose, "REVIEW_PRIORITY_ONLY");
  assert.equal(scored.authorizes_transaction, false);
  assert.equal(scored.certifies_truth, false);
  assert.equal(scored.asserts_asset_ownership, false);
});

test("QPS priority endpoint is auth-gated and does not emit a mission verdict", async () => {
  const unauth = await worker.fetch(new Request("https://supreme.example/qps/priority", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ D: 0, P: 1, G: 1, R: 1 }),
  }), env());
  assert.equal(unauth.status, 401);

  const res = await worker.fetch(new Request("https://supreme.example/qps/priority", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ D: 0.2, P: 0.4, G: 0.6, R: 0.8 }),
  }), env());
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.purpose, "REVIEW_PRIORITY_ONLY");
  assert.equal(body.verdict, undefined);
  assert.equal(body.authorizes_transaction, false);
  assert.ok(body.Q >= 0 && body.Q <= 1);
});

test("QPS domain errors fail closed and CPC debt remains independent of Q", async () => {
  const res = await worker.fetch(new Request("https://supreme.example/qps/priority", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ D: 2, P: 0, G: 0, R: 0 }),
  }), env());
  assert.equal(res.status, 400);
  assert.equal(systemicDebt("origin", "origin"), 0);
  assert.equal(systemicDebt("origin", "other"), 1);
});

test("mission authorization path is unchanged by QPS scoring", async () => {
  const res = await worker.fetch(new Request("https://supreme.example/mission", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "m1", origin: "a", credit: "a", intent: "review" }),
  }), env({
    SUPREME_SIGNING_PRIVATE_KEY: "",
    ATLAS_PUBLIC_KEY: "",
  }));
  assert.equal(res.status, 503);
});
