import {db,env,worker} from "./social-fixture.mjs";
import {backup,DatabaseSync} from "node:sqlite";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import assert from "node:assert/strict";
const dir=mkdtempSync(tmpdir()+"/qps-synthetic-");
db.exec("INSERT INTO users(id,display_name) VALUES ('fixture','Synthetic')");
await backup(db,dir+"/before.sqlite");
const read=DB=>worker.fetch(new Request("https://api.quickprompt.solutions/api/public/trending"),{...env,DB});
const offline={prepare(){throw Error("synthetic quota failure")}};
assert.equal((await read(offline)).status,503);
offline.prepare=env.DB.prepare;
assert.equal((await read(offline)).status,200);
await backup(db,dir+"/after.sqlite");
for (const [stage,expected] of [["before",0],["after",1]]){
 const restored=new DatabaseSync(dir+"/"+stage+".sqlite",{readOnly:true});
 assert.equal(restored.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
 assert.equal(restored.prepare("SELECT display_name FROM users WHERE id='fixture'").get().display_name,"Synthetic");
 assert.equal(restored.prepare("SELECT count(*) n FROM sqlite_master WHERE name='stack_versions'").get().n,expected);
 restored.close();
}
console.log("Local SQLite backup, migration, pre/post restore and transient failure retry OK");
