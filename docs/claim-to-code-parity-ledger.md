# Claim-to-Code Parity Ledger

Owner: Cory Miller / QuickPrompt Solutions. Site: quickprompt.solutions,
api.quickprompt.solutions. Canonical Stripe account: acct_1SWSFl91rcBNOGHh.

Rule: every public claim maps to code or a live endpoint, with an honest
status. Landing pages stay concise; detail lives in Terms/policy pages
(`/policies/*`). No claim is upgraded without a live check.

Status key: LIVE = verified running · PROTOTYPE = code exists, not fully
wired · SPEC = documented, not implemented · NOT ENABLED = built, gated off.

| # | Public claim (landing copy) | Code / live evidence | Status |
|---|---|---|---|
| 1 | AI governance with creator ownership built in | CRA gate in Atlas + site Worker; Creator Ownership Policy `/policies/creator-ownership` | LIVE |
| 2 | Human approval on consequential actions | Deny-by-default mesh, dual-signed missions; `GET api.quickprompt.solutions/api/mesh/status` | LIVE |
| 3 | CRA Protocol: authority, provenance, external-finality checks | CRAprotocol `gate.py`, CRA × SAEL v1.0.1; `/governance`, `/proof` | LIVE |
| 4 | $999 CRA Audit, 48-hour, credited toward a license | Stripe Payment Link on `/audits` and money strip; receipt generator tests 6/6 | LIVE (zero sales to date) |
| 5 | Creator Pro $19/mo; Team/Business/API packs; 42 offers | `/plans`, `/store`, catalog API; Stripe hosted checkout | LIVE (zero settled sales) |
| 6 | Published creator share 90% of direct creator sales | Payments Policy `/policies/payments` (take-rate 10%); automatic Connect split not operational — creators use own payout arrangements | LIVE as policy; split NOT ENABLED |
| 7 | Seal work with SHA-256 fingerprint; attribution recorded | `/verify`, `/provenance`; seal is a fingerprint record, not authorship proof by itself | LIVE |
| 8 | Prompt Studio: five providers, any model ID, keys stay in tab | `/studio`; BYOK per-request, keys never stored | LIVE |
| 9 | Agent Mesh: Atlas, governed bots, Supreme Intelligence | `/mesh`, `/bots`; bot fleet deny-by-default, propose-only | LIVE |
| 10 | Copilot BYOK endpoint, $0.01/completion metered | `api.quickprompt.solutions/v1/models`, `/v1/chat/completions`; upstream general model not bound — deterministic CRA gate model disclosed | LIVE (gate model); upstream NOT ENABLED |
| 11 | Ollama Cloud allowlisted as BYOK upstream | Atlas provider allowlist; local Ollama not a production upstream | LIVE (allowlist); no key bound |
| 12 | Live hub from pulse/feed endpoints | `/hub` hydrated from `/api/pulse` + `/api/feed/public`; zero mock data | LIVE |
| 13 | Corpus index: blog, archives, repositories | `/archive`, `/engine`; 107,443-entry filename index; content search not yet built | PROTOTYPE |
| 14 | Settlement reconciliation (FastAPI) | settlement-reconciliation-monitor; `/api/pulse`, `/api/feed/public` served via Atlas | PROTOTYPE |
| 15 | x402 stablecoin rail | Self-hosted verify/settle deployed; `x402_enabled:false`, blockers: relayer key, wallet test | NOT ENABLED |
| 16 | SAEL v1.0.1 licensing | Spec + governance module merged in CRAprotocol | SPEC |
| 17 | Enterprise/OEM private deployment by quote | `mailto:info@quickprompt.solutions` intake | LIVE (manual) |
| 18 | Donations via PayPal/Cash App | `/donate`; not tax-deductible | LIVE |
| 19 | Sponsored placements, labeled, human-only impressions | `/ad-revenue`; signed-in adults, viewable ≥1s, cap 3/hr | LIVE |
| 20 | Zero settled sales / zero Stripe inflow to date | Stripe watch, 4 of 6 accounts readable; stated plainly, never dressed as revenue | LIVE (honest zero) |

| 21 | Terms of Service at `/terms` (direct 200, was 301) | TERMS_BODY in site Worker; IP/SAEL v1.0.1, acceptable use, liability, PA governing law; contact info@quickprompt.solutions | PREPARED (local 200; live after merge+deploy) |
| 22 | Privacy Policy at `/privacy` + `/policies/privacy` | Supplied Dec 22, 2026 text verbatim except contact swapped privacy@ -> monitored info@quickprompt.solutions per the text's own note; PBKDF2 password hashing verified in Atlas worker; Stripe holds card numbers | PREPARED (local 200; live after merge+deploy) |
| 23 | Disclaimer at `/disclaimer` (was 404 live) | DISCLAIMER_BODY; LIVE/PROTOTYPE/SPEC/NOT ENABLED labels; no legal/financial advice | PREPARED (local 200; live after merge+deploy) |
| 24 | Security & disclosure at `/security` (was 404 live) | SECURITY_BODY; disclosure to info@quickprompt.solutions; no credential exposure | PREPARED (local 200; live after merge+deploy) |
| 25 | About at `/about` | ABOUT_BODY replaces KV landing about; QuickPrompt Solutions LLC, Cory Michael Miller, live links only | PREPARED (local 200; live after merge+deploy) |
| 26 | Compact legal footer row on every Worker page | FOOT legal nav: Terms / Privacy / Disclaimer / Security / About; sitemap entries added | PREPARED (verified in local render) |

## Copy rules applied (2026-12-22 cleanup)

- Landing: one factual line per claim; slogans removed ("Create together.
  Keep your credit. Govern the AI.", "humanity-run", "never a slower
  platform", repeated ownership guarantee paragraphs).
- Footer: one line + Policies link + compact legal row (Terms / Privacy /
  Disclaimer / Security / About). Ownership/payment detail only in
  `/policies/creator-ownership` and `/policies/payments`.
- All public contact is info@quickprompt.solutions (monitored); cory@ is
  personal business and is not published as a platform contact.
- Offers, prices, and checkout links unchanged (href/price inventory
  verified identical before/after; only policy links added).
- Runtime slogan-rewrite chain in the site Worker simplified to
  "Governance controls scale with risk."
