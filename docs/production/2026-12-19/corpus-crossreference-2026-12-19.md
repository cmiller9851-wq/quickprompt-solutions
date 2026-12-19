# Cross-reference: corpus index vs provenance registry vs production/repos — 2026-12-19

Method: basename match, case-insensitive. Corpus paths are a supplied phone-side listing (phi/epoch tiers, Extracted_Repositories), so exact-path matching against workspace paths is not meaningful; basename is the only join key. Secret-shaped names (2,128 redacted rows) excluded from basename joins and never reproduced. Local walks exclude .git/__pycache__/node_modules/.venv (4,976 vendored atlas-api venv files excluded — they alone accounted for 608 of 723 apparent production-corpus basename matches). Filename overlap is not content identity — same basename != same file.

## Denominators
- Corpus index rows: 107,443; distinct paths in DB: 107,416 (summary.json says 107,442 unique of 107,443 — redaction collapses some distinct paths to identical redacted strings, hence DB distinct-path count is lower); distinct basenames (all rows): 46,532; distinct non-redacted basenames: 45,500; redacted rows: 2,128 (1.98%).
- Provenance registry: 52 systems / 344 hashed files, seal 540dc77c…, as_of 2026-12-19; registry file paths still present on disk: 344/344 (100.00%). Categories: production_record 129, report 122, runtime 35, os_package 17, doctrine 10, corpus 8, settlement_control 6, script 4, mobile 3, money 3, identity 3, media 2, package 1, legal 1.
- ~/workspace/production: 1,551 files, 781 distinct basenames, 68 top-level dirs.
- ~/workspace/repos/CRAprotocol: 310 files, 287 distinct basenames.
- ~/workspace/repos/quickprompt-solutions: 89 files, 88 distinct basenames.
- Corpus concentration: phi_tier_*/epoch_* top dirs = 84,459 rows (78.61%); Extracted_Repositories = 21,981 (20.46%); together 106,440 (99.07%). The index is overwhelmingly tier/epoch replication + extracted repos, not distinct authored files.

## Coverage overlap (basename join vs corpus)
| Set | distinct local basenames | shared with corpus | corpus rows carrying a shared basename |
|---|---|---|---|
| Registry hashed files (344) | 336 | 11 (3.27% of local; 0.02% of corpus unique basenames) | 28 (0.03% of corpus rows) |
| production/ (all files) | 781 | 133 (17.03% of local; 0.29% of corpus unique basenames) | 285 (0.27% of corpus rows) |
| repos/CRAprotocol | 287 | 136 (47.39% of local; 0.30% of corpus unique basenames) | 199 (0.19% of corpus rows) |
| repos/quickprompt-solutions | 88 | 49 (55.68% of local; 0.11% of corpus unique basenames) | 104 (0.10% of corpus rows) |
| production + repos union | 1,050 | 255 (24.29% of local; 0.56% of corpus unique basenames) | 443 (0.41% of corpus rows) |

Reading: registry covers 11 corpus basenames — 0.02% of corpus distinct basenames, 0.32% of corpus rows at file-count scale (344/107,443). Even the whole local union (production+repos, 1,050 basenames) touches only 0.41% of corpus rows. The corpus is ~69x the production tree by row count; local built work is a thin slice of it by filename.

## Duplicates inside corpus (basename)
- Basenames appearing >1x: 22,223 of 46,532 distinct (47.76%); rows in duplicate groups: 83,134 (77.37%); excess copies beyond first: 60,911; singletons: 24,309.
- Multiplicity buckets (basename groups): 2: 5,720, 3-5: 10,731, 6-10: 5,769, 11-50: 2, 51-100: 0, >100: 1; max multiplicity 2,311.
- Most-duplicated non-secret basenames: content x2,306, sovereign_manifest.json x9, 1f0cf.png x8, 1f1e6-1f1f1.png x8, index.html x8, index1.html x7, readme.md x7, 1f1e6-1f1e8.png x7, image.png x6, content 2.pdf x6, cda3a7f2_1761060660.m3u8 x6, prod-grok-backend.json x6, qps_github_sync.py x6, corporate_juggernaut_sync.py x6, audit_apex_manifest.py x6.
- Interpretation: duplication is structural (tier/epoch replication of the same tree at Fibonacci capacities + .pyc/.py pairs: py 21,307 vs pyc 12,204), not 107k distinct works. Distinct-basename count 46.5k is itself inflated by generated/numbered names.
- Local production: 267 of 781 basenames duplicated (34.19%), 1,037 of 1,551 files in dup groups.
- Local repos union: 23 of 366 basenames duplicated (6.28%), 56 of 399 files in dup groups.

