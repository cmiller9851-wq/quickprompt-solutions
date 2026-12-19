# Corpus index × live stack — scale wiring (xref-b)
Dec 19, 2026. Analysis only; nothing deployed, no filenames reproduced here.

## Verdict
Top scale wiring, deployable today in the Atlas Worker: **an admin-only,
redacted corpus search + lane→offer curation queue in D1**, where the Worker
stores only HMAC-hashed tokens and opaque IDs — never a filename, path, or
directory. It converts the 107,443-entry filename inventory into (1) instant
internal lookup for audit/licensing/settlement work, (2) a ranked queue that
feeds the existing 40-offer catalog and the Facebook-mirror surfaces, and
(3) aggregate-only proof for `/api/stack/status`. No new money path, no
public filename exposure, no content claim (the index is filenames only).

## Evidence base (denominators)
- Source: `~/workspace/production/corpus-index-2026-12-19/corpus-index.sqlite`
  (14,819,328 B), one table `files(id,path,dir,name,ext,classes,redacted)`,
  built from a supplied directory listing; **no file contents were read**.
- 107,443 rows; 107,442 unique source entries; 46,634 distinct names
  (46,532 case-insensitive); 2,489 distinct directories; 2,128 redacted
  names (broad secret/card-shaped pattern; 1,893 are `.jpg`, 48 `.mp4` —
  mostly false-positive-shaped, still excluded from any index below).
  Redaction collapses distinct paths to 107,416 in the stored table.
- Classes are **multi-label regex matches on the filename** (build_index.py):
  99,903 rows have 1 label, 6,563 have 2, 912 have 3, 65 have 4. Class counts
  therefore sum to 116,025, not 107,443. A filename class is a routing hint,
  not verified content, ownership, or publishability.
- Live stack checked Dec 19 ~18:02 UTC: `GET api.quickprompt.solutions/api/stack/status`
  200 — 6 inflow-ranked lanes, FB-mirror distribution list, chip =
  simulator+RTL (not silicon), contract stack = local-tested, no live
  deployment/keys/funds. Atlas Worker source: 8,907 lines / 585,934 B,
  D1 binding `DB`, `authenticateAdmin` (ADMIN_TOKEN, fail-closed),
  `audit()` hash-chain with secret-redaction, `meterUsage()` usage ledger,
  admin rate bucket 60/min, gateway HMAC pattern already in production
  (fail-closed until its secret is entered).

## Scale shape of the corpus
| Slice | Rows | Share |
|---|---:|---:|
| media_image | 50,202 | 46.7% |
| other (unclassified) | 22,679 | 21.1% |
| code_python (.py) | 21,307 | 19.8% |
| data | 5,617 | 5.2% |
| documents | 4,624 | 4.3% |
| cra_governance | 4,412 | 4.1% |
| manifest_provenance | 2,562 | 2.4% |
| settlement_ledger | 1,869 | 1.7% |
| stripe_payments | 1,261 | 1.2% |
| wallet_crypto | 939 | 0.9% |
| contracts | 290 | 0.3% (only 21 are `.sol`) |
| quickprompt | 176 | 0.2% |
| globallink_glx | 87 | 0.1% |

- **Replication dominates.** Top-level buckets: phi_tier_* 66,785 (62.2%),
  Extracted_Repositories 21,981 (20.5%), epoch_* 17,674 (16.4%), root 954.
  83,134 rows (77.4%) share a basename with at least one other row;
  basename multiplicity is concentrated at exactly 3 (8,923 names) and 6
  (5,760 names) — the signature of tier/epoch replication of the same set,
  not 107k distinct works. Filename replication is **not** proof of
  identical contents; content-hash dedupe is a later, separate pass.
- **Canonical dedupe:** key = lower(name)+ext+classes → **46,538 canonical
  items, 60,905 excess copies (56.7% reduction)**. That canonical set, not
  107k rows, is the unit to index, queue, license, and count publicly.
- **Revenue-class union is small and dense:** contracts ∪ globallink_glx ∪
  stripe_payments ∪ settlement_ledger ∪ wallet_crypto ∪ cra_governance ∪
  manifest_provenance ∪ quickprompt = **10,309 rows (9.6%) → 6,219
  canonical**. This is the monetizable core; the other ~90% is media,
  compiled code, and unclassified bulk that supports distribution, not
  direct offers.
- `other` breakdown: .pyc 9,960; no-extension 7,298; .archived 1,614;
  .html 1,286; .bin 998; .js 385. Epoch buckets contain **zero .py**
  (4,088 .pyc, 594 .archived) — epoch is a compiled/archived replica lane,
  not a source lane. Normalized py/pyc stem pairing: 7,633 dirs have both,
  13,635 py-only, 4,534 pyc-only (compiled artifact without same-dir source).
- Media: .png 25,410 + .svg 21,800 = 47,210; 10,161 same-dir image stems
  exist in multiple formats (format variants, not distinct assets).

## Class lanes → revenue lanes (existing catalog, no new offers)
Primary lane = first match in priority order contracts > globallink_glx >
stripe_payments > settlement_ledger > wallet_crypto > cra_governance >
manifest_provenance > quickprompt > code_python > documents > data >
media_image > other. Multi-labels are preserved in a `classes` column.

