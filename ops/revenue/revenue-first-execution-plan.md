# Revenue-first execution plan

**Owner:** Cory Miller / QuickPrompt Solutions  
**System boundary:** Commercial execution is separate from CRA containment, Aegis authorization, and settlement reconciliation.  
**Status:** Operating design; customer, contract, pricing, payment, and subscription records remain to be entered from primary business records.

## Products that can be sold from the existing stack

### 1. Atlas AI Agent subscription

**Buyer:** A team that needs an authenticated AI workspace with agent workflows, corpus search, evaluations, billing, and operational monitoring.

**Existing product surface:** The Atlas repository contains plan screens, authentication, billing, Stripe checkout and webhook modules, payment-collection logic, monitoring, database migrations, and subscription-oriented tests.

**Sellable offer:** A hosted Atlas workspace with a defined plan, seat or usage limits, onboarding, support boundary, and cancellation policy.

**Revenue path:** Prospect → plan selected → quote or checkout accepted → subscription created → payment event received → access provisioned → renewal monitored → cancellation, failure, refund, or dispute handled.

**Before accepting a customer:** Set the actual plan names, prices, currency, tax treatment, billing interval, entitlement rules, support terms, refund rules, and live provider configuration. Do not infer any of these from source files. Confirm that webhook events are authenticated, idempotent, and mapped to the correct QuickPrompt merchant account.

**Primary implementation target:** `atlas-ai-agent/app/(tabs)/plans.tsx`, `server/billing.ts`, `server/payment-collection.ts`, `server/stripe-webhook.ts`, `server/stripe-monitor.ts`, and the existing billing tests.

### 2. CRA provenance and containment assessment

**Buyer:** A company that needs a bounded review of AI or data-processing workflows, provenance records, model-input handling, and audit controls.

**Existing product surface:** CRAprotocol and its related repositories contain schemas, validators, provenance material, deterministic checks, and evidence-oriented workflows.

**Sellable offer:** A fixed-scope assessment with a written findings report, control map, reproducibility package, remediation backlog, and optional retest. The offer is an assessment service. It is not a claim of damages, settlement, legal determination, ownership, or institutional recognition.

**Revenue path:** Qualified scope → statement of work → signed acceptance → deposit or invoice → evidence intake → assessment → customer deliverables → acceptance → final invoice or renewal for monitoring.

**Before accepting a customer:** Define the assessment scope, customer evidence responsibilities, data-retention rules, confidentiality terms, deliverables, review limits, and acceptance criteria. Keep public manifests and internal repository records separate from customer-owned evidence.

**Primary implementation targets:** `CRAprotocol`, `CRA-Global-Integrity-Engine`, `cra-protocol-crypto-tracer`, and the schemas and validation modules already present in those repositories.

### 3. Revenue evidence and settlement reconciliation implementation

**Buyer:** A business that needs a controlled record of invoices, processor events, settlement records, bank credits, exceptions, and reconciliation outcomes.

**Existing product surface:** `settlement-reconciliation-monitor` contains a local-first evidence vault, hash tracking, lifecycle assessment, settlement gates, reconciliation logic, and an execution boundary that does not submit funds. The integrated workflow was tested and pushed on `quickprompt/revenue-evidence-engine` at commit `c26c6565cc4ccc78c494b8cca07ccb086497cdbe`.

**Sellable offer:** Paid implementation and managed reconciliation support. The service imports customer-authorized records, links invoice and processor events, records settlement and bank evidence, opens exceptions, and produces a reconciliation report.

**Revenue path:** Discovery → data-source inventory → fixed implementation quote → signed authorization → evidence import → reconciliation → exception review → customer acceptance → recurring monitoring.

**Before accepting a customer:** Confirm the data sources, access roles, retention period, destination ownership, supported rails, reviewer responsibilities, and escalation process. The system must remain an assessment and reconciliation boundary. It must not become a payment executor or signer merely because it handles settlement evidence.

