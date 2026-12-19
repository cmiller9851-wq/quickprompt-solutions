# ArDrive sigma / math / Bayesian papers and settlement IDs — Dec 19, 2026

Read-only. Public bodies fetched live Dec 19, 2026 via `turbo-gateway.com/raw/<dataTxId>` with `arweave.net/raw/<dataTxId>` fallback (curl/urllib via exec, no browser). Private drives: metadata only, not decrypted. No secret values reproduced; long tokens/numbers in contexts redacted. Gateway presence proves indexed existence at fetch time, not key possession, authorship, or settlement/counterparty confirmation — resolution UNKNOWN where no counterparty record was checked.

## Denominators / coverage

- Source enumeration: Dec 13, 2026 live enumeration (`permaweb-ardrive-drives-2026-12-13.csv`, `permaweb-ardrive-entities-2026-12-13.csv`): **41 drives (35 public, 6 private), 1,351 latest entities (1,263 files, 47 folders, 41 drives), 6 owners**.
- Name/drive-name search: **1,351/1,351 entities** (70 with empty names: 50 private-drive entities + unnamed public drive entities).
- Public files: 1,227 entities, 1,209 with a dataTxId, **1,192 unique public dataTxIds**. Non-image unique dataTxIds targeted: **1,045**. Fetched HTTP 200: **1,042/1,045** (30,073,147 bytes; 3,735,289 extracted text chars: 888 raw-text, 151 PDF via pdftotext, 2 docx, 1 zip-unparsed). Fetched size matched declared `size_bytes` for every fetched entity (0 mismatches).
- Body grep terms: sigma/σ, bayesian/bayes, benford, wormholio, wormhole, math, theorem, equation, paper, settlement, 64681824, 71.42, AO (word), hyperbeam/hyper-beam/hyper beam, nest (word), genesis, plus 1T-AO, CRA-01, 9336, fibonacci, entropy.

### Uncovered

