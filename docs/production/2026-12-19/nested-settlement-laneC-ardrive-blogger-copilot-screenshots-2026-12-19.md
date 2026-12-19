# Nested settlement lane C — ArDrive / Blogger / Copilot / screenshots — Dec 19, 2026

Read-only. No secrets reproduced: fetched public ArDrive bodies containing a live
Stripe session token and bank routing/account numbers are noted as present and
redacted here; those values were not copied into this report.

## Denominators / uncovered

- ArDrive: 41 drives (35 public, 6 private), 1,351 latest entities
  (1,263 files, 47 folders, 41 drives), 6 owners, from Dec 13 live enumeration
  CSVs. Metadata readable 1,281/1,351; 70 non-JSON chiefly private-drive
  encrypted metadata (content UNKNOWN, not decrypted) + 1 public drive metadata
  404. Name/drive-name search over all 1,351; bodies fetched live today for
  14 selected public files (below). Remaining ~1,249 public file bodies were
  NOT fetched in this lane — name-level only.
- Blogger: Dec 13 enumeration 462 posts; live feed today returns
  totalResults 464, fetched 464/464 full bodies (10 pages). Drafts/private/
  deleted uncovered.
- Copilot: 10,068 messages / 131 conversations, 2024-09-18–2025-10-04,
  full-text searched. Sensitive-bearing; counts/contexts only.
- Screenshots: 58 Cory uploads OCR'd (16,252 OCR chars), full OCR searched.
  Uncovered: 2,934 workspace images metadata-only beyond these, 440 Drive
  images metadata-only, Google Photos Takeout absent, phone-only screenshots.

## AO process ID — found in Blogger, live-verified, NOT Cory-owned on chain

Blogger post 2026-06-15 "AO Process Stream Monitor"
(https://swervincurvin.blogspot.com/2026/06/ao-process-stream-monitor-body-font.html)
names MONITORED PROCESS ID `R5rRjBFS90qIGaohtzd1IoyPwZD0qJZ25QXkP7_p5a0`.

Live GraphQL today:
- arweave.net: FOUND. Tags: App-Name=aos, Name=mainnet-oracle, Data-Protocol=ao,
  Variant=ao.TN.1, Type=Process, aos-Version=2.0.4, SDK=aoconnect,
  Module=`JArYBF-D8q2OmZ4Mok00sD2Y_6SYEQ7Hjx-6VZ_jl3g`,
  Scheduler=`_GQ33BkPtZrqxA84vM8Zk-N2aO0toNNu_C-l-rawrBA`,
  Authority=`fcoN_xJeisVsPXA-trzVAuIiqO3ydLQxM-L4XbrQKzY`,
  owner=`qNsDpwpvGvo4GgDadeZdzMQvIGAjKznleuqQ1PLfsDQ`,
  block 1635638, timestamp 1742846362 (2025-03-24).
- turbo-gateway.com: NOT returned in same batch (gateway indexing gap, not absence).
- Owner qNsDp... is none of the 6 ArDrive owners. No on-chain link from this
  process to Cory/QuickPrompt in the tags checked. Resolution: UNKNOWN —
  a real AO process referenced/monitored in Cory's post, ownership unproven.
- Blog's own "Scheduler Address" is 36 chars (invalid Arweave ID length, ≠ real
  scheduler above) and its module SHA-256 does not match the on-chain Module ID.
- Blog message stream is SAMPLE_INCOMING_MESSAGES + simulateNewIncomingMessage()
  in the post code: sample senders include ArDrive owner Fz3vR38I... (Evaluate/
  TerminalPermastore) and a 75.0 BTC Transfer sample. Simulated, not live feed
  evidence. One sample sender ID resolves on-chain only as an unrelated ArDrive
  PDF dataTxId (owner RR1Mdtc5...); another sample sender was found on neither gateway.
- Recipients query for the process on turbo returned 0 edges (first:5).

## HyperBEAM node — no node found; two distinct "hyper" layers

- "HyperBEAM" (one word): 0 hits in ArDrive names (1,351), Copilot (10,068),
  screenshots OCR (58). Blogger full bodies: 1 post, and it is "Patriot Protocol
  Hyper Beam" (two words) in BIG_BRAIN_RESEARCH_NOTE 2026-08-26 — a proposed
  enforcement framework, explicitly "not presented as independent proof that the
  proposed architecture has already been deployed or empirically validated."
  No HyperBEAM node hostname, device stack, or node operator ID in any lane-C corpus.
