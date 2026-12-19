# Investor personal accounts — Dec 19, 2026

Cory directive: every user and investor signs up for their own secure
personal account, like any platform. Implemented, deployed live, verified.

## Gate (all three required, fail-closed)
1. Own secure personal account, signed in (session cookie/Bearer).
2. Verified ownership of the firm account email: single-use 30-min token
   mailed to that address (SHA-256 hash stored only, fragment link,
   confirm bound to the signed-in account), or provider-verified
   Google/Apple OAuth email matching the account email.
3. Vetted investor approval bound to that account, 90 days, revocable:
   legit type, capital band, firm-domain email matching org website,
   live website + proof-link verification, attestations. Pass = immediate
   approval; unverifiable = pending human review. Admin approve (intake or
   user) refuses 409 unless account-bound with verified same email;
   legacy anonymous intakes can never be approved.

Anonymous passkey-only access closed: legacy passkey alone 401 live,
passkey issuance 410, env allowlist path removed. Legacy passkeys are
revoked on admin decisions and grant nothing alone.

## Endpoints
- POST /api/auth/register — creates account, mails verification link,
  reports email_verification honestly (sent / sender_not_configured).
- POST /api/auth/email/verify/request | /confirm (signed in).
- GET /api/investors/access — account/verification/approval status.
- POST /api/investors/access (alias /api/investors/intake) — apply.
- GET /api/investors/roi, /api/v1/investor/brief — approved accounts only.
- Site: /investors/room account card + application; /verify-email page.

Mail sender is provider-agnostic, dynamic env discovery: Cloudflare
EMAIL send_email binding, RESEND_API_KEY, SENDGRID_API_KEY, or
POSTMARK_SERVER_TOKEN; EMAIL_FROM must be @quickprompt.solutions.

## Exact blocker
No mail sender configured live (`mail_sender_configured:false` in
/health): verification mail fails closed 503, so no new investor can
complete email proof until one of: (a) Cloudflare Email Sending domain
onboarding (arbitrary recipients require Workers Paid) + EMAIL binding,
or (b) masked entry of RESEND_API_KEY / SENDGRID_API_KEY /
POSTMARK_SERVER_TOKEN as Atlas Worker secret. No spend made.

## Verification
- Atlas 41/41 suites green incl. new test-investor-accounts 30/30,
  gate 14/14, vetting 14/14, investors 14/14. Site 16/16 + 28/28.
- Atlas Worker 643,929 B sha256 4166d7c5…698f, cron ok.
  Site Worker 348,671 B sha256 04694623…66e.
- Live: health gate personal_account_email_verified_vetted; ROI anon
  401, legacy passkey 401, intake anon 401, verify-request anon 401,
  bogus Stripe webhook 400 (secrets preserved); /, /investors,
  /investors/room, /verify-email, /join, /proof 200; /nope 404;
  room has zero invKey/passkey entry.
