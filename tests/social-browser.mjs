import {worker,env} from "./social-fixture.mjs";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
import site from "../site/worker.js";
import assert from "node:assert/strict";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:["--disable-background-networking"]});
try{
 for(const width of [375,1280]){
  const pg=await browser.newPage({viewport:{width,height:820},serviceWorkers:"block"});
  const errors=[];
  pg.on("pageerror",e=>errors.push(e.message));
  globalThis.fetch=async()=>Response.json({posts:[]});
  await pg.route("**/*",async route=>{
    const url=new URL(route.request().url());
    if(url.hostname==="api.quickprompt.solutions"){
      const request=route.request();
      const r=await worker.fetch(new Request(url,{method:request.method(),headers:await request.allHeaders(),body:request.postData()||undefined}),env);
      return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
    }
    if(url.hostname!=="quickprompt.solutions"||!["/","/join","/social"].includes(url.pathname)) return route.abort();
    const res=await site.fetch(new Request(url),{});
    await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()});
  });
  await pg.goto("https://quickprompt.solutions/");
  await pg.getByRole("heading",{name:"Your feed. Your rules. Your creativity."}).waitFor({timeout:3000});
  for(const path of ["/","/join","/social#join"]){
    await pg.goto("https://quickprompt.solutions"+path);
    assert.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path);
  }
  assert.ok(await pg.locator("#handle").isVisible());
  await pg.locator("#signinTab").click({timeout:3000});
  assert.ok(await pg.locator("#handle").isHidden());
  pg.setDefaultTimeout(3500);
  await pg.locator("#joinTab").click();
  for(const [id,value] of Object.entries({handle:"demo"+width,email:"demo"+width+"@example.org",displayName:"Test",password:"Correct-Horse-42-Battery",confirmPass:"Correct-Horse-42-Battery",birthMonth:"3",birthYear:"1990"}))await pg.locator("#"+id).fill(value);
  await pg.locator("#consent").check();
  await pg.locator("#registerBtn").click();
  await pg.locator("#postBody").waitFor().catch(async e=>{console.error(errors,await pg.locator("#authMsg").textContent());throw e});
  await pg.locator("#postBody").fill("Local post "+width);
  await pg.locator("#postBtn").click();
  await pg.locator("#feed article").getByText("Local post "+width).first().waitFor();
  await pg.locator('[data-feedtab="foryou"]').click();
  await pg.locator("#feed").getByText("Why this post?").first().waitFor();
  await pg.locator("#preferences summary").click();
  await pg.locator("#mode").selectOption("custom");
  assert.ok(await pg.locator("#weightR").isVisible());
  await pg.locator("#resetFeed").click();
  assert.equal(await pg.locator("#mode").inputValue(),"discover");
  await pg.getByText("Stacks · Create together",{exact:true}).click();
  await pg.locator("#stackTitle").fill("Chromium test");
  await pg.locator("#newStack").click();
  await pg.locator("#stackHistory p").first().waitFor().catch(async e=>{console.error(errors,await pg.locator("#stackStatus").textContent());throw e});
  await pg.locator("#stackText").fill("Next version");
  await pg.locator("#stackCredit").check();
  await pg.locator("#reviseStack").click();
  await pg.locator("#stackHistory").getByText(/Next version/).waitFor();
  assert.deepEqual(errors,[]);
  console.log(width,"layout, signup, authenticated composer feed reset and Stack edit OK");
  await pg.close();
 }
} finally {await browser.close()}
