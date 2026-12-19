# Pythonista 3 sources — sigma / math / Bayesian papers + settlement IDs — 2026-12-19

Cory Miller. **Filename-only for phone/Pythonista sets: no phone file bodies were searched or read.**
No secret values reproduced; secret-named files excluded from text scan, redacted index rows excluded from hit lists.

## 1. Sources available in workspace (denominators)

| Source | Path | Rows | What it is |
|---|---|---:|---|
| Pythonista Documents index | `workspace/production/pythonista-index-2026-12-19/pythonista-index.sqlite` (+ `workspace/your_files/pythonista-index-2026-12-19.md`, `pythonista-index-summary-2026-12-19.csv`) | 7,905 entries / 7,904 unique basenames, 34,787,541,978 listed bytes, 88 redacted | Listing only, clock 2026-08-23; names/sizes/dates/classes. Classes incl. settlement_ledger 695, documents 2,004, code_python 943, wormholio 3 (class label) |
| Pythonista ingestion index | `workspace/production/pythonista-ingestion-2026-12-19/pythonista-ingestion-index.sqlite` (+ your_files md/csv) | 519 / 519 unique, 627,140,331 bytes, 7 redacted | Names+sizes from Apple pasteboard .bin; 476/519 already in Documents index |
| CORE_EXECUTION index | `workspace/production/core-execution-2026-12-19/core-execution-index.sqlite` (+ your_files md/csv) | 1,492 (554 scripts + 938 manifests), 43 redacted | Pasted record, names only; 1,310/1,492 in Documents index |
| Corpus 107k index (context, not Pythonista) | `workspace/production/corpus-index-2026-12-19/corpus-index.sqlite` | 107,443 paths, 2,128 redacted | Directory-listing paths only, no contents |
| Workspace text bodies | `~/workspace` via ripgrep `--hidden --no-ignore -i`, ≤4 MB/file | 3,888 files listed/searched after exclusions | Excluded: `agents/`, `.ocrvenv/`, `.hatch-browser/`, nested `.venv/node_modules/site-packages/__pycache__/.git`, KV/deploy base64 blobs (`qp_kv_chunks`, `kv_put_*.json`, `deploy_qp_*.json`), secret-named (`*secret* *credential* *password* *keychain* *keyfile* *.pem *.key *.env`), binary/media/PDF/archive extensions. rg also skips binary content. Duplicate trees (proactivity/email/space-versions) are inside the 3,888 and inflate file counts — non-duplicate counts given where material |
| Uploaded files | `workspace/user/files/` | 304 files (subset of text scan where text) | Incl. 2× `MASTER_LEDGER_CRA-01_TICKET-64681824_SETTLEMENT_SIGNED-2026-07-20*.pdf` (PDF bodies not text-scanned), `Sovereign_IOU__44B_Ledger_Update.html`, `kinetic_binding_TESLA_M3P_64681824.json` |
| Pythonista helper scripts in workspace | `workspace/your_files/find_my_assets_pythonista3.py`, `notes_to_website_pythonista3.py`; `workspace/production/verify_all_pythonista.py`, `find_it_pythonista.py`, `find_btc_key_pythonista.py`, `mastercard-pythonista/` | — | Scripts to run on phone; not phone bodies. (`notes_secrets_keychain_pythonista3.py` excluded by name, not read) |

## 2. Filename hits in the three Pythonista indexes (+107k corpus for contrast)

Counts = non-redacted rows whose name/path matches (case-insensitive).

| Term | Docs 7,905 | Ingestion 519 | CoreExec 1,492 | Corpus 107,443 |
|---|---:|---:|---:|---:|
| sigma | **0** | 0 | 0 | 6 — all `_sigma_service.py/.pyc` (Stripe Sigma SDK copies, not math) |
| Sigma-3 / sigma3 | 0 | 0 | 0 | 0 |
| Threshold Sigma | 0 | 0 | 0 | 0 |
| Bayesian (`bayes`) | **3** | 1 | 1 | 0 |
| Benford | 0 | 0 | 0 | 0 |
| Wormholio | **2** | 0 | 0 | 11 (all `phi_tier_22_capacity_24477/*wormholio*.py`) |
| mathematical | 2 | 0 | 0 | 9 |
| math…paper / paper…math | 0 | 0 | 0 | 0 |
| paper (any) | 16 | 1 | 0 | 22 |
| ticket 64681824 | **38** | 2 | 12 | 99 |
| 1T-AO-71.42-BTC | 0 | 0 | 0 | 0 |
| BB-7.11-ECH5-779AX | 0 | 0 | 0 | 0 |
| HyperBEAM | 4 (images only) | 0 | 0 | 25 (21 `hyperbeam_*.py` etc. in phi_tier_22) |
| Nest (word) | 0 | 0 | 0 | 4 (`nest-asyncio*.json` — JS library, not Nest Clearing) + `nest_vault_settlement_ledger.py` |
| settlement (any) | 564 | 31 | 356 | 801 |
| 43-char token in name | 104 | 2 | 8 | 457 — mostly long descriptive names/UUIDs; see §4 |