**Primary implementation targets:** `backend/app/services/business_lifecycle.py`, `backend/app/services/settlement_protocol.py`, `backend/app/services/settlement_workflow.py`, `backend/app/services/execution_boundary.py`, and the append-only evidence storage layer.

### 4. Enterprise AI systems architecture and hardening

**Buyer:** A company that needs architecture review, reproducible CI, provenance controls, secure deployment boundaries, and operational runbooks.

**Existing product surface:** The 43-repository stack contains reusable architecture patterns across QuickPrompt Solutions, CRA, Atlas, Aegis, and settlement-reconciliation.

**Sellable offer:** A paid architecture engagement with a defined repository scope, threat model, control matrix, implementation patch set, and handoff runbook. This is professional services revenue, not an implied license or valuation of the portfolio.

**Revenue path:** Qualified prospect → scope and fee → contract → architecture review → implementation → customer acceptance → support or retainer.

**Before accepting a customer:** Separate customer deliverables from QuickPrompt background IP. Define the license grant, ownership of modifications, confidentiality, reuse rights, support limits, and acceptance tests in the contract.

## Quote-to-cash control

Use `ops/deals/deal_schema.json` as the canonical deal record. A deal cannot advance because a repository, manifest, valuation, protocol message, or simulation exists.

1. **Product:** Select one offer and record the versioned scope.
2. **Customer:** Record the legal customer, authority, country, and verification timestamp.
3. **Quote:** Hash the exact quote content and record currency, amount, version, and status.
4. **Acceptance:** Record the signed order form or other accepted instrument and the signer-authority evidence.
5. **Billing:** Record invoice ID, provider account reference, amount due, currency, and payment state.
6. **Collection:** Confirm the processor event, payer, transaction reference, amount, and currency.
7. **Delivery:** Record the deliverable version, acceptance evidence, and delivery timestamp.
8. **Settlement:** Record processor settlement and receiving-account evidence separately.
9. **Reconciliation:** Match invoice, collection, settlement, bank credit, fees, and outstanding obligations.
10. **Exceptions:** Open an exception for failed payment, reversal, dispute, duplicate, mismatch, access failure, or missing evidence.

## Atlas subscription operating fields

Track these events independently for every customer and subscription:

- plan selected, quote accepted, checkout started, payment succeeded, payment failed, subscription created, subscription renewed, invoice paid, invoice past due, cancellation requested, cancellation effective, refund issued, dispute opened, dispute resolved, entitlement suspended, and entitlement restored;
- customer ID, subscription ID, invoice ID, payment-intent or provider-event ID, processor account reference, currency, amount, event timestamp, source hash, and correlation ID;
- active, trialing, past_due, canceled, unpaid, paused, and disputed states;
- monthly recurring revenue, collected cash, failed-payment amount, refunds, processor fees, churned subscriptions, and unresolved exceptions as separate measures.

Repository code is not a substitute for live provider records. The live subscription ledger must be populated from authenticated provider events and reconciled against settlement evidence.

## Immediate commercial sequence

1. Select Atlas as the first recurring-revenue path because the repository already has plan, billing, webhook, and payment-collection surfaces.
2. Define one launch plan, one target buyer, one onboarding outcome, one support boundary, and one price. Store the approved values in a versioned offer record.
3. Prepare a customer-facing order form and a corresponding `deal_schema.json` record before enabling live checkout.
4. Run one controlled test customer through checkout, webhook delivery, entitlement provisioning, cancellation, and reconciliation using a non-production test environment.
5. Package the CRA assessment as a fixed-scope service for prospects that are not ready for Atlas subscription adoption.
6. Package settlement-reconciliation as an implementation and monitoring service for customers with existing processor and bank records.
7. Keep Aegis as the authorization layer, CRA as containment and verification, and settlement-reconciliation as the financial evidence and reconciliation layer.
8. Do not describe any offer as sold, paid, collected, settled, renewed, or reconciled until the corresponding customer, contract, provider, and receiving-account records exist.