| Primary lane | Rows | Canonical | Maps to (live stack) |
|---|---:|---:|---|
| cra_governance | 3,911 | 2,575 | Rank 1 offers `cra_audit`, `cra_audit_pro`, `governance_retainer`, `enterprise`, `forensic_audit`, `vendor_risk`; Pages/Feed proof aggregates; chip kernel evidence |
| manifest_provenance | 1,870 | 1,188 | `/api/provenance/<id>/manifest` + verify lane; `audit_playbook`, `template_pack`, `archive_syndication`; contract-stack Arweave anchor queue (hash only, local/Sepolia-gated) |
| settlement_ledger | 1,850 | 1,153 | Gateway manifest reconciliation queue (fail-closed until gateway secret entered); `forensic_audit`, `due_diligence`. Internal only — never amounts/filenames public |
| stripe_payments | 1,261 | 534 | Catalog/checkout/webhook operations; `integration_build`. Internal ops lane |
| wallet_crypto | 916 | 468 | Contract-stack support queue; Rank 5 licensing. No custody/mainnet claim |
| contracts | 290 | 169 | Contract stack (21 `.sol` are the substantive core; rest py/pyc/pdf/json); `repo_license_support`, `oem`, `protocol_license` |
| quickprompt | 126 | 81 | Platform copy/proof queue for Feed/Pages/Marketplace |
| globallink_glx | 85 | 51 | GLX contract modules queue; Sepolia-gated, no live claim |
| code_python | 17,356 | 11,153 | `pythonista_toolkit`, `bot_pack`, API packs; governed-bot/graph candidate pool |
| documents | 3,585 | 2,516 | `research_briefing`, `archive_syndication`; Feed/Watch editorial queue **after content review** |
| data | 3,402 | 2,613 | `landscape_report`, `research_briefing`; schema registry |
| media_image | 50,112 | 15,934 | Watch/Feed/Marketplace creative pool; `brand_kit`, `sponsorship`, `creator_launch` |
| other | 22,679 | 8,103 | Quarantine: classifier v2 (ext-first: pyc→code_compiled, archived/verified/bin→archive, html/js/tsx→web, noext→unknown) before any use |

## Proposed wiring (deployable today, Atlas Worker + D1 only)

### 1. Offline canonical exporter (local, filenames never leave the machine)
`build_canonical.py` reads the sqlite read-only, emits chunked D1 SQL +
a counts manifest:
- Canonicalize to 46,538 items; per item: opaque_id =
  HMAC-SHA256(CORPUS_HMAC_SECRET, lower(name)|ext|classes) truncated to
  16 hex, primary lane, classes, ext, copies, bucket_mask
  (phi/epoch/extracted/root/other), redacted flag.
- Token index from canonical names only: split on non-alphanumerics,
  tokens ≥3 chars, non-numeric, drop tokens in >5% of canonical items
  (stopwords); store token_hash = HMAC(secret, token) truncated 16 hex.
  Estimated 140,896 postings / 7,403 distinct tokens before stopword cut —
  small enough for D1 in ~10 chunked imports.
- **Redacted rows (2,128) are excluded from the token index entirely**;
  only their aggregate count ships.
- Secret handling mirrors the gateway: `CORPUS_HMAC_SECRET` (≥32 chars) as
  a Worker `secret_text` binding + Cory's local keychain for the exporter;
  never in code, SQL, or chat. Plain SHA-256 is not acceptable (dictionary
  attack on guessable filenames); HMAC with an unshared secret is the point.
- Local-only resolver: opaque_id → path join stays in the local sqlite.
  The Worker **cannot** resolve a name, by design. Cory/Lux resolve locally
  with the existing `search.py` pattern.

### 2. D1 schema (additive; no existing table touched)
```sql
CREATE TABLE IF NOT EXISTS corpus_items(
  opaque_id TEXT PRIMARY KEY, lane TEXT NOT NULL, classes TEXT NOT NULL,
  ext TEXT NOT NULL, copies INTEGER NOT NULL, bucket_mask INTEGER NOT NULL,
  snapshot TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_corpus_lane ON corpus_items(lane, copies DESC);
CREATE TABLE IF NOT EXISTS corpus_tokens(
  token_hash TEXT NOT NULL, opaque_id TEXT NOT NULL,
  PRIMARY KEY(token_hash, opaque_id));
CREATE TABLE IF NOT EXISTS corpus_queue(
  id TEXT PRIMARY KEY, opaque_id TEXT NOT NULL, offer_id TEXT NOT NULL,
  surface TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'candidate',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(opaque_id, offer_id, surface));
CREATE TABLE IF NOT EXISTS corpus_snapshots(
  snapshot TEXT PRIMARY KEY, source_sha256 TEXT NOT NULL,
  rows INTEGER NOT NULL, canonical INTEGER NOT NULL,
  redacted INTEGER NOT NULL, imported_at TEXT NOT NULL DEFAULT (datetime('now')));
```

