# Contract stack — wiring means live (Dec 19, 2026)

## Live now (verified)
- Atlas Worker deployed: 572,213 bytes, sha256
  f3909b7b25f2477c996f2c5fc979be1f94a8507b9ea90d161885e5ce4f0e9c18,
  cron schedules true, secret deploy args deleted, KV chunks deleted.
- GET https://api.quickprompt.solutions/api/stack/status → HTTP 200 with
  `contract_stack`: 9 modules (GLX-USD token, GLXController, 2-of-3 multisig,
  DPoS staking, escrow, treasury, token-weighted governance, Arweave anchor
  registry, intent registry), authority = multisig owns governance +
  administers controller, deployer locked out.
- Health 200, site 200, /nope 404.
- Tests: contract-stack 6/6, kernel-math 45/45, hardening 10/10,
  governance-bots 34/34.
- State stated live, truthfully: "wired + tested locally Dec 19; no live
  deployment, no keys, no funds"; deployed address UNKNOWN until Sepolia run.

## NOT deployed (gated — Cory decisions/keys required)
No contract was deployed to Sepolia or mainnet. Exact checklist to go live:

1. **Signers/threshold**: name the 3 multisig signer addresses (2-of-3).
   Cory is signer 1; name signers 2 and 3. Hardware wallets preferred.
2. **Decimals**: 18 (ERC20 standard) vs 6 (USD-stablecoin convention).
   Freeze before deploy; cannot change after.
3. **Supply cap**: maxSupply value (non-zero; script refuses zero).
4. **Burn/pause acknowledgment**: burn-from-any-holder + pause are
   freeze/seizure-grade, multisig-governed, monitored. Cory confirms.
5. **Deployer wallet**: Sepolia ETH for gas (faucet), private key entered
   only via secure entry / Cory's own terminal — never in chat.
6. **Safe/multisig address** on Sepolia from step 1 (env: required, script
   refuses missing/zero).
7. **Run sequence** (tri-demo PR #2 / contract-stack): token (temp
   controller, zero supply) → set cap → GLXController(token, Safe) →
   rotate centralController → transfer ownership to Safe → read-back verify
   owner()/centralController()/cap. Script refuses non-Sepolia networks.
8. **Drills on Sepolia**: multisig mint, pause/unpause, escrow
   release/refund, stake/cooldown, cap enforcement, deployer-lockout proof.
9. **Record**: deployed addresses + tx hashes into provenance registry,
   Atlas stack status updated from UNKNOWN to Sepolia addresses, re-anchor.
10. **Mainnet gate**: independent audit + counsel on fiat-backing /
    stablecoin licensing; reserves + redemption live before first mint.
    Mainnet network choice is Cory's (UNKNOWN in records).

Money: no funds moved. First revenue proof remains first completed checkout.

## Update Dec 19, 2026 — signers selected + verified
Cory selected 2-of-3 Sepolia EOAs: cmiller.cb.id
0xeEBdcafB98ca78cD90C78260E8f84ad57176a430 (EOA, mainnet nonce 5,
0.00462293 ETH), supremecory.blockchain
0x48737E22C4B87a904C770C757A93d5fDEb927A0D (EOA, nonce 0),
Coinbase Wallet 0xd7530EA5E72A2f7c5a54ab54F2F0f5b38b38E972 (EOA, nonce 0).
Checksum casing corrected for latter two (same addresses).
Excluded swervincurvin.base.eth 0x421949B526e7e215a64E88E6F4cEE6ABd10a2500:
61-byte proxy Ethereum/Base, no Sepolia code, 0.05 Sepolia ETH.
All three selected: 0 Sepolia ETH — faucet top-up needed.
Config: contract-stack/config/sepolia-signers.json; deploy script
contract-stack/scripts/deploy-sepolia.js (Sepolia-only guard verified,
preflight stops at no-deployer-key). Pushed to tri-demo PR #2 branch
feat/glx-sepolia-deploy-setup commit 0e2cd6d. Remaining gates: supply cap
value, burn/pause acknowledgment, faucet top-up, deployer key via secure
entry. No live deploy, no keys, no funds.

## Update 2026-12-19 08:17 EST
- GLX_MAX_SUPPLY set by Cory: 10,000,000 GLX-USD = 10000000000000000000000000 base units (18 decimals). Wired in config/sepolia-signers.json + deploy-sepolia.js default (env override retained).
- tri-demo PR #2 squash-merged to main: dae404021fcf1ade1069b94fb6af3c4b70d03801
- globallink-dpos-llp-mvp PR #2 squash-merged to main: 0fa0c75c8f2f43495f44f9146c1d1db28ba0dfc0
- Local tests 2/2 pass. No Sepolia deploy: still needs Safe creation/address, faucet-funded deployer + signers, burn/pause acknowledgment.
