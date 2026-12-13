CREATE TABLE IF NOT EXISTS supreme_missions (
  id TEXT PRIMARY KEY,
  origin TEXT NOT NULL,
  credit TEXT NOT NULL,
  intent TEXT NOT NULL,
  intent_sha256 TEXT NOT NULL,
  cra_debt INTEGER NOT NULL,
  cra_solvency REAL NOT NULL,
  verdict TEXT NOT NULL,
  atlas_verdict TEXT NOT NULL,
  supreme_verdict TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS supreme_audit (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