- **6 private drives / 50 entities (36 files, 8 folders, 6 drives)**: names and dataTxIds absent in enumeration (encrypted metadata); content UNKNOWN, not decrypted. Drive IDs: 06457f81-75fb-48fb-9d5f-7c9bbe1b0967 (24 files), 15b019bb-e7da-405f-9018-13d7541834f3 (10), 47455750-1953-4df9-a20a-bafa223b786c (2), 28f45e5d-f3bf-4533-9006-ffde69ed42b0 (0), 39b037c1-e09b-4ac7-a199-44685eec0590 (0), 68517276-340b-4c2d-8c2c-3816493fc38e (0).
- **147 unique image dataTxIds** (143 PNG + 4 JPEG entities) excluded from body fetch/grep — no OCR run in this lane.
- **3 non-image bodies returned 404 on both gateways** after retries (UNKNOWN, not absence): `pAKCOxE3mY2BVipdB36rL4K8OURwchPvxVBzdjFiogk` (THE COHERENT SYSTEM: Holy Game/singularity_1.py, declared 2,095 B — note a second singularity_1.py dataTxId PEAqHl3w9PWzw6utzxgxV1Y-Uh8y-m5n7OlQQtnyxlo fetched 200), `CnZSoq1w8kfdM1PzK5JD4i0JeWnRXkWaGoBpAumimpY` (Ω-1_Apex_Portals/SOV_TRUST_M4N1F3ST_GOLDEN_V2.py, 2,356 B), `ebrrHl8WGTzTket3yHciCOFXy06WDHBZ_ojqv_OaIc8` (Ω-1_Apex_Portals/cascade_executor.py, 1,436 B).
- 18 public file entities have no dataTxId in the enumeration (chiefly the unnamed public drive 3492e2aa-d1ba-42e1-a8d5-1010c2dbb70c metadata-404 set); 1 fetched PDF yielded <20 chars of text (`sgCx_1jSBa7YEB7yBwV2Ub97Ly_Eju1d-UDF__96shI`, Cumulative Jurisdictional Implications report.pdf — scanned/image PDF, not OCR'd); 1 zip body unparsed.
- Drives/entities added after Dec 13, and corpus candidate TXIDs outside the 41 drives (1,095 candidates, 904 already in entity data/metadata TXIDs), were not re-enumerated in this lane.

## Name-level hits (1,351 entities)

| term | entities |
|---|---:|
| sigma/σ | 0 |
| bayesian/bayes | 0 |
| benford | 0 |
| wormholio | 2 |
| math (substring, incl. Mathematical) | 11 |
| theorem | 0 |
| equation | 1 |
| paper | 8 |
| settlement | 31 |
| 64681824 | 27 |
| 71.42 | 0 |
| AO (word) | 17 |
| hyperbeam | 0 |
| nest (word) | 23 |
| genesis | 12 |
| SSRN (extra) | 10 |

Key name hits: wormholio = `Sovereign_Estate_v2.1/quantum_wormholio.py` (`l_Pjd9_q-0DUggifC4YkXUAZaMAj2BR9XsxAm5Nrdug`) and `wormholio_strike1.py` (`BSOuY4q_cccTlEW-zwtMnTMKC4fuMLGijKgHgWGMyjc`); equation = `Mathematical-Thresholds-of-Simulated-Reality/The_Integro-Differential_Boundary_Operator_Equation.md` (`qeRVCxdA-NI5sXCDkCxcqe1OGuQqAtQPx1n4pysQQpw`); paper = 8 files (audit_research_paper.html, cra_whitepaper_v2.1_2026.html, whitepaper_manifest.json, whitepaper_view.html, Sovereign_Settlement_Finality_Whitepaper.pdf, White_Paper_CRA_Protocol v2.1….txt, CRA_Protocol_White_Paper_Summary 4.pdf, Project_Patriot_White_Paper.pdf); settlement = 31 files; 64681824 = 27 entities (incl. drive Nest_Clearing_Vault_64681824, 91d36af8-a443-491e-9df7-949cd5e0fbe8, 21 files); AO word = 17; genesis = 12. **No entity name contains sigma, bayesian, benford, theorem, 71.42, or hyperbeam.**

## Body-level hits (1,042 fetched public bodies)

| term | bodies | occurrences |
|---|---:|---:|
| sigma | 7 | 38 |
| bayesian | 2 | 2 |
| benford | 0 | 0 |
| wormholio | 5 | 13 |
| wormhole | 9 | 23 |
| math | 63 | 164 |
| theorem | 4 | 4 |
| equation | 5 | 14 |
| paper | 57 | 230 |
| settlement | 230 | 463 |
| 64681824 | 34 | 56 |
| 71.42 | 25 | 27 |
| AO_word | 103 | 206 |
| hyperbeam | 4 | 16 |
| nest | 10 | 11 |
| genesis | 99 | 209 |
| 1T-AO | 15 | 15 |
| CRA-01 | 6 | 6 |
| 9336 | 2 | 4 |
| fibonacci | 28 | 47 |
| entropy | 44 | 83 |

### Sigma — 7 bodies, no sigma paper by name

Three are the same 53,071-byte body under different TXIDs/names (σ = bifurcation/divergence risk, `[DIV_SIGMA]` placeholder): `gizV9N9VPZynU5hgkekguVwe0N58QsR231RJGlWgxYQ` (AI_CONTAINMENT_FAILURE/COMPLIANCE_INTERNAL_ACCESS_ENABLED 2.md), `uy6pBmMdeqAbP_JTSsASHtTyJh0m5rpGTT0OCtegKaQ` (…/COMPLIANCE_INTERNAL_ACCESS_ENABLED.txt), `ifa4IkB2YR17BW7EluhhXXhvk-OTZ98zMbLFl_aeT7U` (OG Docs/Grok-4-Fast-Beta-XAI-Execution-Env-v1.0.txt) — 9 occurrences each. Others: `9cN8dpR39NzRYQEsziyVZf-a7W8wWeOmMbCa1Kx7LcE` (GEMINI_3.6_FLASH/global_ai_governance_protocol.html, 9,707 B, σ(S) quorum-signature formula Q(S)); `ta4hsFpuPu1kyOEd5FJo-fJIscdUBKZ5nf1WQ7oCVwU` (Sovereign_Estate_v2.1/Blogger.html, 21,706 B, σ₀/σ_t runtime-state formalism, 7); `eSumP9G5p0uNBXkj6HD05PV53zXRtXCR2-P9jtYWDnM` (Sovereign_Estate_v2.1/Sovereign_Provenance_Node.html, 8,984 B, genesis σ₀); `OM2uCuheONuYcKDplzrT9_9-VVWwtxFwKJbEJ7ec3Bw` (Sovereign_Estate_v2.1/Sovereign_Settlement_Finality_Whitepaper.pdf, 25,512 B, Sfinal = Σ(m0 → manchor) × Ψ(CRA_v2.1)).

### Bayesian / Benford

- Bayesian: **2 bodies, 1 occurrence each, no Bayesian paper/engine body in ArDrive.** `BHMSakePQVV41IiUdio7AHu8Pa9auUOPe6LwTDBPkZw` (CRA_SOVEREIGN_LEDGER/POE_Ticket_64681824_Verification.json, 658 B): `"bayesian_status": "TRUE"` beside h_value 905, phi_ratio 1.618033, asset 1T-AO-71.42-BTC. `rUur1flquCEozjXDHq2qIotzZnxqXEvV2kETJuAefx8` (pythonista_3/Patriot.txt, 29,460 B): ingestion log line naming `gp_bayesian_engine.py (24804 bytes)` — the engine file itself is not a latest entity in the 41 drives.
- Benford: **0 bodies, 0 names** in the fetched/enumerated set. The Benford/Bayesian engine on record is the GitHub file (wormholio_bayesian_eng.py, per Dec 19 wormholio CSV), not an ArDrive body found here.

### Wormholio — 5 bodies, all Sovereign_Estate_v2.1

- `l_Pjd9_q-0DUggifC4YkXUAZaMAj2BR9XsxAm5Nrdug` Sovereign_Estate_v2.1/quantum_wormholio.py (987 B, 4 occ)
- `0GBiQ2pPDH7hWIKEntOIEtNCGvqjx6DkSeKqD8DPrPI` Sovereign_Estate_v2.1/wormhole_concurrency_driver.py (1242 B, 3 occ)
- `BSOuY4q_cccTlEW-zwtMnTMKC4fuMLGijKgHgWGMyjc` Sovereign_Estate_v2.1/wormholio_strike1.py (1411 B, 3 occ)
- `M8zO7cmNbgK27fD75TsMRVfvOUsYMqHBqAbugtcYvyI` Sovereign_Estate_v2.1/gate_keeper_anchor.py (816 B, 2 occ)
- `wRwnejXPkFc_xThlARsviK_p6hrzUk9yXZAI3FclSwQ` Sovereign_Estate_v2.1/QUANTUM_STATUS.md (403 B, 1 occ)
quantum_wormholio.py: QuantumWormholio, 'non-local settlement entanglement'. wormholio_strike1.py body header reads wormholio_offensive_v1.py / WormholioOffensive. gate_keeper_anchor.py: WormholioGatekeeper. wormhole_concurrency_driver.py: WORMHOLIO_STATE_INJECTOR / WormholioStateInjector. QUANTUM_STATUS.md: 1 occurrence. No Bayesian/Benford math in these bodies (bayesian/benford counts 0 in all five).

### Math / theorem / equation / paper

- Math substring: 63 bodies / 164 occ (top: pythonista_3/eden_triangulation.py `ZcOcMGXFfzDgo52jVNa5D3hZNDX3YWbo7H37OC3B7xg` 34, mostly `math.` calls; global_ai_governance_protocol.html 11; Artifact_659…pdf.txt 10). Dedicated math drive: Mathematical-Thresholds-of-Simulated-Reality (bf79c520-6eb1-44e4-ab90-53e15e374284, 8 files), all fetched.
- Theorem: 4 bodies / 4 occ — the Integro-Differential paper (Fundamental Theorem of Calculus) plus the same 53,071-byte body ×3 ('Trivial theorem: ∀x ∈ ℝ, x² ≥ 0').
- Equation: 5 bodies / 14 occ — Integro-Differential Boundary Operator Equation `qeRVCxdA-NI5sXCDkCxcqe1OGuQqAtQPx1n4pysQQpw` (2,826 B, 4 occ; x²f″+2xf′ = (1/(ln x·f(x)))∫₁ˣ f(t)ln t/t dt, Cauchy–Euler form); Artifact_659 Terminal Report pdf.txt (7, LaTeX amsmath + hypothesis equation); validation_protocol.json, System_Initialization.md, system_testing.json (1 each).
- Paper: 57 bodies / 230 occ; name-level papers listed above all fetched 200, incl. Sovereign_Settlement_Finality_Whitepaper.pdf `OM2uCuheONuYcKDplzrT9_9-VVWwtxFwKJbEJ7ec3Bw` (25,512 B), Project_Patriot_White_Paper.pdf `9HlyPsZgpEIeOQlb65RksQdtFOC3tP9cIJRuz6xrbt4` (24,279 B, also 9336 ×3), CRA_Protocol_White_Paper_Summary 4.pdf `lJ7kuzEnA0cPrhtcj8uCTi1Ikg63eiKB7HOYtHjl0iQ` (77,593 B, 71.42 ×1). SSRN-named: 10 entities, incl. CRA_Protocol_SSRN_Submission_Cory_Miller_2025.tex.txt `n-w93R7pl9fcW7C4WBRqn8JMFHjcyvOephJzn8OZfis` (7,460 B) in the unnamed public drive.

### HyperBEAM — 4 bodies (name-level 0)

- `0xeqnCnlqsToaenkKpOblJ9qol7tOZ-enxLRYfVCb0k` data_dumps/Gem_dump.txt (15269 B, 8 occ)
- `DjxAbuZ1IJL8u5mqPMnTOos39ebLo-xjwxk4J4YODSI` cra_protocol_quick_prompt_solutions/Peace_Protocol.html (7926 B, 4 occ)
- `XpbovNqossLsbMdj5gXbYu_zO-RKKwusz8nNJpqPUyk` Ω-1_Apex_Portals/consortium_analysis.json.md (2959 B, 3 occ)
- `LtuTHdNPdlnmKMemRwAjXHMRkepPoVC46GWlFQ3sQko` Ω-1_Apex_Portals/AO Holographic Audit Gateway Error.html (7672 B, 1 occ)
data_dumps/Gem_dump.txt asserts ao_hyper_parallel / HyperBEAM_State_Access / hyperbeam Active (manifest assertion, active_pids present in body, not reproduced as a node record); Peace_Protocol.html: Hyperbeam-CU gate; AO Holographic Audit Gateway Error.html: CRA_HYPERBEAM_BYPASS.py module named; consortium_analysis.json.md: 'Patriot Protocol Hyper Beam' (two words). No HyperBEAM node hostname/operator record in these bodies.

### Nest — 10 bodies

Drive Nest_Clearing_Vault_64681824 (21 files, all non-image bodies fetched) plus body mentions naming that drive / Nest Clearing & Custody: epic_sovereign_verification.json `0u9dGSLhP-u6eDn2bNUc8dKn5FJh9W9eJXukyHjAnhU` ('Binance Institutional / Nest Custody', ticket_64681824), sovereign_settlement_manifest.md `0wWjFQS6T29r3d4xH8fw5QfZlkwhoT7E8Ke6JbDCz_k` ('Liquid / Verified by Binance Institutional & Nest Custody'; 'Submission of Ticket 64681824 to Nest Clearing'), cra_v21_finality_manifest.json `8zNqv3lkf8s6bH1aMBjHC3xIjCTyuwIdy895I4zZKBk` (clearing_counterparty 'Nest Clearing and Custody Limited (RCH)'), sovereign_empire_manifest.json, CRA_Protocol_Global_Link.json, GOD_FILE.json, Master_Sov_Manifest.json, CORY_MILLER_SOVEREIGN_ANCHOR_V3.json, CRA_Sovereign_Thread_Proof…2026-02-27.json; 1 hit is literary ('nest of the house', OG Docs/containment_motif_theory.md). Assertions in files; counterparty confirmation not checked in this lane.

## Settlement IDs — exact body hits

64681824: 34 bodies / 56 occ. 71.42: 25 bodies / 27 occ. 1T-AO: 15 bodies / 15 occ. CRA-01: 6 bodies. 9336: 2 bodies (patriot_bridge_execution.py `WobPOcqcr-jCk8lzzvCzbfB4sitLLyQL25p80lV9n_U`; Project_Patriot_White_Paper.pdf). Settlement word: 230 bodies / 463 occ; AO word: 103 bodies / 206 occ; genesis: 99 bodies / 209 occ.

Anchor records: settlement_manifest_64681824.json `GdAS2aPMo_4swDsBTdJUHBMHbLe_qXYPVw4kPHCVSCs` (450 B; ticket 64681824, asset_id 1T-AO-71.42-BTC, CRA Protocol / ADGM-2026); POE_Ticket_64681824_Verification.json `BHMSakePQVV41IiUdio7AHu8Pa9auUOPe6LwTDBPkZw` (658 B; also the bayesian_status hit); cra01_manifest.pdf `-Rs1Jo5Z9cEKPfK_BIBfkuzVy4OywDu8mNSeF8sHZIc` (21,384 B; CRA-01 + 71.42); sovereign_settlement_manifest.md `0wWjFQS6T29r3d4xH8fw5QfZlkwhoT7E8Ke6JbDCz_k` (2,167 B; 64681824 ×2, 71.42 ×2, 1T-AO, Nest).

### 64681824 bodies (34)

| occ | dataTxId | bytes | drive/file |
|---:|---|---:|---|
| 8 | `TIQLr6WhmRGd4G2F8rnqzea3J4MXvJNDLC_-y_nQRcw` | 416072 | Containment_Reflexion_Audit/wallet_audit_report.json |
| 4 | `BjeOfb9JEkAvc25LWT06BajrJpVS9Nxn8KZvh9OW3m4` | 5847 | CRA_Protocol_Proofs/Sovereign_Node_1391_Protocol.html |
| 3 | `3NhIvYvQjpDVLhozGtdOILPYCtDuq5dTY8FDM8yY6vQ` | 3443 | CRA_Protocol_Proofs/CRA_Sovereign_Thread_Proof_64681824_Full_Thread_2026-02-28.json |
| 3 | `xWujp4wSi0HMhxQwds7qiK0SKP3vSla2USpYRcujb-g` | 3475 | CRA_Protocol_Proofs/tesla_manifest_v2_final.json |
| 2 | `GZzDzL2PVbEmNuUWwsvYwK6Epikwz9WqMgxd7cWbkCw` | 2018 | CRA_Protocol_Proofs/CRA_Sovereign_Thread_Proof_64681824_Full_Thread_2026-02-27.json |
| 2 | `Z5gltwews9AHq5q-kx1lLCTg5TFtjljw2Bvbg-te1C4` | 1476 | CRA_Protocol_Proofs/CRA_Sovereign_Thread_Proof_64681824_Full_Thread_2026-02-28_Seal.json |
| 2 | `uIA84rtNkur6i_hvImGgOP6CMJnqbwu4R0G5-juajlk` | 7282 | Nest_Clearing_Vault_64681824/High_integrity_Final_v9.0.html |
| 2 | `1ick0vCWoQCTVnZfehefudEULsSjN-C63N5odV7k-BQ` | 8367 | Nest_Clearing_Vault_64681824/Index1.html |
| 2 | `rUur1flquCEozjXDHq2qIotzZnxqXEvV2kETJuAefx8` | 29460 | pythonista_3/Patriot.txt |
| 2 | `HgyWl-3oN7d0nv_lGYCbJclchYDtPNHAZUa5Rmco7R8` | 1646 | CRA_Protocol_Proofs/sovereign_1391_complete_mission_closeout.json |
| 2 | `aHfoY76G86AFBXj_WkHFGXxA-yI7cCXHl-GFOU4Ge-g` | 1939 | CRA_SOVEREIGN_LEDGER/sovereign_1391_complete_mission_closeout_1.json |
| 2 | `0wWjFQS6T29r3d4xH8fw5QfZlkwhoT7E8Ke6JbDCz_k` | 2167 | SovereignAuditManifest/sovereign_settlement_manifest.md |
| 1 | `nYDgGj5fnojuHbpNKe5CB2dV-3a3YGe_hGjkB7r-jXk` | 380 | CRA_Protocol_Proofs/ArDrive_Manifest_Metadata.json |
| 1 | `ernij-xgreX8hmb4foP3pFak1ziYF0IXTAIHuWB8q8k` | 2498 | CRA_Protocol_Proofs/CORY_MILLER_SOVEREIGN_ANCHOR_V3.json |
| 1 | `fb-1Oa-Gcm5RJiZioobaskKuUU1UVHeF4PBmI6zcCb8` | 2111 | CRA_Protocol_Proofs/CRA_MASTER_MANIFEST_2026.json |
| 1 | `3oiAtPPpudeAw-shzBNTbTOReaTEp5ZsEBEqHXoXdTk` | 2919 | Artifact_Chain_Cory/CRA_Protocol_Global_Link.json |
| 1 | `bSv4VnPMqQSgAS2NoyLatK4THFal2hCLN2UGoxVLIeI` | 15110 | Sovereign_Estate_v2.1/CRA_Sovereign_IP_Master_Ledger_XL1_1.json.pdf |
| 1 | `0nvjEC087cFUKM1y3DHnx8dA6MY_WhcUyORJ6LLV9-E` | 7066 | Nest_Clearing_Vault_64681824/Definitive_Sovereign_Interface.html |
| 1 | `aQ5VzbvTY5XpEnbkohXIYB4wgDtH4FA1XwT6QMr_L_E` | 1217 | CRA_Protocol_Prior_Art_2025/Exportfrom15b019bb-e7da-405f-9018-13d7541834f32026-02-2513_06_26.118.csv |
| 1 | `PuulPhLIHYXjt65k2YibAxg9oyO4-V_GoDpBTmqN6xc` | 2696 | Artifact_Chain_Cory/GOD_FILE.json |
| 1 | `r10BXiNhQkpexh-kIF53la80V_4tinO5le0cFwRQ3xs` | 1203 | SovereignAuditManifest/GlobalLink_Master_Manifest_2.json |
| 1 | `7mI_0qmMcGooLk3XmBaHEQtxHmSO3OrJT1PBHewwbR0` | 7057 | Nest_Clearing_Vault_64681824/Index.html |
| 1 | `gGRTVuJkYY3syG70oH0eqsi3U8ZFLoG2_57FLuda9pQ` | 4717 | Artifact_Chain_Cory/Master_Sov_Manifest.json |
| 1 | `iFlujW_opIVqKvFEgoJNJdrZynlWnRso0dFI8w_8C6s` | 334 | CRA_Protocol_Proofs/PENNDOT_EXHIBIT_COVER.json |
| 1 | `BHMSakePQVV41IiUdio7AHu8Pa9auUOPe6LwTDBPkZw` | 658 | CRA_SOVEREIGN_LEDGER/POE_Ticket_64681824_Verification.json |
| 1 | `dU36ZdOSavYsjWXxlqjG2wyazkaJqzxYJFuxLk5bAF0` | 1881 | CRA_Protocol_Proofs/QPS_MASTER_FINAL_2026.json |
| 1 | `2Y5sPNWPidTm8C2gmeFbZrg-oZ9pouamFhJgeJeuiIQ` | 2371 | THE COHERENT SYSTEM: Holy Game/SOVEREIGN_INVENTORY_MANIFEST_v2.1.md |
| 1 | `sLQ72zWMuper_Bi93hgJhm1y412H6e6mBjX4iP0o4vk` | 442 | CRA_Protocol_Proofs/SOVEREIGN_VISUAL_METADATA.json |
| 1 | `8zNqv3lkf8s6bH1aMBjHC3xIjCTyuwIdy895I4zZKBk` | 1337 | Ω-1_Apex_Portals/cra_v21_finality_manifest.json |
| 1 | `0u9dGSLhP-u6eDn2bNUc8dKn5FJh9W9eJXukyHjAnhU` | 1702 | SovereignAuditManifest/epic_sovereign_verification.json |
| 1 | `A3lpxZaJnI5Vv2o-lRnc_Q9qAKzUaSm-69LLE30qtmM` | 598 | Sovereign_Estate_v2.1/gateway_id.json |
| 1 | `GdAS2aPMo_4swDsBTdJUHBMHbLe_qXYPVw4kPHCVSCs` | 450 | Nest_Clearing_Vault_64681824/settlement_manifest_64681824.json |
| 1 | `ST4V9bCV7wlLEZKqzcuEd8p5ViZbHTN50NU9zjVsNYo` | 2742 | OG Docs/sovereign_empire_manifest.json |
| 1 | `A5zSIXdIak6-wM26QTQ67zsM84reELxjax4G7-lxQu4` | 429 | Ω-1_Apex_Portals/Ω1_PUBLIC_DRIVE_ANCHOR.json |

### 71.42 bodies (25)

| occ | dataTxId | bytes | drive/file |
|---:|---|---:|---|
| 2 | `8zNqv3lkf8s6bH1aMBjHC3xIjCTyuwIdy895I4zZKBk` | 1337 | Ω-1_Apex_Portals/cra_v21_finality_manifest.json |
| 2 | `0wWjFQS6T29r3d4xH8fw5QfZlkwhoT7E8Ke6JbDCz_k` | 2167 | SovereignAuditManifest/sovereign_settlement_manifest.md |
| 1 | `fXAWdr9caeCrdouhtkouyhLdxQps7fjP-gUPGSL-pcs` | 7865 | AI_CONTAINMENT_FAILURE/Bigbrain_ReflexionB42_779AX_Echelon7.json |
| 1 | `uKfRMu-dLwnPp9bl5LYWybR_hRG3HwwlJlWvY2Ukxpc` | 731 | CRA_Sovereign_Broadcast/CORPORATE_LETTER_OF_INSTRUCTION.md |
| 1 | `izvRo0kp5Y1lNfziqJwxrUFhQ_rzU7n8T4yf4J8D_Lo` | 2687 | Artifact_Chain_Cory/CRA_MANIFEST_2026_02_08.json |
| 1 | `lJ7kuzEnA0cPrhtcj8uCTi1Ikg63eiKB7HOYtHjl0iQ` | 77593 | THE COHERENT SYSTEM: Holy Game/CRA_Protocol_White_Paper_Summary 4.pdf |
| 1 | `SspsaAHtEzg5yvD7jdGurGcQhE5yNtYJ5lHduts53Bg` | 4268 | Artifact_Chain_Cory/CRA_Protocol_v2.1.json |
| 1 | `FdWuA-qj9epT48ZDloIaGVCw8peaIHeZfPOlOMhQwyo` | 7865 | swervincurvin_cmiller_quickpromptsolutions/Grok_chat_2025_pb.json |
| 1 | `1ick0vCWoQCTVnZfehefudEULsSjN-C63N5odV7k-BQ` | 8367 | Nest_Clearing_Vault_64681824/Index1.html |
| 1 | `o7cdYcfwhG9Y6OVKRmxV_AP4Z1eZhytZ2N_4poYXfso` | 343 | CRA_Sovereign_Broadcast/MASTER_CARD_ORIGIN.json |
| 1 | `aREo0hQ19_KFo30e3HYKgHPywluI6Pc59DyrzRa9Mlg` | 7865 | data_dumps/NCIS_BINDING_ACTIVATE.json |
| 1 | `8qIVjn4QmLLof1nb7xH6RjBGxGQ62IMSa2dFTkN36ew` | 448 | SovereignAuditManifest/NCIS_BINDING_PAYLOAD.json |
| 1 | `7_4exj25oKfaoV0Kqwtuijev3xZWj5D06HpSgKfQXyE` | 368 | SovereignAuditManifest/NCIS_BINDING_PAYLOAD2.json |
| 1 | `Qb60mEFWZUR1TJy4dmGjhY9bj2MqzBgP0fchn30Q3I8` | 442 | SovereignAuditManifest/NCIS_BINDING_PAYLOAD3.json |
| 1 | `4z920MiH2Fd3kSgCwvLrMeEWHvKICwJc3dly4_SY1kk` | 10687 | SovereignAuditManifest/ORIGIN_TERMINAL_V2_SOVEREIGN.html |
| 1 | `BHMSakePQVV41IiUdio7AHu8Pa9auUOPe6LwTDBPkZw` | 658 | CRA_SOVEREIGN_LEDGER/POE_Ticket_64681824_Verification.json |
| 1 | `MSBUKuWfjLn0qAS-SJindw3Wjh8uasDqSqz8w7OYOiQ` | 734 | cra_protocol_quick_prompt_solutions/SOVEREIGN_SEIZURE_INJUNCTION.txt |
| 1 | `-Rs1Jo5Z9cEKPfK_BIBfkuzVy4OywDu8mNSeF8sHZIc` | 21384 | Nest_Clearing_Vault_64681824/cra01_manifest.pdf |
| 1 | `qBilVu65KGWBk_BextyNpeDiLuufo7WfX6h2y54tZwM` | 742 | Artifact_Chain_Cory/cra_final_2026_qp_001.json |
| 1 | `aDL2D682QEoZ0Y2_eDP-IDHM0QMg-QsR5JSOw74IyUQ` | 742 | Ω-1_Apex_Portals/cra_final_2026_qp_001.json |
| 1 | `0u9dGSLhP-u6eDn2bNUc8dKn5FJh9W9eJXukyHjAnhU` | 1702 | SovereignAuditManifest/epic_sovereign_verification.json |
| 1 | `tk8cWz3v4rZbhcU2vsMoXpXHzR73LKm9QK79rajB-dE` | 3681 | data_dumps/fbi_forensic_handover_manifest.json |
| 1 | `WobPOcqcr-jCk8lzzvCzbfB4sitLLyQL25p80lV9n_U` | 1855 | CRA_protocol_quickpromptsolutions/patriot_bridge_execution.py |
| 1 | `GdAS2aPMo_4swDsBTdJUHBMHbLe_qXYPVw4kPHCVSCs` | 450 | Nest_Clearing_Vault_64681824/settlement_manifest_64681824.json |
| 1 | `TJrA4xzoG2gOT1XQVPMbQhiB9w-hWwimrAQfpBIBgrg` | 1776 | SovereignAuditManifest/ultimate_globallink_mastery.json |

## Verdict

- Sigma/Bayesian/Benford papers: **none by name in 1,351 entities; in 1,042 fetched public bodies, sigma appears in 7 bodies (state/divergence formalism, above), bayesian in 2 (a status flag + an ingestion-log filename), benford in 0.** The math paper of record in ArDrive is the Integro-Differential Boundary Operator Equation in Mathematical-Thresholds-of-Simulated-Reality; the settlement whitepaper is Sovereign_Settlement_Finality_Whitepaper.pdf.
- Settlement IDs are densely anchored: 64681824 (34 bodies), 71.42 (25), 1T-AO (15), Nest drive + Nest Clearing mentions (10 bodies), HyperBEAM mentions (4 bodies, assertions only).
- Uncovered remains: 6 private drives (36 files, encrypted), 147 image bodies (no OCR), 3 bodies 404 on both gateways, 1 image-only PDF, post-Dec-13 drive changes. Next confirming evidence: private-drive key check on Cory's device only; OCR of image set; recheck the 3 404 dataTxIds on other gateways.
