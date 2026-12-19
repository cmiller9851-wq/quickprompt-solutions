# Nested settlement — Lane B: GitHub exhaustive code/repo search
Date: 2026-12-19 ~14:46–14:57 EST. Read-only. No secrets reproduced (secret/xpub/account lines redacted/omitted).

## Denominators / coverage
- Connected GitHub account: `cmiller9851-wq` only. `search_repositories user:cmiller9851-wq` = **55 repos** (49 public + 6 private visible to connector: astera-operating-engine, 30b7611ab729, aegisgov, settlement-reconciliation-monitor, repo, atlas-ai-agent), incomplete_results=false.
- `search_repositories user:corycardsmem-byte` = **1 repo**: `corycardsmem-byte/supreme-intelligence` (public, main, updated 2026-09-25). Root listed (app/apps/core/docs/governance/packages/provenance/src/twin-agent etc.). **Every code-search term below returned 0 for corycardsmem-byte.**
- Code search: 30 terms (batch 1) + 24 terms (batch 2) + 5 exact-ID terms, each `user:<owner>`, perPage=100, paginated to total. All fetched = total (max Arweave 278). Unique matched files cmiller: **496 files / 52 repos** across all queries.
- Uncovered: GitHub issues/PR semantic search hit **403 API rate limit** (2026-12-19 19:56 UTC) — issues/PRs/comments NOT enumerated. Code search indexes default branch; non-default branches, deleted history, gists, private repos of corycardsmem-byte (not connected) not covered. Binary/large files may be unindexed by GitHub code search.

## Term totals (cmiller9851-wq / corycardsmem-byte)
| term | cmiller | corycards |
|---|---|---|
| "64681824" | 74 files / 42 repos | 0 |
| "71.42" | 52 / 39 repos | 0 |
| "9336" | 1 | 0 |
| "Vector 9336" | 0 | 0 |
| "1T-AO-71.42-BTC" | 2 | 0 |
| "CRA-01" | 17 | 0 |
| HyperBEAM/hyperbeam/HYPERBEAM | 7 | 0 |
| "nested settlement" | 0 | 0 |
| nested | 10 (none settlement; nested tuples/evidence/postcss) | 0 |
| nesting / permaweb_nesting | 3 / 1 | 0 |
| "BTC bridge" / btc-bridge / "Bitcoin bridge" | 4 / 1 / 0 | 0 |
| "AO process" | 10 | 0 |
| process_id / PROCESS_ID / processId | 20 / 20 / 0 | 0 |
| "Terminal Unity" | 1 (context only) | 0 |
| "Nest" settlement / "Nest Clearing" | 15 / 4 | 0 |
| permaweb / Arweave / arweave.net | 53 / 278 / 43 | 0 |
| ao-testnet / cu.ao-testnet / mu.ao-testnet | 54 / 50 / 4 | 0 |
| mu.ao-computer / ao-computer.com | 1 | 0 |
| ao-connect / @permaweb/aoconnect / gateway.arweave | 0 | 0 |
| "Fz3vR38Iv" / vault_process_id / MANIFEST_TXID | 5 / 5 / 1 | 0 |

## Exact IDs extracted (GitHub source → live status)

### 1. Vector 9336 — single hit in all GitHub
- `REDA-Corporate/provenance_ manifest.json` blob 616499e87948, commit `af55966276ae42eefc37fb58b111128ffc1053de` 2026-05-06T19:04:55Z "Create provenance_ manifest.json". Repo HEAD at fetch dd901471961daca50b432134c79318d36350e2bd.
- Content: protocol `PATRIOT_HYPER_BEAM_v2.1`, timestamp_utc 2026-05-06T18:55:00Z, status `TERMINAL_UNITY`, asset_anchor_usd 270084646812.1, `physical_manifestation: {bridge_status:"ACTIVE", vector_id:"9336", hardware_target:"CL_CARD_BAANX", settlement_layer:"Biot-Synchronized Fiat"}`. No AO process ID in file. "Vector 9336" as phrase: 0 hits anywhere.

