# Revenue optimization cross-reference — Dec 19, 2026

Live: `GET /api/stack/status` → `revenue_optimization`; `GET /api/monetization/catalog` → `optimization` + proof fields on 7 high-ticket offers.

## Computed catalog
- 40 offers: 31 live Stripe links (77.5%), 8 quote, 1 free.
- Entry live <$100: 7. Recurring live: 11. High-ticket live ≥$2,500: 11.
- Funnel: free → Creator Pro $19 → CRA Audit $999 → retainer $4,500/mo → protocol license $25,000/yr → enterprise quote.

## Asset lanes (13, denominators in live payload)
Governance, code/Pythonista, media, manifest/registry, settlement (internal only), Stripe rails, contracts/GLX, blog/podcast, unclassified other 22,679, data+documents, chip sim/RTL, ArDrive, Copilot (unmonetized by design).

Denominator discipline: 107,443 + 7,905 + 519 + 1,492 is NOT an asset count — overlaps/deltas in stack status. Class counts multi-label, filename-only; bodies/ownership/publishability UNKNOWN until hashed.

## Gaps found
- Media 50,202 = largest class; cleared/publishable inventory behind offers = 0.
- Other 22,679 (21.11%) fully unmonetized; classifier v2 local next.
- Registry 344/107,443 = 0.32%; proof now attached to protocol/diligence/insurance/audit-pro/vendor/retainer/archive offers.
- Archive offer text 386 entries vs 462 enumerated posts — reconcile before republishing count.
- Chip + GLX have no named offer; routed via repo/protocol/private-deploy lead path, no new Stripe link created.
- Zero settled sales. Blocker is distribution/conversion, not catalog/checkout plumbing.

## Blockers ranked by inflow
1. First checkout/settlement proof. 2. Connect split secrets (fail-closed, direct links unaffected). 3. Investor email-ownership decision. 4. Gateway secrets. 5. Sepolia Safe/faucet/deployer. 6. Asset bodies unhashed.

## Verification
38/38 Atlas suites green; new test-revenue-optimization 16/16. Worker 597,858 B sha256 cb59f2f6…b7a75 deployed, cron true. Live stack/catalog/health/site/plans/proof 200, api/nope 404.

## Funnel audit + fix
- Checkout links HEAD 31/31 200. Zero catalog sales: 37 checkout sessions all unpaid (32 expired, 5 open Dec 18), 0 subscriptions; only succeeded charge is $1 test Mar 10, pre-catalog.
- Leak found: /marketplace rendered all 40 offers but every CTA went to /plans (11/31 checkouts), dead-ending 20 instant offers.
- Fix deployed live: marketplace cards now direct `Buy $X` to validated buy.stripe.com checkout_url, free→/join, quote→mailto quote request. Site tests 16/16 + 28/28. Worker 334,392 B sha256 4c5c1fba…95ff7. Live /marketplace 200 with Buy logic; / /plans /proof /feed /revenue 200, /nope 404.
- Remaining funnel gaps: homepage/feed/proof 0 direct checkout CTAs; 8 high-ticket quote-only (deposit link candidate); 26 active Stripe links outside catalog (18 bot-challenge + 8 other) need attribution confirmation.
