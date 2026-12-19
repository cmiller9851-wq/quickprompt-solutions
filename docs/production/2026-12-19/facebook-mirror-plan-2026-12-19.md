# Facebook-Mirrored Consolidation — Research, Plan, Implementation
Dec 19, 2026. Directive: strengthen infrastructure; consolidate quickprompt.solutions
into a Facebook-mirrored platform. Follow-up: research first, plan with
options/tradeoffs, implement best path.

## Research findings
- Facebook desktop anatomy: fixed top bar (search left, center section icons
  Feed/Watch/Marketplace/Groups, Messenger + notifications + profile right),
  left shortcuts rail, centered feed (~590–680px), right rail
  (sponsored/contacts/events); rails collapse below ~1100/900px; mobile uses
  bottom tab bar. Sources: brands.md Facebook design system summary;
  Facebook Basics 2025 (scscc.club); redesign coverage of the five top icons.
- General social UX: three-column nav/feed/context is the canonical social
  layout; familiar navigation (Jakob's law) transfers mental models with no
  retraining; bottom tab bar 3–5 destinations on mobile; landmarks and
  320px reflow for accessibility.
- Existing QuickPrompt state: Atlas already implements feed, posts, stories,
  groups, friends, follow requests, conversations/DMs, notifications,
  hangouts (events), creations, monetization catalog, discovery, search,
  profiles, teen protections server-side. /social is a three-column app.
  Missing as first-class familiar surfaces: Feed, Watch, Marketplace, Pages,
  Events, Friends, Messenger, Notifications, Profile routes and one
  consolidated shell across the whole site.

## Options
A. **Rebuild as a new SPA** (React app replacing site + social).
   Pros: full inline parity eventually. Cons: weeks, breaks KV/CSP/deploy
   pipeline, duplicates Atlas, high regression risk to revenue pages,
   investor gate, policies. Rejected.
B. **Mirror shell over existing Atlas APIs in the site Worker** (chosen).
   One FB-structure shell (top tabs, left shortcuts, center, right rail,
   mobile dock) serving /feed /watch /marketplace /groups /pages /events
   /friends /messenger /notifications /profile /platform, each wired to live
   Atlas endpoints; deep actions (composer, DM thread, group admin) route
   into the existing /social app. Pros: live same day, SEO-indexable routes,
   no schema change, no new money path, hash-CSP preserved, one-file
   rollback. Cons: some actions still complete in /social (Phase 2 closes).
C. **Embed/iframe Facebook itself.** Rejected: not Cory's platform, IP and
   credit leave the house, privacy/control surrendered.
D. **Cosmetic nav rename only.** Rejected: gaps (marketplace/events/friends/
   pages/watch) remain; not consolidation.

## Mapping (FB → QuickPrompt → Atlas API → status)
- Feed → /feed → GET /api/public/trending (+ composer via /social) — LIVE
- Watch/Reels → /watch → trending reel/video kinds + podcast media — LIVE
- Marketplace → /marketplace → GET /api/monetization/catalog (40 offers;
  CTA to /plans, zero added checkout links per guardian rule) — LIVE
- Groups → /groups → GET /api/public/groups — LIVE
- Pages → /pages → public groups + creator authors from trending — LIVE
- Events → /events → GET/POST /api/hangouts, POST /api/hangouts/:id/join — LIVE
- Friends → /friends → GET /api/friends (friends + pending requests) — LIVE
- Messenger → /messenger → GET /api/conversations → thread in /social — LIVE
- Notifications → /notifications → GET /api/notifications — LIVE
- Profile → /profile → GET /api/auth/me — LIVE
- Platform map → /platform + /platform.json — LIVE
Auth sections show sign-in state honestly; public sections work signed-out.
Client rendering is textContent-only (no innerHTML of user data).

## Infrastructure strengthening in this deploy
- Site-wide primary nav + mobile dock consolidated to the mirror structure.
- Cross-Origin-Resource-Policy: same-origin added; existing HSTS, hash-CSP
  (no unsafe-inline scripts), frame DENY, nosniff, referrer, permissions
  policy verified live on new routes.
- Sitemap 39 → 50 routes, all verified 200; www byte-identical (301→apex).
- No sensitive data public; no Stripe link/price changes; no x402 wording;
  guarantees verbatim; teen protections remain Atlas server-side.
- Backup: production/backups/fb-mirror-2026-12-19/ (pre-patch worker,
  sha256 e42d36ce…). Patch: production/fb-mirror-patch-2026-12-19.py.

## Phase 2 (next, needs Atlas schema + tests, Cory go)
Inline composer/reactions/comments in shell; DM thread view; marketplace
creator listings table (creations + own payout links, 10% take-rate
fail-closed until Connect secret wired); first-class Pages entity;
event RSVP counts/reminders; watch upload/transcode via R2; stories rail;
search typeahead; realtime poll badges. Each with Atlas test suites green
before deploy, per DEPLOY-COORDINATION.
Remaining Cory dashboard item unchanged: separate scoped Cloudflare deploy
token per runtime (Atlas vs Supreme).