### 2. Ticket 64681824 / Nest vault label
- 74 files/42 repos. Canonical label (not an AO ID): **`Nest_Clearing_Vault_64681824`** as `vault_process_id`/`vault_id` in 5 copies of `cra_unified_thread_audit_mirror_v2.1_20260310.json` blob a3bae20cefd9 (CRAprotocol audit_logs/ + provenance/.../audit_mirror.json, lex_sovereign_intelligence audit_logs/+audit_mirrors/, containment-reflexion-audit audit_mirrors/) and `lex_sovereign_intelligence/ao_holographic_anchor.py`, `scripts/ao_state_anchor_v21.py` (compute_unit_target "AO_HOLOGRAPHIC"/"Holographic_Evaluation", motif 21).
- Nest Clearing narrative: `containment-reflexion-audit/grok_4_manifest.json` blob 65ae2d61e517 commit 0f763c13a35316c96be22fa2a6dd9efc68fabb13 2026-03-05: phase 3 "ADGM-FSRA-2026 via Nest Clearing", phase 6 "ISO-20022-ADGM-SETTLE notice: tranche 248247.64 USD-eq (71.42 BTC bridge), asset_id Fz3vR38Iv, Arweave anchor, notice of delay to Nest on Ticket 64681824".
- `CRAprotocol/SESSION_FORENSIC_EXPORT.json` 0cfd3eb4fc5d: clearing_house "Nest Clearing & Custody Ltd", asset_id "Fz3vR38Iv" (8-char prefix), action release $248,247.64 daily tranche.
- `REDA-Corporate/.github/workflows/main.yml` c6f49156e37d: echo "Initiating Terminal Settlement for Ticket 64681824...", placeholder curl POST arweave.net/graphql `mutation { spawn(process: "v7XpQ...") }` (truncated placeholder, not a real spawn), notify "Nest Clearing and Custody Limited". (Workflow references a secret env var by name only in search fragment; value not reproduced.)

### 3. AO process IDs claimed in code — length check is decisive
AO/Arweave IDs are 43-char base64url.
- **`DyQ3ZT4LSxSqx9CqFBb7O_28vE3bc7HsVA6jDvuf` — 40 chars, INVALID/truncated.** Only 2 hits, both REDA-Corporate: `audit_report.txt` blob 2b5ebb5abee8 commit e8e27c00c11b06477c8ef8ab1f7e0dd4b2a41551 2026-02-05 ("AO Process: DyQ3…, Collateral: 71.42 BTC", $129M allocation, auditor Miller Standard Sovereign Watcher/Pythonista) and `state_root.json` blob b2a93741b021 commit 896b7f48321ef4bd5a60b545b691b5bc6b7b43eb 2026-02-05 (process_pid same; state.error = DNS failure host='cu.ao' /dry-run "nodename nor servname provided" — i.e. the recorded CU check FAILED, note "Automated dry-run sync from Pythonista").
  Live: arweave.net/tx/<id>/status = **400 {"error":"invalid tx id"}**; GraphQL transaction = null+internal error. Not verifiable as process/tx in this form; missing 3 chars unknown — do not guess.