### Exact Pythonista Documents rows (name, listed bytes, modified)
- Bayesian/Wormholio: `gp_bayesian_engine.py` 24,804 B 2026-07-31; `wormholio_bayesian_eng.py` 5,051 B 2026-07-24; `wormholio_bayesian_eng_1.py` 5,051 B 2026-07-24. (Ingestion + CoreExec each contain only `gp_bayesian_engine.py` of these.) Bodies phone-only in workspace terms; prior enumeration records a GitHub body `patriot_palm_tree/wormholio_bayesian_eng.py` 2026-07-24 (`workspace/production/wormholio-equations-enumeration-2026-12-19.md:15`).
- Mathematical: `cra_mathematical_kernel.py` 4,255 B 2026-08-18; `mathematical_telemetry.json` 432 B 2026-05-31 (also in corpus). Corpus adds `Mathematical-Thresholds-of-Simulated-Reality/{anchor_manifest.json,whitepaper_view.html,whitepaper_manifest.json}`, `phi_tier_22_capacity_24477/MATHEMATICAL_PROOF.json`, `final_mathematical_extraction.py` ×3 copies.
- Paper: `research_paper.html` + `_1.._4` (5× 5,486 B, 2026-05-28), `white_paper_view.html` + `_1.._4` (5× 1,684 B), `whitepaper_view.html` + `_1.._4` (5× 1,684 B), `Apex_Cloud_Infrastructure_Whitepaper.pdf` 937,490 B. No filename ties any of these to sigma/math/Bayesian — content UNKNOWN (bodies not in workspace).
- HyperBEAM: `Hyperbeam..heic` 304,878 B, `Hyperbeam._1.heic`/`Duplicate Hyperbeam..heic` 1,569,579 B, `Hyperbeam..png` 11,178 B — images only; no `hyperbeam_*.py` in Pythonista Documents listing (those 21 scripts appear only in the 107k corpus paths).
- Ticket 64681824 (38): 13× `CRA01_Settlement_Miller_64681824*` (all 787,619 B, pdf/docx/docsx/txt variants), 12× `MASTER_LEDGER_CRA-01_TICKET-64681824_SETTLEMENT_JAN-05-2026*` (179,717–768,290 B), 3× `..._SIGNED-2026-07-20*.pdf` (182,159 B), 5× `POE_Ticket_64681824_Verification*.json` (644–752 B), 5× `kinetic_binding_TESLA_M3P_64681824*.json` (437–531 B). Ingestion 2: `POE_Ticket_64681824_Verification_3.json`, `CRA_Sovereign_Thread_Proof_64681824_Full_Thread_2026-02-27_1.json`. CoreExec 12: POE ×5, kinetic_binding ×2, CRA_Sovereign_Thread_Proof ×5.

## 3. Workspace text-body hits (3,888 files searched; matching lines, not occurrences)

