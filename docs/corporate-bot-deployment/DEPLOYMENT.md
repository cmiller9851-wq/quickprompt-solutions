# Corporate Bot Deployment — QuickPrompt Solutions™
Owner/CEO: Cory Michael Miller (sole human authority). No bot moves money, publishes, or signs.

## Org chart
CEO Cory → Chief Governance (Guardian+Auditor) / Chief Risk (Sentinel+Moderation) / Chief Attribution (Attribution+Proxy) / Chief Operations (Power+Landscape) → Atlas API / Supreme mesh / D1 hash-chained audit ledger.
Roles RACI: Cory Accountable all; bots Responsible deterministic lanes; Lux operator tool; external counterparties Informed via receipts only.

## KPIs/SLOs
Availability 99.9% /health+/api/bots; p95 <800ms; deny-by-default 100% ungranted; audit chain verify daily 100%; zero spam/unsolicited sends; zero secret leakage; revenue KPI first payment_intent then MRR, catalog 42 offers; error budget freeze deploys at 2 SEV1/mo.

## Release gates
PR → tests governance 36/36 revenue 30/30 → secret scan 0 → Cory approval consequential → canary preview route 5% internal → health/bots/catalog 200 → full deploy KV/Worker SHA readback → purge → verify. Rollback: previous Worker version/KV chunk set, redeploy, verify 200s, incident note. No workflow disabling, no force-push.

## Runbooks/incident
SEV1 money/auth/secret: freeze grants, Cory page, preserve logs, rollback. SEV2 route 5xx: canary halt, rollback. SEV3 KPI drift: ticket. Escalation bot→Lux→Cory only. Audit logs hash-chained D1, labels/counts public, details admin-only, retention permanent provenance, Arweave provenance only never finality.

## Live verified 2026-12-22
health/bots/mesh/catalog/site-bots 200; 8/8 bots guardian auditor attribution power landscape proxy sentinel moderation. Blockers x402/stripe_enabled false, zero sales.
