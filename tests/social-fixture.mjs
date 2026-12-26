import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
const worker = (await import(process.env.ATLAS_WORKER || "../atlas/worker.js")).default;
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(process.env.ATLAS_SCHEMA || new URL("../atlas/schema.sql",import.meta.url), "utf8"));
const DB = { prepare(sql) { return { _a: [], bind(...a) { this._a = a; return this; },
  async first() { return db.prepare(sql).get(...this._a) || null; },
  async all() { return { results: db.prepare(sql).all(...this._a) }; },
  async run() { const r = db.prepare(sql).run(...this._a); return { success: true, meta: { changes: Number(r.changes) } }; } }; } };
DB.batch = async statements => {
  db.exec("BEGIN");
  try {
    const results = [];
    for (const stmt of statements) results.push(await stmt.run());
    db.exec("COMMIT");
    return results;
  } catch (err) { db.exec("ROLLBACK"); throw err; }
};
const env = { DB, APP_ENV: "test", API_TOKEN: "t".repeat(40), ADMIN_TOKEN: "a".repeat(40) };
export {worker,env,db};