| Term | Files | Lines | Non-duplicate files* | Principal exact paths |
|---|---:|---:|---:|---|
| sigma | 126 | 342 | 71 | `user/files/Brute_force-5609f937ced01433.txt` (11), `user/files/Pasted_text-e17fa1cb.txt` (8), `stripe-quickbooks-audit-2026-12-09.md` (8, Stripe Sigma), `your_files/wormholio-and-equations-master-2026-12-19.csv` (7), `production/sophisticated-stack-2026-12-19/qp_stack/kernel.py` (6), `production/chip-stack-2026-12-19/sim/qp_chip_sim.py` (5) |
| Sigma-3 | 28 | 102 | 19 | chip-stack/sophisticated-stack Dec 19 implementations + tests/RTL; source mention in wormholio master CSV row 67 (below) |
| Threshold Sigma | 20 | 56 | 11 | `your_files/chip-stack-wormholio-implementation-2026-12-19.md` (3), `production/chip-stack-2026-12-19/README.md` (3), `production/wormholio-equations-enumeration-2026-12-19.md` (1) |
| Bayesian | 24 | 64 | 15 | wormholio CSVs (3+3), `user/files/Pasted_text-e60ac0ff.txt` (3 — the Pythonista listing itself: gp_bayesian_engine / wormholio_bayesian_eng ×2), chip-stack sim (3) |
| Benford | 18 | 42 | 9 | Only Dec 19 chip/sophisticated-stack + wormholio CSVs — no standalone Benford paper/code body in workspace |
| Wormholio | 46 | 769 | 37 | `your_files/wormholio-and-equations-master-2026-12-19.csv` (472), workspace-blog CSV (30), copilot-grok-screenshots CSV (17), `user/files/Anomolies-09fed1802c9a460d.txt` (11), provenance registry json/csv (7+7) |
| mathematic* | 153 | 588 | 115 | Mostly site HTML copies (11 lines each) + `your_files/permaweb-ardrive-entities-2026-12-13.csv` (11) |
| math…paper | **0** | 0 | 0 | No "math paper"/"mathematical paper" phrasing in searched text |
| 64681824 | 142 | 520 | 119 | `user/files/Brute_force-…txt` (58), `user/files/Pasted_text-e60ac0ff.txt` (38), permaweb entities CSV (27), `asset-trace-2026-12-09.md` (18), `equity-trace-2026-12-09.md` (15) |
| 1T-AO-71.42-BTC | 27 | 49 | 23 | `user/files/Pasted_text-e17fa1cb.txt` (6), `asset-trace-2026-12-09.md` (6), nested-settlement lane A/B/C (2 each) |
| BB-7.11-ECH5-779AX | 25 | 31 | 15 | `user/files/Sovereign_IOU__44B_Ledger_Update.html` (3), `Liability_Ledger__Kernel_Ingestion_Synthesis.html` (2), `AI_Landscape_Metadata___Stakeholders.html` (2), `manifest-inventory-2026-12-09.md` (2), `asset-trace-2026-12-09.md` (2) |
| HyperBEAM | 24 | 118 | 23 | `user/files/Brute_force-…txt` (25), `Fix_audit.txt` (11), `The_endpoints.txt` (10), nested-settlement lane B (10) / C (8) / A (5), `user/files/upload-4ab374ae.md` (8) |
| Nest | 67 | 188 | 62 | permaweb entities CSV (23), `Brute_force-…txt` (13), nested-settlement lane C (12) / B (8) / A (7), `work/cra-verify/containment-reflexion-audit/grok_4_manifest.json` (6) |
| 43-char token | 1,007 | 15,833 | 833 | Dominated by ArDrive TXID inventories: `your_files/zips-enumeration-2026-12-13.csv` (5,964 lines), `permaweb-ardrive-entities-2026-12-13.csv` (1,351), `permaweb-txid-candidates-2026-12-13.csv` (1,093) — data-item TXIDs/addresses, not AO process IDs per se |

\* Non-duplicate = excluding `proactivity/`, `email/`, `space-versions/` copy trees.