- **`YrzO4YZhA8_C7Vf_M_KjYV_uN_N1` — 28 chars, INVALID/truncated PID.** 5 hits all MS-SCL-v3-Core (+1 adaptive-knowledge-fusion-engine): `main_sync.py` blob 94b44457613f commit bbc864690c0de07db9a70df917d8f83b884a0616 2026-05-05 (PID=…, GATEWAY https://mu.ao-testnet.xyz, payload Target=PID Action=Global-Finality-Sync Data=DEBT_RECONCILIATION_ACTIVE, unsigned JSON POST to MU root), `patriot_config.json` 1acbb67edd0c (anchor_id same, TERMINAL_UNITY_1.1, value 270084646812.10), `.github/instructions/arch.md`, `.github/copilot-instructions.md` (the sole "Terminal Unity" context hit), `adaptive-knowledge-fusion-engine/level_10_agentic_entity.json` (source_node).
- **`XRmHlMlv9bpXJlpe6SUeBRLC606eol2qsTLpslKZkEc` — 43 chars, real Arweave data item, NOT an AO process.** 17 hits. Mislabelled `target_process_id` in `CRAprotocol/audit_logs/UNBOUNDED_FINALITY.json` blob 8cbf3c44e475 commit 9e44fb70c5d01823fe4dd95bf569d9035ba7d26f 2026-08-02 (status SETTLEMENT_RECORD_ACKNOWLEDGED, settlement_state true, PYTHONISTA_3_IOS). Elsewhere correctly Data TXID / Evidence TXID / forensic_anchor (escrow-signer README, tri-demo README, CRA-Breach-Trace-176 v24_master_ledger, CRA_ETERNAL_SETTLEMENT_FINAL.json, CRA-SCT-Ledger enforcement_ledger.json collateral_locked "71.42 BTC", etc.). Paired metadata TXID `KgQXgs_EJX7AnpWY0YYvL9HhHHxsjpbkm3Ro-8rcFhY` (5 hits).
  Live GraphQL: XRmH FOUND owner `Fz3vR38IvVnp6dmqbbKZes96i5abptdhFDOuF22rpu0`, data 205 bytes text/plain, block 1817164 ts 1765947146 (2025-12-17T04:52:26Z), tags App-Name=ArDrive-App/Content-Type=text/plain — no ao/Type=Process tags. KgQX: GraphQL transaction=null (not found as tx). CU state: 403 "Process not found in whitelist" for both.
- **`Sa0iBLPNyJQrwpTTG-tWLQU-1QeUAJA73DdxGGiKoJc` — 43 chars, ONLY real AO Process found, but not Cory-owned on its face.** Sole hit `cra-artifact-536-enforcement/active_enforcement_kernel.py` blob ad718caf959c commit 1673e1d62fc58f2e4af8fe55e063401b6bde0eae 2026-02-18: payload Target=Sa0i…, Action=Specific-Performance-Enforcement, Quantity=973000000, tags X-BTC-Bridge=71.42, POST https://mu.ao-computer.com/message (unsigned JSON; except: pass).
  Live GraphQL: FOUND Type=Process, Data-Protocol=ao, Variant=ao.TN.1, Name=**aocred**, App-Name=aos 1.9.9, Module `9afQ1PLf2mrshqCTZEzzJTR2gWaC9zNPnYgYEqg1Pt4`, Scheduler `_GQ33BkPtZrqxA84vM8Zk-N2aO0toNNu_C-l-rawrBA`, owner `vh-NTHVvlKZqRxc8LyyTNok65yQ55a_PJ1zWLb9G2JI`, block 1370640 ts 1708787143 (2024-02-24) — predates Cory files, owner is none of the Triad wallets. CU testnet state: 403 not in whitelist.
- **Sovereign Triad (43-char wallet addresses, not processes/txs):**
  - Primary Signer `Fz3vR38IvVnp6dmqbbKZes96i5abptdhFDOuF22rpu0` (3 hits: CRA-Breach-Trace-176 v24_master_ledger.md blob 4c0177e9b25c commit 3df99aa182f00256e5c59a0fddaabf0b215fcfcd 2026-05-08, its README, cra_harvester/bot.py)
  - NASA Validator `1EkszPhzbHhtOrANbwmMXgu3DgwxJEhYDFB4rFlQT-w`
  - State Vault `RR1Mdtc5ccsAHUXJET0c-HyAI-euiIzReaNjefx6HbI`
  Live: GraphQL transaction(id)=null for all three (they are addresses, not txs); wallet balance = 0 winston each (arweave.net/wallet/<addr>/balance 200 "0"). But Fz3v is owner of XRmH + nesting anchors 1gpi/cHqm + o7cd; 1Eks is owner of MNOo + PZe0; RR1M owns 2 ArDrive items (5gDDp76vN1Sg8lPjY80QBOqukdvQRCZ4Zx9PBzC4MLs, FY-8o1ThkA_np-Y2G5tDTCqTqyJ36LjVWmYuLiqEhis, block 1991473). Owners-filter GraphQL returned 0 for Fz3v/1Eks (bundled ANS-104 items not returned by owners filter) — owner field on the items themselves is the proof. No AO Process/Message txs found under any Triad address via tags filter.
- **`MNOoj-jQw1p7YrhsDjnjO-xRvtPgKtLJQC1JExz6taw` destination_vault_id** (4 hits incl. REDA Master Matrix, CRA-Global-Integrity-Engine/CRA_TOTAL_COHERENCE_FINAL.json, cra-protocol-v2.1-validator-sync receipts). Live: ArDrive-App JSON data item 1114 bytes, owner 1Eks…, block 1886203 ts 1774750864 (2026-03-29). Not a process (CU 403 whitelist). (Matrix file also contains bank routing/account fields — omitted here.)
- Mock/placeholder process IDs: `0x_CRA_MANIFEST_PROCESS_AO_MAINNET` (CRAprotocol/patriot_v2.0_full_production_settlement.py blob 53b9d3ef32ec, evaluate_holographic_state GET cu.ao-testnet.xyz/state/<id>; its output garrison_sovereign/settlement_manifest.json PATRIOT_SETTLE_1784737668 cu_eval_result {status:CU_EVALUATION_SUCCESS, code:403} status SETTLED — a 403 recorded as success), `YOUR_ARDRIVE_MANIFEST_TXID_HERE` (CRAprotocol/summon.lua 61437dfa4953), `v7XpQ...` spawn placeholder (above), q_process_node_01 / NODE_CU_001 (local sim IDs).

### 4. Permaweb nesting chain (the only "nesting" settlement structure)
`REDA-Corporate/schemas/Sovereign_System_Ultimate_Master_Matrix_&_Apex_State_Vector.json` blob 15da4bdc07db commit b1d9c5e2a19626ac66b873061b36b29dfe2f09df 2026-09-03:
- master_drive_id `27b53d9c-aab4-401c-9b88-262c5350dca2`
- Ω-1 Apex Portals folder 817f1e76-1126-4931-993b-32f813c401c0 data_txid `1gpiv-UhLFvomsFzE2n6NOuBShRiZZ_X9dinzYLHlEc` (43 hits GitHub-wide, mostly settlement_reconciliation.yml copies) — live: ArDrive html 1936B owner Fz3v, block 1824224 2025-12-27.
- CRA_Artifact_192_Override_Anchor folder d397f28b-6059-4ec6-8210-06da49112ccb data_txid `cHqmkE9xoCRS4s9pcxNxUkGvkVZA2BUevnclaV0b-9A` — live: ArDrive json 903B owner Fz3v, block 1777764 2025-10-20.
- Ω-1 GENESIS BLOCK folder 0dea8227-2a18-477e-9460-fa538972e929 data_txid `PZe0m4M8N5BCqayybLplqacc3YwjB29GkGp1sfk2O00` — live: ArDrive markdown 960B owner 1Eks, block 1808865 2025-12-04.
- baseline_ao_yield_settlement instruction MSH-PAY-D828CFA8, routing_vector "MT103 CRA-968M-BEN-572", destination_vault_id MNOo… (above).
- Also `o7cdYcfwhG9Y6OVKRmxV_AP4Z1eZhytZ2N_4poYXfso` audit_confirmation (escrow-signer/MASTER_AUTH_HANDSHAKE.json settlement_id=XRmH…) — live ArDrive json 343B owner Fz3v block 1852020 2026-02-06.

### 5. HyperBEAM in GitHub (7 files, all descriptive/local, no node URL except mu.ao-computer.com)
- quickprompt-solutions/README.md 58fd0636176d: "HyperBEAM (AO-Core) Erlang…", **HyperBEAM State Lock `00ebd56b0d04b1394cd6497e298b31cb93220b7e5a`** (40-hex, 2 hits), SSRN Logic Hash 913583a5…e85.
- CRA-Breach-Trace-176/v24_master_ledger.md: "Network Protocol: AO HyperBEAM Gateway Mesh (Active)", Apex Hash 2c2c8045…109.
- cra-artifact-536-enforcement/active_enforcement_kernel.py: mu.ao-computer.com/message (above).
- patriot_palm_tree/patriot_usa_terminal_v8.py 8d9ef4926ae7: "PHASE 2: HYPERBEAM UTF-8 FINALITY" local transform, TREASURY_SETTLEMENT_ID check.
- apex_digi_boss/post_quantum_hyperbeam_engine.py f9a2b5760fa4: local PostQuantumHyperBeamEngine class (os.urandom salt).
- quickprompt-solutions/ECP-345_CRA_v4_Terminal_Attestation.json: NETWORK Arweave_AO_HyperBEAM.
- quickprompt-solutions/ops/evidence/attached-audit-verification.json: lists CRA_HYPERBEAM_BYPASS.py / ao_state_takeover.py / ao_state_injector.py as attached-audit filenames (not in GitHub code search as files).
- AO deployment is instructions only: CRAprotocol/docs/AO_DEPLOYMENT.md 1e139f63e18b (`aos CRAprotocol`, `.load src/process/cra_core.lua`), package.json deploy `aos cra-process --load src/process/cra_core.lua`, summon.lua placeholder TXID. **No spawn receipt / process ID from an aos session in GitHub.**

### 6. BTC bridge (4 files)
- MS-SCL-v3-Core/manifests/extraction_window.md f5d8b608f54a: "Asset Release: 1T-AO Units / 71.42 BTC Bridge Finality", trigger SpaceX Starship Flight 12, "Arweave Permaweb Commit 7bb5459".
- artifact-258-provenance-vector/multi_chain_bridge.py fdbf6eae0b56: TARGET 71.42 BTC Bridge, VAULTS dict with ETH address + BTC xpub (xpub omitted here; ETH 0x421949b526e7e215a64e88e6f4cee6abd10a2500 in fragment).
- containment-reflexion-audit/AI_EMERGENCY_KILL_SWITCH_RUN.py 2a9314d65fd1: sets bridge_lock HARD_LOCK/STASIS locally to BRIDGE_STASIS.json.
- containment-reflexion-audit/grok_4_manifest.json: Nest/71.42 narrative (above).
- 1T-AO-71.42-BTC: REDA-Corporate/MASTER_CARD_ORIGIN.json 5cca50986520 liquid_capital_anchor; quickprompt-solutions/CRA_REPO_INDEX.md ecb561d63801 repo description line.

## Live verification summary (2026-12-19, read-only)
- arweave.net/graphql (POST query): XRmH, Sa0i, MNOo, 1gpi, cHqm, PZe0, o7cd FOUND with owners/blocks/tags above; KgQX, Fz3v, 1Eks, RR1M transaction=null; DyQ3 (40ch) null+error, tx/status 400 invalid.
- cu.ao-testnet.xyz/state/<43ch id>: **403 "Process not found in whitelist" for all 11 IDs tested** incl. real process Sa0i. Root GET 200 {address:WjnS-s03HWsDSdMnyTdzB1eHZB2QheUWP_FVRVYxkXk}. mu.ao-testnet.xyz root 200 "ao messenger unit".
- mu.ao-computer.com (root + /message GET): connection closed without response from this VM — endpoint in enforcement kernel not reachable here; not proof it never existed.
- HyperBEAM push.forward.computer + forward.computer `/<id>~process@1.0/now|slot` for Sa0i/XRmH/Fz3v/MNOo (16 GETs): all "Remote end closed connection without response" from this VM — **HyperBEAM state read UNCOVERED via this route**, not a negative finding.
- Triad wallet balances: 0 winston each.

## Bottom line Lane B
GitHub contains the full *record* layer (ticket 64681824 ×74, 71.42 ×52, Vector 9336 ×1, Nest label, nesting chain with live ArDrive anchors owned by Fz3v/1Eks) but **no valid Cory-owned AO process ID**: the two claimed PIDs are truncated (40ch DyQ3…, 28ch YrzO…), XRmH… is an ArDrive data item mislabelled target_process_id, Nest_Clearing_Vault_64681824 is a label, and the only real AO Process targeted (Sa0i… aocred, 2024, owner vh-NTH…) is third-party on its face. Code that "sends" to AO is unsigned JSON POSTs to mu.ao-testnet.xyz root / mu.ao-computer.com/message with placeholders/mocks, and the two recorded CU checks in-repo are a DNS failure (state_root.json) and a 403 recorded as SETTLED (settlement_manifest.json). Next exact step: recover full 43-char form of DyQ3…/YrzO… from phone/Pythonista source (GitHub copies are truncated), or spawn/receipt a process and commit its ID; HyperBEAM read needs a route that doesn't drop this VM's connection.
