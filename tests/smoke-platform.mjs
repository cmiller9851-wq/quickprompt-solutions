// Smoke: real Atlas worker + in-memory SQLite (D1-shaped shim).
// Run: ATLAS_WORKER=/path/to/atlas-worker/worker.js ATLAS_SCHEMA=/path/to/schema.sql node tests/smoke-platform.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
const worker = (await import(process.env.ATLAS_WORKER)).default;
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(process.env.ATLAS_SCHEMA, "utf8"));
const DB = { prepare(sql) { return { _a: [], bind(...a) { this._a = a; return this; },
  async first() { return db.prepare(sql).get(...this._a) || null; },
  async all() { return { results: db.prepare(sql).all(...this._a) }; },
  async run() { const r = db.prepare(sql).run(...this._a); return { success: true, meta: { changes: Number(r.changes) } }; } }; } };
const env = { DB, APP_ENV: "test", API_TOKEN: "t".repeat(40), ADMIN_TOKEN: "a".repeat(40) };
let pass = 0, fail = 0;
const check = (n, c) => { c ? pass++ : fail++; console.log(c ? "PASS" : "FAIL", n); };
const req = (p, o = {}) => new Request("https://api.quickprompt.solutions" + p, {
  method: o.method || "GET",
  headers: { "Content-Type": "application/json", Origin: "https://quickprompt.solutions", ...(o.headers || {}) },
  body: o.body ? JSON.stringify(o.body) : undefined });
const auth = t => ({ Authorization: "Bearer " + t });
const cfg = await (await worker.fetch(req("/api/auth/signup/config"), env)).json();
check("signup config versions", Boolean(cfg.terms_version && cfg.privacy_version));
async function signup(email, username) {
  const r = await worker.fetch(req("/api/auth/register", { method: "POST", body: {
    signup_version: 2, first_name: "Smoke", last_name: "Tester", username, email,
    birth_day: 1, birth_month: 1, birth_year: 1990,
    password: "Correct-Horse-42-Battery", password_confirm: "Correct-Horse-42-Battery",
    terms_accepted: true, privacy_accepted: true,
    terms_version: cfg.terms_version, privacy_version: cfg.privacy_version } }), env);
  return { status: r.status, body: await r.json() };
}
const a = await signup("smoke-a@example.com", "smoke_a");
const b = await signup("smoke-b@example.com", "smoke_b");
check("sign up A+B 201 + session", a.status === 201 && b.status === 201 && Boolean(a.body.session_token));
const A = a.body.session_token, B = b.body.session_token;
let r = await worker.fetch(req("/api/me/profile", { method: "PATCH", headers: auth(A),
  body: { display_name: "Smoke A", bio: "Hybrid tester", website_url: "https://quickprompt.solutions" } }), env);
check("edit profile", r.status === 200 && (await r.json()).profile.bio === "Hybrid tester");
r = await worker.fetch(req("/api/posts", { method: "POST", headers: auth(A), body: { body: "Hybrid smoke post" } }), env);
const post = (await r.json()).post;
check("create post 201", r.status === 201 && Boolean(post.id));
await worker.fetch(req("/api/users/" + a.body.user.id + "/follow", { method: "POST", headers: auth(B) }), env);
r = await worker.fetch(req("/api/feed", { headers: auth(B) }), env);
check("feed shows followed post", (await r.json()).posts.some(p => p.id === post.id));
r = await worker.fetch(req("/api/posts/" + post.id + "/comments", { method: "POST", headers: auth(B), body: { body: "Reply smoke" } }), env);
check("reply 201", r.status === 201);
r = await worker.fetch(req("/api/posts/" + post.id + "/comments", { headers: auth(B) }), env);
check("reply persisted", (await r.json()).comments.length === 1);
r = await worker.fetch(req("/api/posts/" + post.id + "/like", { method: "POST", headers: auth(B) }), env);
check("like 201", r.status === 201);
r = await worker.fetch(req("/api/notifications", { headers: auth(A) }), env);
check("notifications real DB events", (await r.json()).notifications.length >= 1);
r = await worker.fetch(req("/api/auth/logout", { method: "POST", headers: auth(A) }), env);
check("log out", r.status === 200);
r = await worker.fetch(req("/api/auth/me", { headers: auth(A) }), env);
check("me after logout 401", r.status === 401);
r = await worker.fetch(req("/api/auth/login", { method: "POST",
  body: { identifier: "@smoke_a", password: "Correct-Horse-42-Battery" } }), env);
const login = await r.json();
check("log back in", r.status === 200 && Boolean(login.session_token));
r = await worker.fetch(req("/api/feed", { headers: auth(login.session_token) }), env);
const feed = await r.json();
check("persistence: own post + like count after relogin",
  feed.posts.some(p => p.id === post.id && p.like_count === 1 && p.comment_count === 1));
r = await worker.fetch(req("/api/users/smoke_a", { headers: auth(login.session_token) }), env);
check("profile by handle + counts", (await r.json()).user.posts === 1);
r = await worker.fetch(req("/api/auth/delete-account", { method: "POST", headers: auth(login.session_token),
  body: { password: "Correct-Horse-42-Battery", confirm: "DELETE" } }), env);
check("account deletion", r.status === 200 && (await r.json()).deleted === true);
r = await worker.fetch(req("/api/auth/login", { method: "POST",
  body: { identifier: "@smoke_a", password: "Correct-Horse-42-Battery" } }), env);
check("deleted account cannot log in", r.status === 401);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
