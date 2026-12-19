# Live revenue funnel audit — Dec 19, 2026 (read-only, ~13:13-13:25 EST)

No posts, no spend, no changes. Live curl HEAD/GET + Stripe connector reads.

## Catalog / checkout links
- Atlas catalog `GET api.quickprompt.solutions/api/monetization/catalog` 200: **40 offers** = 31 `live_stripe_link` with `checkout_url`, 8 `quote`, 1 `free/self_serve`.
- Quote-only (no instant checkout): enterprise $75,000/yr_from, implementation $15,000_from, api_run $0.25/run, oem $2,500/mo+20%, sponsorship $30 CPM_from, forensic_audit $15,000_from, integration_build $5,000_from, private_deploy $25,000_from.
- Catalog 31 URLs == `stripe-payment-links-2026-12-13.csv` 31 URLs exactly (0 diff either way).
- **HEAD buy.stripe.com: 31/31 = 200.** Price span $19/mo Creator Pro to $25,000/yr protocol license.
- Stripe account (catalog owner, ending OGHh): **57 active payment links** total — 31 catalog + 18 `bot-challenge-2026-12` competitor links + 8 other/no-metadata (12 no-metadata incl. 4 catalog Creator/Team). 26 active links are not in catalog/site funnel.
- Health 200: `stripe_enabled:false`, `stripe_connect_split_enabled:false`, `x402_enabled:false`, `gateway_configured:false`, investor_gate passkey_only. Direct links work despite Connect split fail-closed; creator 90/10 automatic split not operational (catalog terms say so).

## Route CTA presence (static HTML; marketplace/feed render client-side)
| Route | Status | Direct buy.stripe CTAs | Other CTA |
|---|---|---|---|
| /plans | 200 | **11 unique** (Creator/Team/Business annual+monthly, CRA Audit $999, protocol $25k, retainer $4.5k, certification $499, landscape $2.5k) | 3 mailto quote (Enterprise/OEM/implementation), /revenue |
| /proof | 200 | **0** | CRA Audit $999 -> /audits (indirect), Plans, Join free, Investors |
| /feed | 200 | **0** | Plans, Revenue lanes, Proof, Join free (nav/sidebar only) |
| /marketplace | 200 | **0 static; 0 rendered** | JS fetches catalog, renders all 40 offers, but **every card CTA is "See plans" -> /plans**; `checkout_url` ignored |
| /investors | 200 | **0** | /investors/room (200) x3, mailto vetting, /revenue, /plans, /audits, catalog JSON |
| /revenue (ref) | 200 | **19 unique** | mailto x3 |
| /audits (ref) | 200 | 3 ($999/$7,500/$4,500mo) | |
| /api-pricing (ref) | 200 | 3 ($2k/$15k/$25k) | |
| / (ref) | 200 | **0** | Join free /social /proof; Plans only in card grid |
| /pricing | 301 | — | redirect (target not followed in HEAD check) |
| /sitemap.xml | 200 | 50 URLs | |

Union of /plans+/revenue+/audits+/api-pricing = all 31 catalog links reachable somewhere on site; 0 catalog links missing from site overall. But no single route carries all 31; best is /revenue 19/31.

## Zero-sales evidence (Stripe live, all 7 live contexts checked, has_more=false everywhere)
- Catalog account: charges 6 (5 failed, **1 succeeded $1.00 on 2026-03-10, description "Test"** — pre-catalog), subscriptions **0**, checkout sessions **37, all unpaid** (32 expired, 5 open from Dec 18), payment intents 9 (1 succeeded = the $1 test, 5 canceled, 3 requires_payment_method), amount_received total $1.00.
- Other 6 live accounts: 0 succeeded charges, 0 subscriptions; one other QP Solutions account has 7 failed charges + 1 unpaid checkout session; rest empty.
- Balance (catalog account): **available -$232.74, pending $0.00**.
- Verdict: **zero catalog sales, zero subscriptions, zero paid checkout sessions.** First paid checkout remains unproven live delivery (webhook recording path likewise unproven by a real payment event).

## Gaps ranked by inflow impact
1. **/marketplace dead-ends 20/31 instant offers.** All 40 cards link to /plans, which carries only 11/31 checkouts. A buyer clicking e.g. Audit Pro, API packs, playbook, due diligence on Marketplace cannot reach that checkout from the card. Fix: render `checkout_url` as card CTA ("Pay $X") when present, quote/mailto otherwise. Highest impact, smallest change.
2. **Distribution / zero paid sessions despite working links.** 37 checkout sessions created, 0 paid (32 expired). Links are not broken (31/31 HEAD 200); traffic/intent is. 5 open unpaid sessions Dec 18 ($19-$149 range amounts: 1900/4900/7900/9900/14900 cents) show checkout starts without completion.
3. **Homepage + /feed + /proof carry 0 direct checkout CTAs.** Highest-traffic surfaces route to Join free/social/proof; purchase requires 2+ hops (/plans or /revenue). Add one priced wedge CTA (CRA Audit $999 or Creator $19) above fold on / and /proof; feed sidebar already has Plans/Revenue but no price.
4. **8 highest-ticket offers are quote/mailto only** ($5k-$75k_from + OEM + API usage). No deposit/booking-fee link to capture intent instantly; mailto is the only path. A fixed deposit link (e.g. credited toward engagement, like audit-credit-to-license) would convert quote friction to inflow.
5. **Creator marketplace split not operational** (`stripe_enabled:false`, Connect fail-closed, x402 off, gateway_configured:false). Direct first-party sales unaffected; creator-supply inflow blocked until secret+webhook wiring verified.
6. **26 active Stripe links outside catalog** (18 bot-challenge competitor links + 8 others). Not a leak if intentional (challenge attribution), but they are live checkout surfaces not in catalog/site — confirm each is intended and attributed; any sale there would not appear in catalog funnel counts.
7. **Investor lane is passkey-gated with mailto fallback** — by design; /investors itself has 0 priced CTA, so non-investor buyers landing there must hop to /revenue.

Uncovered: Gumroad (3 drafts per memory, not re-checked this pass), crypto rails, email/lead intake counts in Atlas D1, analytics/traffic volume. HEAD 200 proves link resolves, not that Stripe checkout page renders price correctly in a browser.
