# Structured signup — Dec 19, 2026

Cory directive: signup structured like major social platforms; full spec
OAuth Google/Apple/GitHub, email+password verification OTP/link, magic
link, forgot password, unique @handle availability, display
name/avatar/bio, HttpOnly SameSite=Lax sessions, 2-step onboarding,
settings linked providers/change password/logout/delete, env vars no
hardcoded, rate limit + CSRF, fail-closed where secrets missing.
Implemented, deployed live, verified.

## Live
- Atlas Worker 705,133 B sha256 5d3c78ed…dae, cron ok.
  Health: signup structured_v2, password_recovery/magic_link/email_otp
  true, mail_sender_configured false (honest), investor gate unchanged.
- Site Worker 408,606 B sha256 3302dd87…182, verify-live 6/6.
- Pages 200: /, /social (103,191 B structured form), /join,
  /reset-password, /magic-link, /verify-email, /investors/room, /proof;
  /nope 404.
- Live probes: signup/config 200; username admin reserved, new handle
  available; GitHub OAuth start 503 not configured (fail-closed);
  settings anon 401; forgot + magic-link enumeration-safe generic 200
  with mail_sender_configured:false; invalid v2 register 400; bogus
  Stripe webhook 400 (secrets preserved).

## Signup structure (step 1 account, step 2 profile setup)
First/last name, unique @username (live availability, reserved blocklist,
suggestions), email, optional phone E.164 (stored unverified, not a
login/recovery identifier until SMS verification exists), full DOB
exact 13+ age gate (teen 13–17 forced private/no stranger DMs/out of
search; birth day never stored, month/year only), password strength
(10+ min, common-password + contains-name/username/email rejection,
score/label, confirm match, show/hide, meter), optional bio/location/
avatar/interests/privacy, required Terms + Privacy consent versioned
2026-12-19, marketing opt-in unchecked default, Turnstile. Legacy API
register still works (auto username, consent not faked, onboarding
incomplete). Login by email or @username.

## Verification / recovery / settings
Email link + 6-digit OTP (hash-only, 10-min, 5 attempts), magic link
(15-min single-use, TOTP required for 2FA accounts), forgot/reset
(30-min single-use, all sessions revoked), onboarding checklist +
profile setup endpoint, settings (linked providers, unlink guard,
change password with reauth, logout, logout-all, delete account).
Sessions HttpOnly/Secure/SameSite=Lax. Password hashing
PBKDF2-HMAC-SHA256 210k (Workers-native; argon2/bcrypt unavailable in
Workers — documented in signup config). Auth rate-limit bucket
30/min/IP on /api/auth/*, foreign-Origin CSRF guard on auth posts.

## OAuth
Google/Apple/Facebook existing (state browser-binding, PKCE/nonce,
Apple JWKS, pre-hijack link rule, TOTP refusal, DOB age gate at start).
GitHub added: env-only GITHUB_CLIENT_ID/SECRET, read:user user:email,
PKCE, verified primary email only, never links into password account.
All providers fail-closed 503 until env secrets set:
GOOGLE_/APPLE_/GITHUB_/FACEBOOK_CLIENT_ID+SECRET.

## Exact blockers
1. Mail sender not configured: verification/OTP/magic/reset mail fails
   closed / generic-no-mail until EMAIL binding or
   RESEND/SENDGRID/POSTMARK secret (masked entry). No spend made.
2. OAuth provider secrets not set (above) — buttons surface honest
   "not configured yet".
3. SMS phone verification: no provider; phone unverified by design.

## Tests
Atlas 42/42 suites green incl. new test-structured-signup 69/69,
investor-accounts 30/30, security-gates 12/12. Site 16/16 + 28/28,
custom UI harness 86/86.
