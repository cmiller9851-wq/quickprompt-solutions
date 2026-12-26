// Synthetic local CPU/SQLite regression sample. No remote endpoint.
import {worker,env,db} from "./social-fixture.mjs";
import assert from "node:assert/strict";
const request=(url,opts={})=>worker.fetch(new Request("https://api.quickprompt.solutions"+url,opts),env);
const cfg=await (await request("/api/auth/signup/config")).json();
const password="local-only-synthetic-793";
const account=await request("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
 ...cfg,email:"bench@example.org",username:"bench",password,password_confirm:password,
 terms_accepted:true,privacy_accepted:true,birth_month:2,birth_year:1990})});
assert.equal(account.status,201);
const {session_token}=await account.json();
for(let i=0;i<25;i++){
 db.prepare("INSERT INTO users(id,username,age_verified_13plus) VALUES(?,?,1)").run("u"+i,"user"+i);
 for(let j=0;j<10;j++) db.prepare("INSERT INTO posts(id,body,author_id) VALUES(?,?,?)").run(i+"-"+j,"local test "+j,"u"+i);
}
const samples=[];
for(let batch=0;batch<10;batch++)await Promise.all(Array.from({length:4},async()=>{
 const start=performance.now();
 const r=await request("/api/for-you?limit=10",{headers:{Authorization:"Bearer "+session_token}});
 assert.equal(r.status,200);
 const data=await r.json();
 assert.equal(data.posts.length,10);
 assert.ok(data.posts.every(p=>Number.isFinite(p.score)&&p.reason));
 samples.push(performance.now()-start);
}));
samples.sort((a,b)=>a-b);
console.log("Local SQLite, 250 text posts, 40 requests, concurrency 4, 10 results, p95 ms",samples[37].toFixed(1));
