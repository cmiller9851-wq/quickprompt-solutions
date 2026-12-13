# Security TODO — owner / dashboard / DNS items

Code changes are in this PR; the items below need the owner in the
Cloudflare dashboard, Namecheap, or a store console. Nothing here is
done by merging.

## DNS / email
- [ ] DMARC: currently `p=quarantine; sp=reject` with aggregate
      reports to info@quickprompt.solutions. After 1-2 weeks of clean
      reports, move apex to `p=reject`.
- [ ] SPF: keep `-all`; remove any sender that no longer sends.
- [ ] CAA records: add after verifying every CA Cloudflare may use
      for renewal, or renewal breaks.
- [ ] DNSSEC: Cloudflare signing is enabled/pending; publish the DS
      record at Namecheap (value in Cloudflare dashboard -> DNS ->
      Settings -> DNSSEC). Do not publish a DS from an old note.
- [ ] MTA-STS + TLS-RPT: start in testing mode, then enforce after
      clean TLS reports.

## Cloudflare dashboard
- [ ] Atlas is on `api.quickprompt.solutions`. After clients migrate,
      disable the `workers.dev` route for `quickprompt-atlas` so the
      edge rate-limit / firewall rules cannot be bypassed.
- [ ] Set Atlas var `TURNSTILE_REQUIRED=1` in production so a missing
      Turnstile secret fails closed. Keep `TURNSTILE_SECRET_KEY` as a
      Worker secret (never in repo).
- [ ] HSTS preload: NOT added in this PR. `includeSubDomains` is on;
      preload is effectively irreversible and every subdomain must be
      HTTPS-only first (mail and any legacy hosts included). Owner
      decision after subdomain audit, then submit at hstspreload.org.
- [ ] Confirm edge rate-limit rule still covers
      `api.quickprompt.solutions/api/auth/*` and `/api/investors/*`.

## Placeholders needing real values
- [ ] `TEAMID` in `/.well-known/apple-app-site-association`
      (Apple Developer Team ID) + Associated Domains entitlement.
- [ ] `REPLACE_WITH_RELEASE_SHA256_FINGERPRINT` in
      `/.well-known/assetlinks.json` (Play App Signing SHA-256).
- [ ] Confirm Capacitor `appId` `solutions.quickprompt.app` before
      first store upload (cannot change after).
- [ ] In-app account deletion for Community (both stores require it;
      tracked as its own issue).

## Follow-ups
- [ ] Landing SPA source into repo (today KV chunks only) so mobile
      CSS/viewport fixes apply at source, not only via Worker inject.
- [ ] Style-src `'unsafe-inline'` remains (inline style attributes);
      script-src is hash-based with no `'unsafe-inline'`.
- [ ] Investor passkey is a typed code, not WebAuthn device passkey.
