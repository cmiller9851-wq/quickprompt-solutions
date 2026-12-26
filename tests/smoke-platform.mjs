// Smoke: real Atlas worker + in-memory SQLite (D1-shaped shim).
// Run: ATLAS_WORKER=/path/to/atlas-worker/worker.js ATLAS_SCHEMA=/path/to/schema.sql node tests/smoke-platform.mjs
import {worker,env,db} from "./social-fixture.mjs";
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
const read=async path=> (await worker.fetch(req(path,{headers:auth(B)}),env)).json();
const author=a.body.user.id, viewer=b.body.user.id;
const visible=async expected=>{
 for(const path of ["/api/feed","/api/trending","/api/search?q=smoke","/api/for-you?R=10&H=0&N=0"]){
  const data=await read(path);
  check(path+" eligible="+expected,data.posts?.some(p=>p.id===post.id)===expected);
 }
};
await visible(true);
db.prepare("INSERT INTO blocks(blocker_id,blocked_id) VALUES (?,?)").run(author,viewer);
await visible(false);
db.exec("DELETE FROM blocks");
db.prepare("UPDATE posts SET group_id='hidden' WHERE id=?").run(post.id);
await visible(false);
check("nonexistent group excluded from discovery",(await read("/api/public/trending")).posts.length===0);
db.exec("UPDATE posts SET group_id=NULL");
db.prepare("INSERT INTO labels(id,target_type,target_id,label,applied_by) VALUES ('h','post',?,'hold','test')").run(post.id);
await visible(false);
db.exec("DELETE FROM labels");
check("case-insensitive duplicate rejected",(await signup("duplicate@example.com","SMOKE_A")).status===409);
check("payout gate",(await worker.fetch(req("/api/connect/checkout",{method:"POST",headers:auth(B)}),env)).status===503);
check("public visibility",(await read("/api/public/trending")).posts.length===1);
db.exec("UPDATE users SET is_teen=1 WHERE username='smoke_a'");
check("teen privacy locked",(await worker.fetch(req("/api/me/control",{method:"PATCH",headers:auth(login.session_token),body:{profile_private:false,dms_from_strangers:true}}),env)).status===403);
check("teen excluded",(await read("/api/public/trending")).posts.length===0);
db.exec("UPDATE users SET is_teen=0");
const send=(path,token,body)=>worker.fetch(req(path,{method:"POST",headers:auth(token),body}),env);
const token=login.session_token;
const creation=(await (await send("/api/creations",token,{kind:"stack",title:"Test",description:"first"})).json()).creation;
const base="/api/creations/"+creation.id;
const contribute=()=>send(base+"/versions",B,{parent:1,text:"Second",consent:true});
check("no remix by default",(await contribute()).status===403);
check("invite collaborator",(await send(base+"/collaborators",token,{user_id:viewer})).status===201);
check("invitation alone insufficient",(await contribute()).status===403);
check("accept",(await send(base+"/collaborators/accept",B,{})).status===200);
check("publish revision",(await contribute()).status===201);
check("stale revision refused",(await contribute()).status===409);
const history=await read(base+"/versions");
check("origin and credit",history.origin.creator_id===author && history.versions[0].credited_to===viewer);
const exported=await (await worker.fetch(req("/api/me/export",{headers:auth(B)}),env)).json();
check("own revision in export",exported.data.stack_versions[0].body==="Second");
const deletion={password:"Correct-Horse-42-Battery",confirm:"DELETE"};
check("wrong password refused",(await send("/api/auth/delete-account",token,{...deletion,password:"bad"})).status===403);
db.exec("CREATE TRIGGER offline BEFORE DELETE ON users BEGIN SELECT RAISE(ABORT,'synthetic failure'); END");
check("storage error reported",(await send("/api/auth/delete-account",token,deletion)).status===503);
check("atomic rollback", (await read(base+"/versions")).versions.length===1);
db.exec("DROP TRIGGER offline");
r = await worker.fetch(req("/api/auth/delete-account", { method: "POST", headers: auth(login.session_token),
  body: { password: "Correct-Horse-42-Battery", confirm: "DELETE" } }), env);
check("account deletion", r.status === 200 && (await r.json()).deleted === true);
r = await worker.fetch(req("/api/auth/login", { method: "POST",
  body: { identifier: "@smoke_a", password: "Correct-Horse-42-Battery" } }), env);
check("deleted account cannot log in", r.status === 401);
check("deleted session revoked",(await worker.fetch(req("/api/auth/me",{headers:auth(token)}),env)).status===401);
check("other user preserved",(await worker.fetch(req("/api/auth/me",{headers:auth(B)}),env)).status===200);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
