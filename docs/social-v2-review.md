# QPS social V2 development candidate

SCOPED → BUILDING. STAGED, VERIFIED, APPROVED, RELEASED and CLOSED are pending.
Base cmiller9851-wq/quickprompt-solutions main b6626700f6416bc79836afb3469dd80223422cd1.
Private review only. No deployment, paid service, real accounts, financial actions or outreach.
Scope is the existing Atlas signup to collaboration path, its public site and release checks.
No dependencies added. No external code imported.

## Architecture and compatibility

Atlas remains the session authority. Keep the D1 social schema and existing /api contract, the site worker theme, Capacitor shell and global-alpha workflow. Do not give Supreme, CRA, the factory, settlement or tracing services social credentials. A code boundary inside this worker is insufficient for tenant isolation. Remaining work includes separate deployment bindings, least-privilege services, independent secret rotation and cross-tenant tests. The Postgres reference in atlas/schema.sql describes the origin of the model. It establishes no running database. Obtain nonsecret migration history, region, schema, backup and quota evidence before selecting any provider.

Registration now requires a unique username, confirmation, consent booleans and current versions from GET /api/auth/signup/config. Old clients must be migrated with the server. Version values correspond to this checkout. The live privacy notice differs. Check consent with counsel. Month-only age checks err toward protection through the birthday month. The existing global 100 registrations per hour circuit breaker and isolate-local rate limits require capacity review. Test real mail, reset, OAuth, MFA recovery, upload screening, revocation and concurrent registration before release. Account removal requires a password and MFA when enabled. Group owners must transfer ownership first. Referential holds cause rollback. Reconcile residual records, shared collaborations, backups and processor retention before promising comprehensive erasure.

GET /api/feed is chronological. GET /api/for-you selects eligible candidates before ranking. mode=communities restricts discovery to joined public groups. Custom weights R,F,Q,D,C,H,N are bounded in [0,10]. Scores divide signed weighted sums by total weight or one, with zero weights giving zero. R uses follow and tag overlap, F elapsed days, Q capped likes, D inverse author frequency, C capped replies, H warning labels, N repetition. These proxies require satisfaction surveys and cohort fairness tests. No theorem establishes social effectiveness. User choices last for the current UI session. Real-time refresh and private-group feeds need further testing.

Stacks use kind=stack in /api/creations. The original is version one. Accepted collaborators submit text, parent and affirmative consent to POST /api/creations/{id}/versions. GET returns origin and up to 100 recent revisions. Sharing uses the ID with signed-in users. Public Stack and community permalinks, revocation controls, pagination, content review and cross-contributor block semantics need completion. Do not migrate unreviewed creations into a public index.

The local earnings schedule interprets the public payments policy as creator shares of 100% direct and 30% marketplace. The former checkout code used 10% and 30% platform fees. Confirm signed terms before applying this change. The checkout prices and external pages have not been reconciled. Creator Pro was $19 here versus $5 in the public snapshot. Keep splits disabled and verify provider events against the ledger including historical checkouts, refunds, currency and fees before activation.

## Reproduce and roll back

Use Node 24.22.3 and a clean checkout. Run node --test tests/*.test.mjs, node tests/smoke.mjs, node tests/smoke-platform.mjs, node tests/social-recovery.mjs, node tests/social-latency.mjs and npm --prefix mobile run check. For the offline browser run use installed Playwright 1.62.1 and Chromium via node tests/social-browser.mjs. All fixtures are synthetic. The browser intercepts network calls. No email, CAPTCHA provider, device or origin performance is measured. Run Python JSON parsing and compileall per GLOBAL_ALPHA.md. Exact candidate CI is required in addition to local checks.

Before staging, locate deployed worker versions, asset bindings and real schema history. Provision isolated disposable storage with synthetic data only. Snapshot before initialization. Preflight duplicate lowercase handles and creator_controls. The worker adds consent metadata, a case-insensitive username index, audit index, revision table and readiness marker. Stop writes on errors. Restore the pre-change snapshot into a separate binding, switch both workers and static assets back to verified prior versions, invalidate stale caches, and compare counts, permissions, sessions, integrity and audit continuity. Preserve new writes for reviewed replay. Never drop columns or histories. Rehearse failed migration, failed writes and restore in staging. Local source rollback is to use the base checkout in a separate worktree. No production rollout until explicit approval.

## Operational gates

For credible immediate danger or child exploitation, alert the designated safety lead immediately. Restrict access to affected content, protect the reporter, preserve minimum authorized evidence without copying illegal material, and use trained human review and jurisdiction-specific reporting channels. For privacy or financial incidents disable affected writes, isolate impacted bindings, page the incident lead, record UTC timeline and affected scope privately, and require independent recovery review. Establish trained coverage, appeals, reporting deadlines and legal review before beta.

Do not infer adoption from tests. Use consented verified human cohorts excluding staff tests and bots. Count first follow plus first contribution as activation. Measure distinct active humans on days 1, 7 and 30 against matured signup cohorts, reciprocal replies, consenting collaborators, survey satisfaction, median and p95 moderation resolution and allocated costs per active human. No cohorts or operational cost data were used.

## Design references reviewed

- [Instagram](https://engineering.fb.com/2023/08/09/ml-applications/scaling-instagram-explore-recommendations-system/) for retrieval before ranking. Delay caches until measured.
- [TikTok](https://newsroom.tiktok.com/how-tiktok-recommends-videos-foryou?lang=en-AU) for interest and variety.
- [YouTube](https://support.google.com/youtube/answer/16089387) for satisfaction feedback.
- [X](https://help.x.com/en/using-x/x-timeline) and [Bluesky](https://atproto.com/guides/feeds) for selectable timelines.
- [Reddit](https://support.reddithelp.com/hc/en-us/articles/15484384020756-Moderation-Tools-overview) and [Discord](https://discord.com/safety/our-approach-to-content-moderation) for community moderation and escalation.
- [Mastodon](https://docs.joinmastodon.org/spec/activitypub/) for interoperability design. No federation enabled.
- [Google](https://developers.google.com/search/docs/appearance/core-web-vitals) for field performance gates.