## Per-class coverage (multi-label; class counts sum > N)
| class | corpus rows | % of N | rows whose basename exists locally (prod+repos) | redacted rows in class |
|---|---|---|---|---|
| media_image | 50,202 | 46.72% | 18 (0.04%) | 1,902 |
| other | 22,679 | 21.11% | 99 (0.44%) | 151 |
| code_python | 21,307 | 19.83% | 70 (0.33%) | 1 |
| data | 5,617 | 5.23% | 134 (2.39%) | 41 |
| documents | 4,624 | 4.30% | 55 (1.19%) | 32 |
| cra_governance | 4,412 | 4.11% | 88 (1.99%) | 18 |
| manifest_provenance | 2,562 | 2.38% | 66 (2.58%) | 18 |
| settlement_ledger | 1,869 | 1.74% | 14 (0.75%) | 19 |
| stripe_payments | 1,261 | 1.17% | 1 (0.08%) | 1 |
| wallet_crypto | 939 | 0.87% | 4 (0.43%) | 0 |
| contracts | 290 | 0.27% | 6 (2.07%) | 0 |
| quickprompt | 176 | 0.16% | 1 (0.57%) | 0 |
| globallink_glx | 87 | 0.08% | 2 (2.30%) | 0 |

## Registry systems by domain (52)
corpus 15, doctrine 12, runtime 5, surface 5, money 5, identity 4, custody 3, distribution 2, investor 1. Statuses starting live_*: 21/52; the rest are integrating/gated/recorded/evidence-graded-unknown/export-preparing — i.e. most registered 'systems' are records or enumerations, not running software.
Production top-level dirs by keyword (of 68): contract 2, glx 2, globallink 1, chip 1, atlas 3, settlement 1, stripe 0, wallet 1, crypto 1, corpus 1, provenance 2, media 1, podcast 0, facebook 0.

## Gaps: corpus classes with no built system in the 52
- **media_image — 50,202 rows (46.7% of N), largest class, no media domain/system.** Nearest registry entries are enumerations (screenshots 2,934 workspace; Google Photos sampled), not a media pipeline/index over the corpus images. No built system ingests, dedupes, or serves this class.
- **other — 22,679 rows (21.1%), unclassified by construction.** No system can cover what the classifier could not name; this is the single biggest unknown after media.
- **code_python — 21,307 rows (19.8%).** Runtime domain (5 systems: Atlas, Supreme Intelligence, outcome ledger, graph, Binary Dual) is built, but nothing in the 52 executes/indexes the corpus Python mass (phi/epoch tiers); 'GitHub 56 repos' is recorded, not built. Coverage is nominal, not operational, for this class.
- **contracts — 290 rows; globallink_glx — 87 rows. No contracts/GLX system in the 52 at all**, despite production dirs for contract-stack/glx/globallink existing on disk — built locally Dec 19 but absent from the sealed registry (registry predates or excludes them). Registry-vs-disk drift.
- **data — 5,617; documents — 4,624.** Corpus domain (15 systems) is mostly enumerations/exports (Apple Notes, iCloud, zips, blog, ArDrive) with export_preparing/sampled/unknown statuses; no built document/data system over these classes.
- **manifest_provenance — 2,562 rows vs 344 hashed registry files (13.4% at count scale, different sets).** The registry seals a curated slice; ~2.2k manifest-class corpus files sit outside any seal.
- Partially covered: cra_governance 4,412 -> doctrine 12 systems (3 live_enforced) — strongest coverage. stripe_payments 1,261 -> money 5 (live but zero-sales/unbilled/gated). settlement_ledger 1,869 -> Settlement Control implemented_tested + custody unconfirmed — built, not live. wallet_crypto 939 -> custody 3, ownership_unconfirmed. quickprompt 176 -> surface/runtime live — covered.

## Bottom line
1. Scale mismatch: 107,443 corpus rows vs 344 sealed files (0.32%) and 1,950 local files total. Provenance coverage of the corpus by filename is under 1% at row scale; by distinct basename the local union shares 255/45,500 (0.56%).
2. Duplication dominates: 77.37% of rows share a basename with another row; phi/epoch+Extracted_Repositories = 99.07% of the index. Dedupe by content hash would collapse the corpus far below 107k — filename index cannot say by how much (no contents/hashes in index).
3. Real gaps, ranked by rows: media_image (50.2k, no system), other (22.7k, unclassified), corpus code_python (21.3k, no executor/indexer), data+documents (10.2k, enumerations only). Small but total gaps: contracts+globallink_glx (377 rows, zero registry systems, yet production dirs exist — seal is behind disk).
4. Registry integrity itself is clean: 52/344 as stated, seal prefix matches, all 344 paths present on disk.