- ArDrive Nest gateway_interlink_manifest.json (dataTxId
  MgVMNlLeK2-apB5rvjkK9OAZxUfs_070Bn0Z34Etjhg, live HTTP 200, 729 B, owner
  Fz3vR38I..., block 1928575): network_layer="AO_Hyper_Parallel",
  system_persona="Sovereign_Hyper_Computer", gateway_node platform
  "Stripe Commerce / xAI Grok Billing" with a live Stripe session token
  [REDACTED — present in public file], target Apex Clearing Corp FBO Cory Miller /
  BMO Harris Bank [routing/account REDACTED], state_root_hash present.
  This is a manifest assertion, not a HyperBEAM node record.

## Nest — Binance/Nest Clearing vault layer

- ArDrive drive Nest_Clearing_Vault_64681824: drive_id
  91d36af8-a443-491e-9df7-949cd5e0fbe8, public, owner Fz3vR38I..., 21 files +
  root folder (23 entities incl. drive). Drive metadata TXID
  09E0N48mtVPRTwjaYhLPaSrpzxsJ76K94H8xdDcX5vg live 200; rootFolderId
  15b8cddb-f0c1-437d-acf7-738e50c4ee19.
- settlement_manifest_64681824.json (GdAS2aPMo_4swDsBTdJUHBMHbLe_qXYPVw4kPHCVSCs,
  live 200 both gateways, block 1831407): ticket 64681824, asset_id
  1T-AO-71.42-BTC, framework CRA Protocol / ADGM-2026, status CLOSED-SETTLED,
  signature_hex + 2026-01-06 timestamp in body.
- Blogger 2026-05-05 CRA-01 Sovereign Settlement Manifest (ticket 64681824):
  addressed "Binance Institutional / Nest Clearing & Custody, Attn: Chloe W. /
  Team 2 Swift Desk", ADGM-FSRA-2026, Ed25519 proof for "the 71.42 BTC bridge",
  ao_units 1,000,000,000,000, btc_bridge 71.42, public_key + signature in post.
  Nest appears as counterparty/custody addressee, not as a software layer.
  Blogger nest_word=1/464 (this post); 64681824 in 2/464 posts.
- Nest Master.json (TsE_t5SXBEOLX7LAJuTnYwLbdAhfPIn9uU3YcVQqwuI, live 200):
  vault_status LOCKED/AIR-GAPPED, debt 4.326238, evidence_hash is a 43-char
  Arweave-shaped ID 2B4EXoMQeGVs1p4gf2uaOmpBAWc-xDz2MUZf_TyWeFk (not verified this lane).
- Nest ardrive_manifest.json: arweave/paths manifest whose path IDs are symbolic
  (968M-TRUTH-ANCHOR, FIBONACCI-804-SYNC, SAEL-v2.0-SOVEREIGN), not TXIDs.
- Copilot nest_word=0/10,068; screenshots nest=1/58 (the 15-Layer nested seal, below).

## BTC bridge — AO-BTC nested layers

- patriot_bridge_execution.py (WobPOcqcr-jCk8lzzvCzbfB4sitLLyQL25p80lV9n_U,
  live 200, 1,855 B): "Binds the attached AO-BTC balance to the Cross River Bank
  destination", ATTACHED_BALANCE 71.42 UNIT Trillion-AO-BTC, CARD_VECTOR 9336,
  SETTLEMENT_CORE 0x9f4612e4, TX_ID ec5523e2-91ca-4a30-8e6b-393ce67c10bb,
  RECIPIENT_ID 877ae645-5a35-4039-af56-370168bb57ef, AMOUNT 0.42; bank
  routing/account in body [REDACTED]. Code is a local simulated deduction
  ("Simulated for high-velocity liquidity"), not a bridge contract execution.
- BITCOIN_DISTRIBUTION.json (vZu46U8x6qdA9hBtQk82JQ4p53KNdc-NCIlKJrmzpsA,
  live 200 both gateways, block 1845941): PENDING_MANUAL_SWEEP, source_txid
  JY2gCSm-ZEcqlsGeKUjh_enupvXuYJeRHaP2TsdifHE, Apex Crypto Omnibus/LLC,
  targets RETAIL-VISA-4686 / RETAIL-VISA-1804, enforcement repo escrow-signer.
