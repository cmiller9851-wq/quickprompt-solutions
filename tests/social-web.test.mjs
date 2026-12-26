import { test } from "node:test";
import assert from "node:assert/strict";
import site from "../site/worker.js";
import {rankSignals} from "../atlas/worker.js";
const page=path=>site.fetch(new Request("https://quickprompt.solutions"+path),{});
test("bounded deterministic score and equal signals",()=>{
 for(const x of [-Infinity,-1,0,.5,1,1e300,Infinity,NaN]){
  const input=Object.fromEntries([..."RFQDCHN"].map(k=>[k,x]));
  const a=rankSignals(input,input);
  assert.ok(Number.isFinite(a.score)&&Math.abs(a.score)<=1);
  assert.deepEqual(a,rankSignals({...input,author:"unseen"},input));
 }
 assert.equal(rankSignals({R:1,F:1,Q:1,D:1,C:1,H:0,N:0},{H:0,N:0}).score,1);
 assert.equal(rankSignals({H:1,N:1},{R:0,F:0,Q:0,D:0,C:0}).score,-1);
});
test("public pages escape data, separate outages, respect no-store",async t=>{
 const mock=t.mock.method(globalThis,"fetch",async()=>Response.json({posts:[{id:"one",author:{username:"alpha"},body:"<script>bad()</script>"}]}));
 for(const path of ["/","/explore","/creators"]){
  const r=await page(path);
  assert.match(r.headers.get("cache-control"),/no-store/);
  const html=await r.text();
  assert.match(html,/&lt;script&gt;/);
  assert.match(html,/href="\/p\/one"/);
 }
 mock.mock.mockImplementation(async()=>Response.json({groups:[]}));
 assert.match(await (await page("/communities")).text(),/Nothing public/);
 mock.mock.mockImplementation(async()=>new Response("",{status:503}));
 assert.match(await (await page("/")).text(),/temporarily unavailable/);
});
test("signup has no checkout and the business page is separate",async()=>{
 const html=await (await page("/join")).text();
 assert.match(html,/social#join/);
 assert.doesNotMatch(html,/stripe.com|\$999|buy now/i);
 assert.match(await (await page("/business")).text(),/audit/i);
 const app=await (await page("/social")).text();
 assert.match(app,/terms_accepted/);
 for(const [,src] of app.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(src);
});
