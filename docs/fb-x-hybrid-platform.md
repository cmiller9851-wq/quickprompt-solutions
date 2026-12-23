# Facebook + X hybrid platform — PR notes

Owner: Cory Michael Miller / QuickPrompt Solutions LLC. Contact for everything: info@quickprompt.solutions.

## Audit of current layout (Dec 22, 2026)
- Live: `/` 200, `/hub` 200 (live pulse/feed), `/social` 200 (existing 3-column social),
  `/about` 200, `/terms`+`/privacy` 301 to policy routes, `/disclaimer` 404, `/security` 404,
  `/settings` 404, `/login`+`/signup` 301.
- Atlas API already real: structured signup v2, PBKDF2-hashed passwords, secure session
  cookie + bearer, profiles, posts, media upload (1.4 MB cap), follow feed, for-you,
  comments, likes, shares, notifications (DB events), profile update, account deletion.
- Kept: live hub, audits, API, branding, honest LIVE/PROTOTYPE/SPEC labels.
- Removed from this surface: status walls, placeholder sections, fake counts, dead buttons.
  Notifications appear only for signed-in users and read real DB rows; DMs are omitted.

## What this PR adds
- `platform/index.html` — 3-column hybrid: left nav (Home, Explore/Protocols,
  Notifications, Profile, Settings, Post, Sign Up/Log In, Log Out), center composer +
  Latest / For You / Platform Updates tabs, right rail (account card with real DB counts
  or sign-up card, live `/api/pulse` status, flagship assets, licensing mailto).
- Post cards: avatar/initial, display name, @handle resolved from `/api/users/:id`,
  timestamp, body, optional image, Like / Reply / Share-link wired to DB endpoints.
- Composer: text + optional link + optional image via `POST /api/media` then `POST /api/posts`.
- Auth: Sign Up (structured v2 fields, DOB age gate, terms/privacy acceptance with live
  versions from `/api/auth/signup/config`), Log In (email or @handle, TOTP when enabled),
  Log Out. Guests tapping Post/Like/Reply are routed to sign-in.
- Profile (`display_name`, `@handle`, bio, avatar, joined date, link, real counts),
  Settings (edit profile + account deletion with password re-auth + DELETE confirm).
- Footer-only legal: `terms/`, `privacy/`, `disclaimer/`, `security/`, `about/`.
  Privacy contact is info@quickprompt.solutions.
- `tests/smoke-platform.mjs` — end-to-end against the real Atlas worker on in-memory SQLite.

## DB schema / endpoints (existing Atlas D1, no new tables)
- Tables: `users`, `sessions`, `posts`, `comments`, `likes`, `follows`, `media`,
  `notifications`, `post_shares` (plus existing social tables).
- Endpoints used: `POST /api/auth/register|login|logout|delete-account`,
  `GET /api/auth/me|signup/config`, `PATCH /api/me/profile`, `GET /api/users/:handle`,
  `GET /api/users/:id/posts`, `POST /api/posts`, `GET /api/feed`, `GET /api/for-you`,
  `GET /api/feed/public`, `GET /api/pulse`, `POST|DELETE /api/posts/:id/like`,
  `GET|POST /api/posts/:id/comments`, `POST /api/posts/:id/share`, `POST /api/media`,
  `GET /api/notifications`, `POST /api/notifications/read`.
- Feed semantics, honestly: Latest = own + followed + reposts, chronological.
  For You = deterministic ranked discovery. Platform Updates = GitHub/Blogger public feed.
  No official @vccmac account posts are claimed until that account posts.

## Verification
- Smoke 16/16: signup config, sign up A+B, edit profile, post, follow feed, reply,
  reply persisted, like, notifications, logout, me 401, log back in, persistence
  (post + like/comment counts), profile counts, deletion, deleted login rejected.
- `node --check` on extracted platform JS: OK. Mock/fake/coming-soon scan: clean.
- Link check: /hub 200, /audits 200, CRAprotocol repo 200, API health 200.
  settlement-reconciliation-monitor is private (public 404) so it is labeled
  PROTOTYPE with no dead link. SAEL v1.0.1 labeled SPEC, unlinked.
- No browser in VM: console-error check is JS syntax + endpoint smoke, not a rendered
  browser session. Verify visually after deploy.

## Before merging / deploying
- No new env vars. Existing Atlas bindings/secrets only; Stripe routing untouched.
- Deploy step (separate, on Cory's go): embed `platform/index.html` at `/platform`
  (and legal pages at `/terms` etc.) in the site Worker via the established KV deploy,
  extend CSP `connect-src` for api.quickprompt.solutions + api.github.com and
  `img-src` for data: avatars/media, purge, curl-verify. This PR does not deploy.