### 3. Worker endpoints (~150 lines, reuses existing auth/audit/rate-limit)
- `GET /api/admin/corpus/status` — admin only; snapshot, rows/canonical/
  redacted counts, lane histogram (canonical + copies), configured boolean.
  Works before the HMAC secret is entered (aggregates only).
- `POST /api/admin/corpus/search` — admin only; **POST, not GET**, so the
  query never lands in a URL/log. Body `{q, lane?, ext?, limit≤50}`.
  Tokenize + HMAC in-Worker, join `corpus_tokens`, rank by matched tokens
  then copies. Returns only `{opaque_id, lane, classes, ext, copies,
  bucket_mask, score}` — no name/path/dir fields exist to leak.
  Fail-closed 503 until `CORPUS_HMAC_SECRET` is set (gateway pattern).
  Audit via existing `audit()`: action `corpus.search`, detail =
  query-hash prefix + hit count, never the raw query.
  Add rate bucket `corpus` 30/min (admin bucket already 60/min).
- `GET /api/admin/corpus/lanes` — lane × offer_id × surface mapping table
  above with live canonical/copies counts from D1: the scale dashboard.
- `POST /api/admin/corpus/queue` — `{opaque_id, offer_id, surface}` where
  offer_id must exist in `MONETIZATION_CATALOG` and surface ∈
  feed/watch/marketplace/pages/platform; state machine
  candidate → reviewed → approved → published, transitions admin-only.
  This is the distribution wiring: Marketplace already renders the catalog,
  Watch/Feed take reviewed media/documents, Pages take cra/quickprompt
  proof — **zero new checkout links, zero auto-publishing**; filename
  presence never implies publishable content.
- `/api/stack/status`: add one aggregate line only, e.g.
  `corpus_index:{entries:107443, canonical:46538, access:"internal_redacted"}`.
  No per-class breakdown for settlement/wallet/stripe lanes publicly.

### 4. Cross-stack hooks (queue-level, honest gates)
- **Gateway:** on each new snapshot, enqueue a gateway manifest
  (protocol/architect/nodes_total=canonical count/nonce=snapshot id,
  payload hash only). Commits only after the gateway secret gate passes;
  until then it queues locally — same fail-closed truth as today.
- **Contract stack:** manifest_provenance + contracts canonical hashes form
  the Arweave-anchor candidate queue (hash-only). No deployment, address,
  or mainnet claim changes.
- **Chip:** cra_governance canonical set is the kernel-evidence pack queue
  (entropy/CPC/Wormholio sources) for the sim/RTL golden model. No silicon
  claim changes.
- **FB mirror Phase 2 search typeahead must not include corpus items** —
  only published creations. Corpus search stays admin/internal.
- **Metered external version (later, not today):** vetted-actor
  `POST /api/corpus/search` returning aggregates/opaque IDs only, metered
  via existing `meterUsage()` at the `api_run` price. What is sold is the
  audit/report outcome, never filename access.

### 5. Tests + deploy sequence (today)
1. Exporter run → manifest counts must match this report (107,443 /
   46,538 / 2,128) or stop.
2. `test-corpus.mjs` (~15 cases): unauth 401; search 503 unconfigured;
   seeded search returns opaque fields only and response text does **not**
   contain the seeded filename; redacted item unsearchable; lane/ext
   filters; limit clamp 50; audit detail contains no raw query; queue
   rejects unknown offer_id/surface; stack/status contains no filename.
3. D1 import in chunks (items → tokens → snapshot row), verify counts in D1
   equal manifest before Worker deploy.
4. Worker patch via existing KV-chunked `deploy.py`; Cory enters
   `CORPUS_HMAC_SECRET` via secure entry (one manual step, stated up front;
   Lux never sees it).
5. Live verify: public stack/status 200 with aggregate line; admin
   status/search 200 with opaque-only results; unauth search 401;
   site/feed/catalog still 200. Rollback = remove routes + drop corpus_*
   tables; no money path, schema, or checkout link is touched.

## Ranked scale opportunities
1. **Redacted internal search + lane queue** (above) — unlocks every other
   lane; ~1 exporter + ~150 Worker lines + 1 test file. Highest leverage.
2. **Canonical-count proof surface** — 46,538 canonical / 6,219
   revenue-class canonical as aggregate investor/marketplace proof,
   replacing raw 107k replication-inflated counts.
3. **Classifier v2 for `other` (22,679 rows)** — ext-first rules recover
   code_compiled/archive/web lanes; re-run exporter, same snapshot flow.
4. **Content-hash dedupe pass** (when file bodies are reachable) — proves
   which of the 60,905 excess copies are byte-identical; filename dedupe
   alone must not be sold as content dedupe.
5. **Metered outcome API** — CRA/landscape reports generated from lane
   queues, metered_unbilled until settlement verified, per QPS-TRUTH-001.

## Boundaries
Filename-only index: no content, ownership, quality, or publishability is
established for any item. Class = regex on a name. Replication counts are
not asset counts. Contract stack remains local/Sepolia-gated, chip remains
sim+RTL, gateway remains fail-closed until its secret is entered, Connect
split and first checkout remain unproven — corpus wiring changes none of
those states; it makes the underlying inventory searchable, countable, and
queueable without exposing it.