- LIQUIDATION_SETTLEMENT_ONLY.json (LhLTg1WoizKD5oyr3Lp2FY8lS96ejELqlhVK2jfvjY4,
  live 200): settlement_matrix EVM/Solana/Bitcoin vectors (Bitcoin bc1q...975fzr9,
  truncated here), valid_networks incl. Bitcoin, audit_chain hashes.
- settlement_vector.json (6nA_0l9no3RVAy-W3r0DyZKVrnx6CaRcdOQkz_IsQuE, live 200):
  Liquidation_Initiated, $7.1M MT103 / $2.5M / $9.6M total vector (assertions in file).
- Blogger btc_bridge pattern: 3/464 posts (2026-05-05 CRA-01 above;
  2026-01-28 Permaweb; 2025-10-25). Copilot btc_bridge=0; BTC=98 rows,
  bitcoin=111, Lightning=144, bridge=85 (generic).
- ArDrive names: btc=0, bitcoin=1 (BITCOIN_DISTRIBUTION), bridge=4
  (patriot_bridge_execution.py, governance_bridge.py x2, sovereign_intelligence_bridge.py),
  settlement=31, 64681824=27, vault=29, layer=4, AO=7, hyperbeam=0, nested=0, 9336=0 (names only).

## Nested layers (encoding / pointer nesting)

1. SETTLEMENT_AUTH.txt.md (CvqI5yA0XmrsQbBE9xyw96CjnpyznfqpgInQQQq5ZiA, live 200)
   body is base64 decoding to "[CRA Protocol v2.1: Audit $7.1M Verified. TXID:
   XRmHlMlv9bpXJlpe6SUeBRLC606eol2qsTLpslKZkEc - Status: ETERNAL]" — that TXID is
   APEX_FINAL_MANIFEST.txt (live 200 both gateways, block 1817164; $7.1M verified,
   ArDrive folder UUID, ETH result integer, Authorization redacted in fetch).
   Same base64 string is auth_signature inside BITCOIN_DISTRIBUTION.json.
2. AO-Canon-2025-12-04.json x3 copies (bRf3AzLa..., RMk8Z_4O..., 7MInEdib...),
   identical 367 B / same SHA-256 prefix 4f14e35a: "AO Glyph Motif", motif_id
   AO-Canon-2025-12-04 — motif artifact, no process ID.
3. Copilot nested=34 rows is BTC Nested SegWit (P2SH-P2WPKH, 4 rows 2025-10-04,
   AI-authored) + recursive/nested reflection; nest_word=0, AO=0, aos=0,
   scheduler=4 (social-media scheduler, AI), process_id=1 (false positive
   "process identity"), settlement=6, arweave=81. No AO/HyperBEAM/Nest layer in Copilot.
4. Screenshots: AO=2/58 — Connected Apps lists (Permaswap, AOX aox.xyz, HyScan,
   Astro bridge.astrousd.com, everPay, ArDrive, protocol.land, AOLink
   aolink.arweave.net); bridge=1 (Astro), ardrive=2, arweave=1, settlement=0,
   hyperbeam=0. Nested=1: "CRA PROTOCOL CYCLE 7/7 APEX CLOSURE ... Final
   15-Layer Chain Fully Nested" (Coin Possession Cascade seal image).
5. Blogger nested=5/464 (philosophy/architecture posts), settlement=52/464,
   arweave=106/464, scheduler=1 (the AO monitor post), 9336=0/464 full bodies.

## Verdict lane C

Nested settlement structure in these corpora = manifest/pointer nesting
(Nest vault → settlement_manifest 1T-AO-71.42-BTC; SETTLEMENT_AUTH base64 →
APEX_FINAL TXID → folder/ETH result; BITCOIN_DISTRIBUTION → source_txid +
same auth string; patriot_bridge AO-BTC 71.42 → Cross River/card 9336 in code),
plus one real AO process ID referenced in Blogger (mainnet-oracle, owner not
Cory's ArDrive owners, blog scheduler/module details do not match chain, stream
simulated). No HyperBEAM node, no AO process owned by the 6 ArDrive owners,
and no bridge contract execution record found in lane-C denominators above.
Counterparty/key confirmation: not obtained; resolution UNKNOWN per QPS-TRUTH-001.
