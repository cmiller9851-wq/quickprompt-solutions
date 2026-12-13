// Smoke tests for mobile-security-capacitor PR. Run: node tests/smoke.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "../atlas/worker.js";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../atlas/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { return { _args: [], bind(...a) { this._args = a; return this; },
  async first() { return db.prepare(sql).get(...this._args) || null; },
  async all() { return { results: db.prepare(sql).all(...this._args) }; },
  async run() { db.prepare(sql).run(...this._args); return { success: true }; } }; } };
const env = { DB, ADMIN_TOKEN: "t".repeat(40) };
let passed = 0, failed = 0;
const check = (n, c) => { c ? passed++ : failed++; console.log(c ? "PASS" : "FAIL", n); };
const req = (p, o = {}) => new Request("https://api.quickprompt.solutions" + p, {
  method: o.method || "GET",
  headers: { "Content-Type": "application/json", Origin: o.origin || "https://quickprompt.solutions", ...(o.headers || {}) },
  body: o.body ? JSON.stringify(o.body) : undefined });

// Public health is minimal.
let r = await worker.fetch(req("/health"), env);
let d = await r.json();
check("public health {ok:true} only", r.status === 200 && d.ok === true && Object.keys(d).length === 1);
// Detailed health requires admin auth.
r = await worker.fetch(req("/health?detail=1"), env);
check("detail health unauth 401", r.status === 401);
r = await worker.fetch(req("/health?detail=1", { headers: { Authorization: "Bearer " + env.ADMIN_TOKEN } }), env);
d = await r.json();
check("detail health admin 200 with fields", r.status === 200 && d.ok === true && "stripe_enabled" in d);
// CORS: capacitor origins allowlisted, foreign origin never reflected, no credentials for foreign.
r = await worker.fetch(req("/health", { origin: "capacitor://localhost" }), env);
check("cors capacitor origin", r.headers.get("access-control-allow-origin") === "capacitor://localhost"
  && r.headers.get("access-control-allow-credentials") === "true");
r = await worker.fetch(req("/health", { origin: "https://localhost" }), env);
check("cors https localhost origin", r.headers.get("access-control-allow-origin") === "https://localhost");
r = await worker.fetch(req("/health", { origin: "https://evil.example" }), env);
check("cors foreign not reflected, no credentials", !r.headers.get("access-control-allow-origin")
  && !r.headers.get("access-control-allow-credentials"));
// COOP present on Atlas responses.
check("coop same-origin", r.headers.get("cross-origin-opener-policy") === "same-origin");
// Turnstile required flag fails closed when secret missing.
r = await worker.fetch(req("/api/auth/register", { method: "POST",
  body: { email: "a@example.com", password: "long-enough-password", birth_month: 1, birth_year: 1990 } }),
  { ...env, TURNSTILE_REQUIRED: "1" });
check("turnstile required missing secret 403", r.status === 403);
// Site Worker CSP constants carry manifest-src; no script unsafe-inline re-added by mobile CSS.
const site = readFileSync(new URL("../site/worker.js", import.meta.url), "utf8");
check("site CSP manifest-src", (site.match(/manifest-src 'self'/g) || []).length >= 4);
check("site img-src data blob", site.includes("img-src 'self' data: blob:"));
check("site well-known association routes", site.includes("/.well-known/apple-app-site-association")
  && site.includes("/.well-known/assetlinks.json"));
check("site favicon direct serve (no 301)", !/favicon\.ico"[^)]*status: 301/.test(site));
check("mobile css embedded", site.includes("MOBILE_CSS") && site.includes("overflow-wrap: anywhere"));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