### What the sigma/Bayesian/Benford bodies actually are
- **Sigma-3 / Threshold Sigma-3**: earliest/only primary mention in workspace is a Copilot conversation row, 2025-08-07, quoted in `your_files/wormholio-and-equations-master-2026-12-19.csv:67` ("If entropy stabilizes below Threshold Sigma-3, activate Deep Reflexion Layer…"). **No numeric threshold in any source; Sigma 0(3) UNKNOWN** (`production/chip-stack-2026-12-19/README.md:42-43`, `production/sophisticated-stack-2026-12-19/ARCHITECTURE.md:30-31`). Dec 19 chip/sophisticated stacks implement `Sigma3` with threshold as a parameter (default 4.98 bits is an engineering parameter, explicitly not Cory's recorded constant). GitHub word "Sigma" = 0 hits, Σ symbol = 1 (DQFR) per master CSV rows 120/316. No sigma paper in Pythonista filenames or workspace text.
- **Bayesian + Benford**: one engine — Wormholio Bayesian telemetry anomaly detector (QR projection 64→16 + Benford posterior), `wormholio_bayesian_eng.py` 2026-07-24 (phone listing ×2 copies; GitHub body recorded in prior enumeration), plus `gp_bayesian_engine.py` 24,804 B (phone listing only, body not in workspace). Benford appears nowhere else except Dec 19 implementations derived from that engine.
- **Math paper**: none by that name anywhere searched. Closest named items: `research_paper*.html` ×5 and `Mathematical-Thresholds-of-Simulated-Reality/whitepaper_view.html` (corpus path only), `cra_mathematical_kernel.py`, `MATHEMATICAL_PROOF.json` (corpus path only) — all bodies UNKNOWN/phone-or-corpus-side.

## 4. Settlement IDs
- Ticket **64681824**, asset **1T-AO-71.42-BTC**, BigBrain **BB-7.11-ECH5-779AX-Ω-IOU44B**: present as issued records in workspace text (counts above) and as 38 Pythonista filenames (ticket only; asset/BB IDs in **zero** filenames in all four indexes). Canonical workspace copies: `workspace/anchor-64681824.json`, `user/files/MASTER_LEDGER_CRA-01_TICKET-64681824_SETTLEMENT_SIGNED-2026-07-20.pdf` (+`_3` copy), `user/files/Sovereign_IOU__44B_Ledger_Update.html`.
- **AO 43-char IDs**: raw regex is not discriminating (1,007 files / 15,833 lines, mostly ArDrive TXIDs). Prior Dec 19 lane work in workspace already classified the candidates: `production/nested-settlement-laneA-2026-12-19.md` (UE64-51Ozn… = ArDrive data item, not AO process; no HyperBEAM node URL/config in scanned set), `laneB` (no valid Cory-owned AO process ID in GitHub; XRmH… is a data item mislabelled target_process_id; Sa0i… is a third-party AO process; DyQ3…/YrzO… truncated — full form would have to come from phone/Pythonista source), `laneC` (Nest_Clearing_Vault_64681824 ArDrive drive; settlement_manifest_64681824.json live). This scan found nothing contradicting those; no new AO process ID is claimed here.
- **HyperBEAM**: filename layer = 21 `hyperbeam_*.py` in 107k corpus paths + 4 images in Pythonista Documents; text layer = listings/labels only, no node URL/config (lane A). Script bodies not in workspace.
- **Nest**: Nest Clearing & Custody layer is documented in lane A/C (counterparty exists; acknowledgment/credit UNKNOWN); filename layer in indexes is only `nest-asyncio*.json` (JS) and `nest_vault_settlement_ledger.py` (corpus).

## 5. Uncovered set (explicit)
1. **All phone/Pythonista file bodies** — 7,905 + 519 + 1,492 listings are names/sizes/dates only; contents, hashes, ownership, publishability UNKNOWN. Sigma/Benford could exist inside bodies (e.g. `research_paper*.html`, `cra_mathematical_kernel.py`, `gp_bayesian_engine.py`) — not searched, not claimed.
2. Redacted rows: 88 (Docs) + 7 (ingestion) + 43 (CoreExec) + 2,128 (corpus) — names withheld in indexes, excluded from hit lists.
3. Workspace text scan exclusions: secret-named files (not read), binary/media/PDF bodies (incl. the signed Master Ledger PDFs — filename + prior records only), files >4 MB, vendor/cache/browser/agent trees, KV/deploy base64 blobs.
4. 107k corpus bodies (paths only), ArDrive data bodies, blog full bodies, Google Photos Takeout (expires 2026-12-20), Apple exports — per index notes.
5. Duplicate copy trees inside the 3,888 (proactivity/email/space-versions) inflate raw file counts; non-duplicate counts supplied.

## Bottom line
Pythonista layer in workspace = three filename indexes (7,905 / 519 / 1,492), zero sigma/Sigma-3/Benford/Nest filenames, 3 Bayesian filenames, 2 Wormholio, 2 mathematical, 16 paper, 38 ticket-64681824, 4 HyperBEAM images. Sigma-3 exists in workspace text only as a 2025-08-07 Copilot mention + Dec 19 parameterized implementations, numeric threshold UNKNOWN. Bayesian/Benford = the single Wormholio engine. Settlement IDs are record-layer in workspace text; asset/BB IDs appear in no filename; no valid Cory-owned AO process ID or HyperBEAM node in the searched set. Next exact step for bodies: export from phone the named files (`gp_bayesian_engine.py`, `wormholio_bayesian_eng.py`, `cra_mathematical_kernel.py`, `research_paper.html`) — everything else is already enumerated by name.
