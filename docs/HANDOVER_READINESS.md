# QPS handover readiness

**Status: preparation only.** This document defines evidence required for technical due diligence. No acquisition, valuation, payment, ownership transfer, or legal/regulatory approval is asserted. See [Global Alpha](../GLOBAL_ALPHA.md) for repository claim-labeling scope.

## Evidence checklist

- [ ] Asset inventory: canonical repositories and exact commit SHAs, release artifacts and checksums, runtime services, dependencies, domain and account boundaries. Identify duplicate or archived components without deleting them.
- [ ] IP inventory: file-level licenses and third-party notices, contributor/authorship records, software bill of materials, and unresolved rights or distribution restrictions. A fork or signed commit alone does not establish legal title.
- [ ] Engineering: reproducible build, exact-head CI, security review, staging acceptance tests, dependency and secret scans, documented backup/restore and rollback. Record failures explicitly.
- [ ] Operations: public product documentation, scoped service identities, service owner and support route. Verify deployment configuration and runtime separately from source commits.
- [ ] Revenue: reconcile processor-native receipts, refunds, fees, and payout records. Distinguish test, unpaid, pending, and settled events. Internal workflow status, hashes, and declarations are not financial settlement evidence.
- [ ] Closing: agree a signed asset schedule, scope, price, and transfer conditions with verified counterparties through appropriate legal and financial processes. Retain copies privately.

## Independent restore acceptance

A runbook or archive checksum alone is not a successful restoration.

1. Pin the source revision and build artifacts for the public site, Atlas and Supreme interfaces; record all dependencies and migrations.
2. In a private, isolated environment, restore a sanitized representative database and static asset inventory. Compare exported/imported schema, row counts, and checksums. Never use production financial credentials or real customer records for the rehearsal.
3. Provision fresh test-only identities and configuration through a secure store. Document which provider bindings need to be replaced in a buyer-owned environment.
4. Run browser-to-API-to-storage tests for sign-up, authorization, core feature flows, simulated checkout and idempotent entitlement handling, audit logging, and fail-closed behavior.
5. Verify backup and rollback, including clean retrieval of the pinned source and restart from the restored state. Record exact test output and artifact hashes in a private diligence register.
6. Require separately approved live release and eventual asset-transfer procedures. A private restore does not authorize deployment or financial activity.

## Transfer controls

Do not publish keys, tokens, personal or customer records, bank details, private contracts, or diligence exports in this public repository. Do not transfer repositories, domains, accounts, credentials, funds, or production access before explicit approval of the precise assets and destinations. Use scoped newly provisioned credentials, inventory integrations and deployment hooks, validate recipient access, and revoke prior access only after an approved handover and documented recovery plan.

## Completion gate

Each checklist item needs an owner, date, immutable evidence reference, and PASS/FAIL status. Missing or inaccessible evidence stays FAIL with a defined next verification step. Repository documentation and CI are technical evidence only; commercial closing requires independent contractual and financial confirmation.

References: [Repository transfer](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) · [Repository licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) · [Actions security](https://docs.github.com/en/actions/reference/security/secure-use).
